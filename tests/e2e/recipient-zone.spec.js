// @ts-check
// verifies: [REQ-008], [TC-004]

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { FORM_B_GEOMETRY, TYPOGRAPHY_RULES } from "../../src/letter/geometry.js";

const TOLERANCE_MM = FORM_B_GEOMETRY.page.toleranceMm;
const ZONE = FORM_B_GEOMETRY.recipientAddressZone;
const EXPECTED_LINE_HEIGHT_MM =
  TYPOGRAPHY_RULES.recipientAddressZone.lineHeightMm;

/**
 * Measures an element's bounding box in canonical sheet-relative millimeters (`210 x 297 mm`).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
async function measureInSheetMm(page, selector) {
  return page.evaluate((sel) => {
    const sheet = document.querySelector(".letter-sheet__page");
    const target = document.querySelector(sel);
    if (!sheet || !target) {
      throw new Error(`Missing sheet or selector: ${sel}`);
    }
    const sheetRect = sheet.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const pxPerMmX = sheetRect.width / 210;
    const pxPerMmY = sheetRect.height / 297;
    return {
      xMm: (rect.left - sheetRect.left) / pxPerMmX,
      yMm: (rect.top - sheetRect.top) / pxPerMmY,
      rightMm: (rect.right - sheetRect.left) / pxPerMmX,
      bottomMm: (rect.bottom - sheetRect.top) / pxPerMmY,
      widthMm: rect.width / pxPerMmX,
      heightMm: rect.height / pxPerMmY,
    };
  }, selector);
}

/**
 * @param {number} actual
 * @param {number} expected
 * @param {number} [tolerance]
 */
function expectWithinMm(actual, expected, tolerance = TOLERANCE_MM) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

/**
 * Dispatches a synthetic clipboard paste containing both rich HTML and plain text
 * to verify plain-text normalization (REQ-013) across Chromium, Firefox, and WebKit.
 *
 * @param {import('@playwright/test').Locator} locator
 * @param {string} plainText
 * @param {string} htmlText
 */
async function dispatchRichPaste(locator, plainText, htmlText) {
  await locator.focus();
  await locator.evaluate(
    (el, payload) => {
      const data = new DataTransfer();
      data.setData("text/plain", payload.plainText);
      data.setData("text/html", payload.htmlText);
      const pasteEvent = new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      });
      // Firefox ignores custom clipboardData in synthetic ClipboardEvent constructors
      if (!pasteEvent.clipboardData?.getData("text/plain")) {
        Object.defineProperty(pasteEvent, "clipboardData", { value: data });
      }
      el.dispatchEvent(pasteEvent);
    },
    { plainText, htmlText },
  );
}

test.describe("Recipient address zone typography, DIN 5008 line order & 6-line capacity guard (REQ-008, TC-004)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders domestic Anschriftzone left- and top-aligned at 11 pt (capped) / 4.55 mm in strict DIN 5008 order with zero blank lines and strips rich paste", async ({
    page,
  }) => {
    const recipientGroup = page.getByRole("group", {
      name: "Empfängeranschrift",
    });
    const addresseeInput = recipientGroup.getByLabel("Empfängerbezeichnung");
    const streetInput = recipientGroup.getByLabel(
      "Straße und Hausnummer / Postfach",
    );
    const postalCodeInput = recipientGroup.getByLabel("Postleitzahl");
    const cityInput = recipientGroup.getByLabel("Bestimmungsort");

    const zoneLocator = page.locator('[data-zone="recipientAddressZone"]');
    const linesLocator = zoneLocator.locator(".sheet-recipient-line");

    // Empty initially
    await expect(linesLocator).toHaveCount(0);

    // Paste rich HTML with blank/whitespace-only lines into Empfängerbezeichnung
    await dispatchRichPaste(
      addresseeInput,
      "Musterfirma GmbH\r\n   \r\nAbteilung Einkauf\n\nFrau Dr. Erika Musterfrau",
      "<b>Musterfirma GmbH</b><p>&nbsp;</p><i>Abteilung Einkauf</i><br><br><u>Frau Dr. Erika Musterfrau</u>",
    );

    // Paste rich HTML with line breaks into single-line fields -> line breaks collapse to spaces
    await dispatchRichPaste(
      streetInput,
      "Hauptstraße\n5a",
      "<strong>Hauptstraße</strong><br>5a",
    );
    await dispatchRichPaste(postalCodeInput, "80331\n", "<span>80331</span>");
    await dispatchRichPaste(
      cityInput,
      "München\r\nZentrum",
      "<em>München</em><br>Zentrum",
    );

    await expect(streetInput).toHaveValue("Hauptstraße 5a");
    await expect(postalCodeInput).toHaveValue("80331");
    await expect(cityInput).toHaveValue("München Zentrum");

    // Strict DIN 5008 domestic order with zero blank lines (including between street and PLZ/city)
    await expect(linesLocator).toHaveText([
      "Musterfirma GmbH",
      "Abteilung Einkauf",
      "Frau Dr. Erika Musterfrau",
      "Hauptstraße 5a",
      "80331 München Zentrum",
    ]);

    // Verify typography: left-aligned, 11 pt font size, fixed 4.55 mm line height
    const typography = await page.evaluate(() => {
      const zone = document.querySelector('[data-zone="recipientAddressZone"]');
      const firstLine = zone?.querySelector(".sheet-recipient-line");
      if (!zone || !firstLine) {
        throw new Error("Missing rendered recipient zone elements");
      }
      const zoneStyle = getComputedStyle(zone);
      const lineStyle = getComputedStyle(firstLine);
      const pxToPt = (/** @type {string} */ val) =>
        (Number.parseFloat(val) * 72) / 96;
      const pxToMm = (/** @type {string} */ val) =>
        (Number.parseFloat(val) * 25.4) / 96;
      return {
        textAlign: zoneStyle.textAlign,
        fontSizePt: pxToPt(lineStyle.fontSize),
        lineHeightMm: pxToMm(lineStyle.lineHeight),
      };
    });

    expect(typography.textAlign).toBe("left");
    expect(typography.fontSizePt).toBeCloseTo(11, 1);
    expect(typography.lineHeightMm).toBeCloseTo(EXPECTED_LINE_HEIGHT_MM, 1);

    // Verify top-alignment and geometry inside 80 mm x 27.3 mm (x = 25 mm, y = 62.7..90.0 mm)
    // and zero blank line gap between street (index 3) and PLZ/city (index 4)
    const zoneBox = await measureInSheetMm(
      page,
      '[data-zone="recipientAddressZone"]',
    );
    const linesBox = await measureInSheetMm(
      page,
      '[data-element="recipientLines"]',
    );
    const lineMetrics = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const lines = Array.from(
        document.querySelectorAll(
          '[data-zone="recipientAddressZone"] .sheet-recipient-line',
        ),
      );
      if (!sheet || lines.length === 0) {
        throw new Error("Missing recipient lines");
      }
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmY = sheetRect.height / 297;
      return lines.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          yMm: (r.top - sheetRect.top) / pxPerMmY,
          bottomMm: (r.bottom - sheetRect.top) / pxPerMmY,
          heightMm: r.height / pxPerMmY,
        };
      });
    });

    expectWithinMm(zoneBox.xMm, ZONE.xMm);
    expectWithinMm(zoneBox.yMm, ZONE.yMm);
    expectWithinMm(zoneBox.widthMm, ZONE.widthMm);
    expectWithinMm(zoneBox.heightMm, ZONE.heightMm);

    // Left-aligned at x = 25 mm and top-aligned at y = 62.7 mm (unused 6th line stays blank at bottom)
    expectWithinMm(linesBox.xMm, ZONE.xMm, 0.25);
    expectWithinMm(linesBox.yMm, ZONE.yMm, 0.25);
    expectWithinMm(linesBox.heightMm, 5 * EXPECTED_LINE_HEIGHT_MM, 0.35);
    expect(linesBox.bottomMm).toBeLessThan(ZONE.yMm + ZONE.heightMm - 3);

    // Zero blank line between street (line 4) and postal code / city (line 5)
    expect(lineMetrics).toHaveLength(5);
    const streetLine = lineMetrics[3];
    const postalCityLine = lineMetrics[4];
    expect(streetLine).toBeDefined();
    expect(postalCityLine).toBeDefined();
    if (streetLine && postalCityLine) {
      expectWithinMm(postalCityLine.yMm - streetLine.bottomMm, 0, 0.2);
    }

    // Verify font-size cap rule: 12 pt base font size stays capped at 11 pt in Anschriftzone,
    // while 10 pt base font size renders at 10 pt
    const cappedFontSizes = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      const pxToPt = (/** @type {string} */ val) =>
        (Number.parseFloat(val) * 72) / 96;
      const readRenderedPt = () => {
        const line = document.querySelector(".sheet-recipient-line");
        if (!line) throw new Error("Missing recipient line");
        return pxToPt(getComputedStyle(line).fontSize);
      };

      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        typography: { ...l.typography, baseFontSizePt: 12 },
      }));
      const at12 = readRenderedPt();

      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        typography: { ...l.typography, baseFontSizePt: 10 },
      }));
      const at10 = readRenderedPt();

      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        typography: { ...l.typography, baseFontSizePt: 11 },
      }));
      return { at12, at10 };
    });

    expect(cappedFontSizes.at12).toBeCloseTo(11, 1);
    expect(cappedFontSizes.at10).toBeCloseTo(10, 1);

    // WCAG 2.1 AA audit on the full Anschrift tab with populated recipient controls
    const axeResults = await new AxeBuilder({ page })
      .include("authoring-sidebar")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("counts wrapped visual lines up to 6 across all recipient fields, blocks overflow with German notice, clears on shrink, and never overflows Anschriftzone", async ({
    page,
  }) => {
    const recipientGroup = page.getByRole("group", {
      name: "Empfängeranschrift",
    });
    const addresseeInput = recipientGroup.getByLabel("Empfängerbezeichnung");
    const streetInput = recipientGroup.getByLabel(
      "Straße und Hausnummer / Postfach",
    );
    const postalCodeInput = recipientGroup.getByLabel("Postleitzahl");
    const cityInput = recipientGroup.getByLabel("Bestimmungsort");
    const recipientNotice = page.locator('[data-notice="recipientAddress"]');
    const recipientCounter = page.locator('[data-counter="recipientAddress"]');

    await expect(recipientCounter).toHaveText("0 / 6 Zeilen");

    // Populate 6 rendered visual lines using a wrapping line in Empfängerbezeichnung (2 visual lines)
    // + 2 single-line addressee entries (2 visual lines) + street (1 visual line) + PLZ/city (1 visual line) = 6
    const wrappedAddressee = [
      "Musterfirma für Verwaltungs- und Korrespondenzdienstleistungen GmbH",
      "Abteilung Kundenservice",
      "Herrn Max Mustermann",
    ].join("\n");

    await addresseeInput.fill(wrappedAddressee);
    await streetInput.fill("Hauptstraße 5");
    await postalCodeInput.fill("80331");
    await cityInput.fill("München");

    await expect(recipientCounter).toHaveText("6 / 6 Zeilen");

    const visualLineCount = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      const recipient = sheet.store.getLetter().addressField.recipientAddressZone;
      const lines = [
        ...recipient.addresseeLines,
        recipient.streetOrPoBox,
        [recipient.postalCode, recipient.city].filter(Boolean).join(" "),
      ].filter(Boolean);
      return sheet.countRecipientVisualLines(lines);
    });
    expect(visualLineCount).toBe(6);
    await expect(recipientNotice).toHaveText("");

    // 1. Pressing Enter at the 6-line cap is blocked immediately without corrupting the previous line,
    // marks Empfängerbezeichnung invalid, and shows the notice directly beneath Empfängerbezeichnung
    await addresseeInput.focus();
    await addresseeInput.press("End");
    await addresseeInput.press("Enter");
    await expect(addresseeInput).toHaveValue(wrappedAddressee);
    await expect(addresseeInput).toHaveAttribute("aria-invalid", "true");
    await expect(recipientNotice).toBeVisible();
    await expect(recipientNotice).toHaveAttribute("role", "status");
    await expect(recipientNotice).toContainText("Maximal 6 Zeilen");

    const noticeFollowsAddressee = await page.evaluate(() => {
      const notice = document.querySelector('[data-notice="recipientAddress"]');
      const field = document.getElementById("recipient-addressee")?.closest(".form-field");
      return Boolean(notice && field && field.nextElementSibling === notice);
    });
    expect(noticeFollowsAddressee).toBe(true);

    // Attempting a 7th visual line via bulk fill in Empfängerbezeichnung is rejected/capped
    await addresseeInput.fill(`${wrappedAddressee}\nSiebte Zeile`);
    await expect(addresseeInput).toHaveValue(wrappedAddressee);
    await expect(recipientNotice).toBeVisible();
    await expect(recipientNotice).toContainText("Maximal 6 Zeilen");

    // 2. Verify zero overflow outside Anschriftzone (x = 25..105 mm, y = 62.7..90.0 mm)
    const linesBoxAtCap = await measureInSheetMm(
      page,
      '[data-element="recipientLines"]',
    );
    expect(linesBoxAtCap.xMm).toBeGreaterThanOrEqual(ZONE.xMm - 0.15);
    expect(linesBoxAtCap.rightMm).toBeLessThanOrEqual(
      ZONE.xMm + ZONE.widthMm + 0.15,
    );
    expect(linesBoxAtCap.yMm).toBeGreaterThanOrEqual(ZONE.yMm - 0.15);
    expect(linesBoxAtCap.bottomMm).toBeLessThanOrEqual(
      ZONE.yMm + ZONE.heightMm + 0.25,
    );

    // 3. Attempting to wrap streetOrPoBox onto a 2nd visual line (pushing total to 7) is capped,
    // and the contextual notice moves directly beneath Straße und Hausnummer / Postfach
    const overlongStreet =
      "Hauptstraße 5 mit einem außergewöhnlich langen Adresszusatz für den Überlauftest in der siebten Zeile";
    await streetInput.fill(overlongStreet);
    const acceptedStreet = await streetInput.inputValue();
    expect(acceptedStreet.length).toBeLessThan(overlongStreet.length);
    await expect(streetInput).toHaveAttribute("aria-invalid", "true");
    await expect(addresseeInput).not.toHaveAttribute("aria-invalid");
    await expect(recipientNotice).toBeVisible();
    await expect(recipientNotice).toContainText("Maximal 6 Zeilen");

    const noticeFollowsStreet = await page.evaluate(() => {
      const notice = document.querySelector('[data-notice="recipientAddress"]');
      const field = document.getElementById("recipient-street")?.closest(".form-field");
      return Boolean(notice && field && field.nextElementSibling === notice);
    });
    expect(noticeFollowsStreet).toBe(true);

    // 4. Attempting to wrap postalCode + city onto a 2nd visual line (pushing total to 7) is capped,
    // and the contextual notice moves directly beneath the Postleitzahl / Bestimmungsort row
    const overlongCity =
      "München-Unterföhring-Industriegebiet-Nordwest-Verwaltungszentrum-Südost";
    await cityInput.fill(overlongCity);
    const acceptedCity = await cityInput.inputValue();
    expect(acceptedCity.length).toBeLessThan(overlongCity.length);
    await expect(cityInput).toHaveAttribute("aria-invalid", "true");
    await expect(recipientNotice).toBeVisible();

    const noticeFollowsPostalCity = await page.evaluate(() => {
      const notice = document.querySelector('[data-notice="recipientAddress"]');
      const row = document.getElementById("recipient-city")?.closest(".form-row");
      return Boolean(notice && row && row.nextElementSibling === notice);
    });
    expect(noticeFollowsPostalCity).toBe(true);

    // WCAG 2.1 AA audit while limit notice, danger counter, and aria-invalid state are active
    const axeAtLimit = await new AxeBuilder({ page })
      .include("authoring-sidebar")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeAtLimit.violations).toEqual([]);

    // Still zero overflow outside Anschriftzone bounds
    const linesBoxAfterSingleLineCaps = await measureInSheetMm(
      page,
      '[data-element="recipientLines"]',
    );
    expect(linesBoxAfterSingleLineCaps.bottomMm).toBeLessThanOrEqual(
      ZONE.yMm + ZONE.heightMm + 0.25,
    );
    expect(linesBoxAfterSingleLineCaps.rightMm).toBeLessThanOrEqual(
      ZONE.xMm + ZONE.widthMm + 0.15,
    );

    // 5. Freeing space automatically clears the capacity notice, error state, and updates counter
    await addresseeInput.fill("Musterfirma GmbH\nHerrn Max Mustermann");
    await expect(recipientNotice).toHaveText("");
    await expect(cityInput).not.toHaveAttribute("aria-invalid");
    await expect(recipientCounter).toHaveText("4 / 6 Zeilen");

    await streetInput.fill("Hauptstraße 5");
    await cityInput.fill("München");
    await expect(
      page.locator('[data-zone="recipientAddressZone"] .sheet-recipient-line'),
    ).toHaveText([
      "Musterfirma GmbH",
      "Herrn Max Mustermann",
      "Hauptstraße 5",
      "80331 München",
    ]);
  });
});
