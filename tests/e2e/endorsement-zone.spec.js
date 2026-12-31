// @ts-check
// verifies: [REQ-007], [TC-003]

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { FORM_B_GEOMETRY, MM_PER_PT } from "../../src/letter/geometry.js";

const TOLERANCE_MM = FORM_B_GEOMETRY.page.toleranceMm;
const ZONE = FORM_B_GEOMETRY.endorsementZone;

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

test.describe("Endorsement zone typography, Rücksendeangabe & 5-line overflow guard (REQ-007, TC-003)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders Rücksendeangabe (off, auto ·/,, empty sender, custom) and bottom-aligned 8 pt / 10 pt endorsements", async ({
    page,
  }) => {
    const zoneLocator = page.locator('[data-zone="endorsementZone"]');
    const returnAddressLocator = zoneLocator.locator(
      '[data-element="returnAddress"]',
    );
    const autoPreview = page.getByLabel("Automatische Rücksendeangabe");

    // Default state: Auto mode with empty sender omits return address line
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    await expect(autoPreview).toHaveValue("");
    await expect(returnAddressLocator).toHaveCount(0);

    const senderGroup = page.getByRole("group", { name: "Absenderangaben" });

    // Fill sender fields -> live auto-composition with default middle-dot delimiter (' · ')
    await senderGroup.getByLabel("Name / Bezeichnung").fill("Erika Mustermann");
    await senderGroup
      .getByLabel("Straße und Hausnummer / Postfach")
      .fill("Musterstraße 12");
    await senderGroup.getByLabel("Postleitzahl").fill("10115");
    await senderGroup.getByLabel("Ort").fill("Berlin");

    const expectedDot = "Erika Mustermann · Musterstraße 12 · 10115 Berlin";
    await expect(autoPreview).toHaveValue(expectedDot);
    await expect(returnAddressLocator).toHaveText(expectedDot);

    // Switch auto delimiter to comma (', ')
    await page.getByRole("radio", { name: "Komma (,)" }).click();
    const expectedComma = "Erika Mustermann, Musterstraße 12, 10115 Berlin";
    await expect(autoPreview).toHaveValue(expectedComma);
    await expect(returnAddressLocator).toHaveText(expectedComma);

    // Switch back to middle dot (' · ')
    await page.getByRole("radio", { name: "Mittelpunkt (·)" }).click();
    await expect(returnAddressLocator).toHaveText(expectedDot);

    // Add 2 endorsements and verify typography (8 pt / 10 pt), left-alignment, and bottom-alignment
    const endorsementsInput = page.getByLabel("Zusätze und Vermerke");
    await endorsementsInput.fill("Einschreiben\nPersönlich");

    const computedTypography = await page.evaluate(() => {
      const zone = document.querySelector('[data-zone="endorsementZone"]');
      const returnEl = zone?.querySelector('[data-element="returnAddress"]');
      const lineEl = zone?.querySelector(".sheet-endorsement-line");
      if (!zone || !returnEl || !lineEl) {
        throw new Error("Missing rendered endorsement zone elements");
      }
      const zoneStyle = getComputedStyle(zone);
      const returnStyle = getComputedStyle(returnEl);
      const lineStyle = getComputedStyle(lineEl);
      // Convert computed px to DTP pt (1 pt = 4/3 CSS px)
      const pxToPt = (/** @type {string} */ val) =>
        (Number.parseFloat(val) * 72) / 96;
      return {
        textAlign: zoneStyle.textAlign,
        returnFontSizePt: pxToPt(returnStyle.fontSize),
        returnLineHeightPt: pxToPt(returnStyle.lineHeight),
        lineFontSizePt: pxToPt(lineStyle.fontSize),
        lineLineHeightPt: pxToPt(lineStyle.lineHeight),
      };
    });

    expect(computedTypography.textAlign).toBe("left");
    expect(computedTypography.returnFontSizePt).toBeCloseTo(8, 1);
    expect(computedTypography.returnLineHeightPt).toBeCloseTo(10, 1);
    expect(computedTypography.lineFontSizePt).toBeCloseTo(8, 1);
    expect(computedTypography.lineLineHeightPt).toBeCloseTo(10, 1);

    // Bottom alignment: occupied lines sit immediately above Anschriftzone (y = 62.7 mm),
    // with return address strictly above endorsements and left-aligned at x = 25 mm.
    const zoneBox = await measureInSheetMm(
      page,
      '[data-zone="endorsementZone"]',
    );
    const returnBox = await measureInSheetMm(
      page,
      '[data-element="returnAddress"]',
    );
    const endorsementsBox = await measureInSheetMm(
      page,
      '[data-element="endorsements"]',
    );

    expectWithinMm(zoneBox.xMm, ZONE.xMm);
    expectWithinMm(zoneBox.yMm, ZONE.yMm);
    expectWithinMm(zoneBox.widthMm, ZONE.widthMm);
    expectWithinMm(zoneBox.heightMm, ZONE.heightMm);

    expectWithinMm(returnBox.xMm, ZONE.xMm);
    expectWithinMm(endorsementsBox.xMm, ZONE.xMm);
    expect(returnBox.yMm).toBeGreaterThan(ZONE.yMm + 3); // Unused lines stay blank at top
    expect(returnBox.bottomMm).toBeLessThanOrEqual(endorsementsBox.yMm + 0.1);
    expectWithinMm(endorsementsBox.bottomMm, ZONE.yMm + ZONE.heightMm, 0.25);

    // Switch to Aus (off) -> return address disappears, endorsements remain bottom-aligned
    await page.getByLabel("Aus", { exact: true }).click();
    await expect(returnAddressLocator).toHaveCount(0);
    await expect(zoneLocator.locator(".sheet-endorsement-line")).toHaveCount(2);

    // Switch to Benutzerdefiniert (custom) and paste multi-line text -> line breaks stripped to spaces
    await page.getByLabel("Benutzerdefiniert", { exact: true }).click();
    const customInput = page.getByLabel("Benutzerdefinierte Rücksendeangabe");
    await customInput.focus();
    await customInput.evaluate((el) => {
      const data = new DataTransfer();
      data.setData("text/plain", "Eigene Rücksendeangabe\nMusterstadt");
      data.setData(
        "text/html",
        "<b>Eigene Rücksendeangabe</b><br><i>Musterstadt</i>",
      );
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
    });
    await expect(customInput).toHaveValue("Eigene Rücksendeangabe Musterstadt");
    await expect(returnAddressLocator).toHaveText(
      "Eigene Rücksendeangabe Musterstadt",
    );

    // WCAG 2.1 AA audit on the authoring sidebar with populated controls
    const axeResults = await new AxeBuilder({ page })
      .include("authoring-sidebar")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("shrinks overlong Rücksendeangabe from 8 pt to 6 pt, caps custom > 80 mm with German notice, and warns + clips in auto mode without blocking sender edits", async ({
    page,
  }) => {
    const returnAddressLocator = page.locator('[data-element="returnAddress"]');
    const returnNotice = page.locator('[data-notice="returnAddress"]');

    const senderGroup = page.getByRole("group", { name: "Absenderangaben" });

    // 1. Auto mode: moderately long sender (> 80 mm at 8 pt, fits between 6 pt and 8 pt)
    await senderGroup
      .getByLabel("Name / Bezeichnung")
      .fill("Dr. Maximiliane Musterfrau-Weber");
    await senderGroup
      .getByLabel("Straße und Hausnummer / Postfach")
      .fill("Hauptstraße 128");
    await senderGroup.getByLabel("Postleitzahl").fill("80331");
    await senderGroup.getByLabel("Ort").fill("München");

    await expect(returnAddressLocator).toBeVisible();
    const shrunkMetrics = await returnAddressLocator.evaluate((el) => ({
      fontSizePt: Number.parseFloat(el.getAttribute("data-font-size-pt") ?? "0"),
      overflow: el.getAttribute("data-overflow"),
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth,
    }));

    expect(shrunkMetrics.fontSizePt).toBeLessThan(8);
    expect(shrunkMetrics.fontSizePt).toBeGreaterThanOrEqual(6);
    expect(shrunkMetrics.overflow).toBe("none");
    expect(shrunkMetrics.scrollWidth).toBeLessThanOrEqual(
      shrunkMetrics.clientWidth + 1,
    );
    await expect(returnNotice).toHaveText("");

    // 2. Auto mode: extremely long sender still > 80 mm at 6 pt -> sender editing stays unblocked,
    // German warning appears, and rendered line clips cleanly within 80 mm at 6 pt
    const veryLongName =
      "Außerordentlich Langer Unternehmensname für Verwaltungs- und Korrespondenzdienstleistungen GmbH & Co. KG";
    const nameInput = page.getByLabel("Name / Bezeichnung");
    await nameInput.fill(veryLongName);
    await expect(nameInput).toHaveValue(veryLongName); // Never blocks sender editing

    await expect(returnNotice).toBeVisible();
    await expect(returnNotice).toContainText("6 pt");
    await expect(returnNotice).toContainText("80 mm");

    const clippedState = await returnAddressLocator.evaluate((el) => ({
      fontSizePt: Number.parseFloat(el.getAttribute("data-font-size-pt") ?? "0"),
      overflow: el.getAttribute("data-overflow"),
    }));
    expect(clippedState.fontSizePt).toBe(6);
    expect(clippedState.overflow).toBe("clipped");

    const clippedBox = await measureInSheetMm(
      page,
      '[data-element="returnAddress"]',
    );
    expect(clippedBox.widthMm).toBeLessThanOrEqual(ZONE.widthMm + 0.1);
    expect(clippedBox.rightMm).toBeLessThanOrEqual(
      ZONE.xMm + ZONE.widthMm + 0.1,
    );
    expectWithinMm(clippedBox.heightMm, 10 * MM_PER_PT, 0.25); // Strictly 1 single line

    // Shortening sender clears the auto warning automatically
    await nameInput.fill("Erika Mustermann");
    await senderGroup.getByLabel("Straße und Hausnummer / Postfach").fill("Weg 1");
    await expect(returnNotice).toHaveText("");

    // 3. Custom mode: input > 80 mm at 6 pt is capped/rejected with German notice and zero overflow
    await page.getByLabel("Benutzerdefiniert", { exact: true }).click();
    const customInput = page.getByLabel("Benutzerdefinierte Rücksendeangabe");
    const overlongCustom =
      "Maximal überlange benutzerdefinierte Rücksendeangabe mit sehr vielen Zeichen, Straße, Hausnummer, Postleitzahl und Ort für den Überlauftest 1234567890";
    await customInput.fill(overlongCustom);

    const acceptedCustomValue = await customInput.inputValue();
    expect(acceptedCustomValue.length).toBeGreaterThan(0);
    expect(acceptedCustomValue.length).toBeLessThan(overlongCustom.length);

    await expect(returnNotice).toBeVisible();
    await expect(returnNotice).toContainText("80 mm");

    // Verify rendered custom return address fits at >= 6 pt with zero clipping
    const customMetrics = await returnAddressLocator.evaluate((el) => ({
      fontSizePt: Number.parseFloat(el.getAttribute("data-font-size-pt") ?? "0"),
      overflow: el.getAttribute("data-overflow"),
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth,
    }));
    expect(customMetrics.fontSizePt).toBeGreaterThanOrEqual(6);
    expect(customMetrics.overflow).toBe("none");
    expect(customMetrics.scrollWidth).toBeLessThanOrEqual(
      customMetrics.clientWidth + 1,
    );

    // Deleting characters clears the custom capacity notice automatically
    await customInput.fill("Kurze Rücksendeangabe · 10115 Berlin");
    await expect(returnNotice).toHaveText("");
  });

  test("counts wrapped endorsement visual lines up to 5 (4 with return address), blocks overflow, and protects mode switches", async ({
    page,
  }) => {
    const senderGroup = page.getByRole("group", { name: "Absenderangaben" });
    const endorsementsInput = page.getByLabel("Zusätze und Vermerke");
    const endorsementsCounter = page.locator('[data-counter="endorsements"]');
    const endorsementsNotice = page.locator('[data-notice="endorsements"]');
    const returnNotice = page.locator('[data-notice="returnAddress"]');

    await expect(endorsementsCounter).toHaveText("0 / 5 Zeilen");

    // 1. With active return address (1 line), max 4 endorsement visual lines allowed
    await senderGroup.getByLabel("Name / Bezeichnung").fill("Erika Mustermann");
    await senderGroup.getByLabel("Ort").fill("Berlin");
    await expect(endorsementsCounter).toHaveText("0 / 4 Zeilen");

    // Enter 3 lines where line 1 wraps into 2 visual lines -> total 4 endorsement visual lines (5 total with return address)
    const wrappedFourVisualLines = [
      "Einschreiben mit Rückschein und persönlicher Übergabe an den Empfänger",
      "Nicht nachsenden",
      "Vertraulich",
    ].join("\n");
    await endorsementsInput.fill(wrappedFourVisualLines);
    await expect(endorsementsCounter).toHaveText("4 / 4 Zeilen");

    const visualLineCountWithReturn = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      const letter = sheet.store.getLetter();
      return sheet.countEndorsementVisualLines(
        letter.addressField.endorsementZone.endorsements,
      );
    });
    expect(visualLineCountWithReturn).toBe(4);
    await expect(endorsementsNotice).toHaveText("");

    // Pressing Enter at the 4-line cap is blocked immediately without corrupting the last line
    await endorsementsInput.focus();
    await endorsementsInput.press("End");
    await endorsementsInput.press("Enter");
    await expect(endorsementsInput).toHaveValue(wrappedFourVisualLines);
    await expect(endorsementsInput).toHaveAttribute("aria-invalid", "true");
    await expect(endorsementsNotice).toBeVisible();
    await expect(endorsementsNotice).toContainText("Maximal 5 Zeilen");

    // Attempt to add a 5th endorsement visual line -> rejected/capped with German notice
    await endorsementsInput.fill(`${wrappedFourVisualLines}\nZusätzliche Zeile`);
    await expect(endorsementsInput).toHaveValue(wrappedFourVisualLines);
    await expect(endorsementsNotice).toBeVisible();
    await expect(endorsementsNotice).toContainText("Maximal 5 Zeilen");

    // Verify zero overflow outside y = 45.0..62.7 mm and x = 25..105 mm
    const returnBox = await measureInSheetMm(
      page,
      '[data-element="returnAddress"]',
    );
    const endorsementsBox = await measureInSheetMm(
      page,
      '[data-element="endorsements"]',
    );
    expect(returnBox.yMm).toBeGreaterThanOrEqual(ZONE.yMm - 0.1);
    expect(endorsementsBox.bottomMm).toBeLessThanOrEqual(
      ZONE.yMm + ZONE.heightMm + 0.1,
    );
    expect(endorsementsBox.xMm).toBeGreaterThanOrEqual(ZONE.xMm - 0.1);
    expect(endorsementsBox.rightMm).toBeLessThanOrEqual(
      ZONE.xMm + ZONE.widthMm + 0.1,
    );

    // 2. Switch Rücksendeangabe to Aus -> 5 visual lines now permitted for endorsements
    await page.getByLabel("Aus", { exact: true }).click();
    const fiveLines = [
      "Einschreiben",
      "Eigenhändig",
      "Persönlich",
      "Nicht nachsenden",
      "Vertraulich",
    ].join("\n");
    await endorsementsInput.fill(fiveLines);
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(endorsementsNotice).toHaveText("");

    // Attempt 6th line -> rejected/capped with German notice
    await endorsementsInput.fill(`${fiveLines}\nSechste Zeile`);
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(endorsementsNotice).toBeVisible();
    await expect(endorsementsNotice).toContainText("Maximal 5 Zeilen");

    // 3. Switching Aus -> Auto or Benutzerdefiniert while 5 endorsement lines are occupied
    // prevents overflow without deleting endorsements and displays a German notice
    await page.getByLabel("Auto", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Aus" })).toBeChecked();
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(returnNotice).toBeVisible();
    await expect(returnNotice).toContainText("5 Zeilen");

    await page.getByLabel("Benutzerdefiniert", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Aus" })).toBeChecked();
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(returnNotice).toBeVisible();

    // Shortening endorsements to 4 lines clears notice and allows switching back to Auto
    const fourLines = [
      "Einschreiben",
      "Eigenhändig",
      "Persönlich",
      "Nicht nachsenden",
    ].join("\n");
    await endorsementsInput.fill(fourLines);
    await expect(endorsementsNotice).toHaveText("");
    await expect(returnNotice).toHaveText("");

    await page.getByLabel("Auto", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    await expect(page.locator('[data-element="returnAddress"]')).toHaveText(
      "Erika Mustermann · Berlin",
    );

    // Final boundary check: 1 return address + 4 endorsements stay strictly within 80 mm x 17.7 mm
    const finalReturnBox = await measureInSheetMm(
      page,
      '[data-element="returnAddress"]',
    );
    const finalEndorsementsBox = await measureInSheetMm(
      page,
      '[data-element="endorsements"]',
    );
    expect(finalReturnBox.yMm).toBeGreaterThanOrEqual(ZONE.yMm - 0.1);
    expect(finalEndorsementsBox.bottomMm).toBeLessThanOrEqual(
      ZONE.yMm + ZONE.heightMm + 0.1,
    );

    // 4. Auto mode with empty sender + 5 endorsement lines -> typing sender does not block,
    // does not delete endorsements, warns in German, suppresses overflow, and restores on shrink
    await senderGroup.getByLabel("Name / Bezeichnung").fill("");
    await senderGroup.getByLabel("Ort").fill("");
    await endorsementsInput.fill(fiveLines);
    await expect(endorsementsInput).toHaveValue(fiveLines);

    await senderGroup.getByLabel("Name / Bezeichnung").fill("Max Mustermann");
    await expect(senderGroup.getByLabel("Name / Bezeichnung")).toHaveValue(
      "Max Mustermann",
    );
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(returnNotice).toBeVisible();
    await expect(returnNotice).toContainText("5 Zeilen");
    await expect(page.locator('[data-element="returnAddress"]')).toHaveCount(0);

    await endorsementsInput.fill(fourLines);
    await expect(returnNotice).toHaveText("");
    await expect(page.locator('[data-element="returnAddress"]')).toHaveText(
      "Max Mustermann",
    );
  });
});
