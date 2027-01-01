// @ts-check
// verifies: [REQ-008], [TC-004]

import { expect, test } from "@playwright/test";
import { FORM_B_GEOMETRY, TYPOGRAPHY_RULES } from "../../src/letter/geometry.js";
import {
  dispatchRichPaste,
  expectNoticeAfter,
  expectRectWithinMm,
  expectWcagAA,
  expectWithinMm,
  measureAllInSheetMm,
  measureInSheetMm,
  openDesktopApp,
  readTypography,
} from "./helpers.js";

const ZONE = FORM_B_GEOMETRY.recipientAddressZone;
const EXPECTED_LINE_HEIGHT_MM = TYPOGRAPHY_RULES.recipientAddressZone.lineHeightMm;

test.describe("Recipient address zone typography, DIN 5008 line order & 6-line capacity guard (REQ-008, TC-004)", () => {
  test.beforeEach(async ({ page }) => {
    await openDesktopApp(page);
  });

  test("renders domestic Anschriftzone left- and top-aligned at 11 pt (capped) / 4.55 mm in strict DIN 5008 order with zero blank lines and strips rich paste", async ({
    page,
  }) => {
    const group = page.getByRole("group", { name: "Empfängeranschrift" });
    const addresseeInput = group.getByLabel("Empfängerbezeichnung");
    const streetInput = group.getByLabel("Straße und Hausnummer / Postfach");
    const postalCodeInput = group.getByLabel("Postleitzahl");
    const cityInput = group.getByLabel("Bestimmungsort");
    const linesLocator = page.locator('[data-zone="recipientAddressZone"] .sheet-recipient-line');

    await expect(linesLocator).toHaveCount(0);

    await dispatchRichPaste(
      addresseeInput,
      "Musterfirma GmbH\r\n   \r\nAbteilung Einkauf\n\nFrau Dr. Erika Musterfrau",
      "<b>Musterfirma GmbH</b><p>&nbsp;</p><i>Abteilung Einkauf</i><br><br><u>Frau Dr. Erika Musterfrau</u>",
    );
    await dispatchRichPaste(streetInput, "Hauptstraße\n5a", "<strong>Hauptstraße</strong><br>5a");
    await dispatchRichPaste(postalCodeInput, "80331\n", "<span>80331</span>");
    await dispatchRichPaste(cityInput, "München\r\nZentrum", "<em>München</em><br>Zentrum");

    await expect(streetInput).toHaveValue("Hauptstraße 5a");
    await expect(postalCodeInput).toHaveValue("80331");
    await expect(cityInput).toHaveValue("München Zentrum");
    await expect(linesLocator).toHaveText([
      "Musterfirma GmbH",
      "Abteilung Einkauf",
      "Frau Dr. Erika Musterfrau",
      "Hauptstraße 5a",
      "80331 München Zentrum",
    ]);

    const zoneTypo = await readTypography(page, '[data-zone="recipientAddressZone"]');
    const lineTypo = await readTypography(page, ".sheet-recipient-line");
    expect(zoneTypo.textAlign).toBe("left");
    expect(lineTypo.fontSizePt).toBeCloseTo(11, 1);
    expect(lineTypo.lineHeightMm).toBeCloseTo(EXPECTED_LINE_HEIGHT_MM, 1);

    expectRectWithinMm(await measureInSheetMm(page, '[data-zone="recipientAddressZone"]'), ZONE);
    const linesBox = await measureInSheetMm(page, '[data-element="recipientLines"]');
    expectWithinMm(linesBox.xMm, ZONE.xMm, 0.25);
    expectWithinMm(linesBox.yMm, ZONE.yMm, 0.25);
    expectWithinMm(linesBox.heightMm, 5 * EXPECTED_LINE_HEIGHT_MM, 0.35);
    expect(linesBox.bottomMm).toBeLessThan(ZONE.yMm + ZONE.heightMm - 3);

    const lineBoxes = await measureAllInSheetMm(
      page,
      '[data-zone="recipientAddressZone"] .sheet-recipient-line',
    );
    expect(lineBoxes).toHaveLength(5);
    if (lineBoxes[3] && lineBoxes[4]) {
      expectWithinMm(lineBoxes[4].yMm - lineBoxes[3].bottomMm, 0, 0.2);
    }

    // Font-size cap rule: 12 pt stays capped at 11 pt, 10 pt renders at 10 pt
    const capped = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      const setAndReadPt = (/** @type {number} */ pt) => {
        sheet.store.updateLetter((/** @type {any} */ l) => ({
          ...l,
          typography: { ...l.typography, baseFontSizePt: pt },
        }));
        const el = document.querySelector(".sheet-recipient-line");
        if (!el) throw new Error("Missing recipient line");
        return (Number.parseFloat(getComputedStyle(el).fontSize) * 72) / 96;
      };
      const at12 = setAndReadPt(12);
      const at10 = setAndReadPt(10);
      setAndReadPt(11);
      return { at12, at10 };
    });
    expect(capped.at12).toBeCloseTo(11, 1);
    expect(capped.at10).toBeCloseTo(10, 1);

    await expectWcagAA(page, "authoring-sidebar");
  });

  test("counts wrapped visual lines up to 6 across all recipient fields, blocks overflow with German notice, clears on shrink, and never overflows Anschriftzone", async ({
    page,
  }) => {
    const group = page.getByRole("group", { name: "Empfängeranschrift" });
    const addresseeInput = group.getByLabel("Empfängerbezeichnung");
    const streetInput = group.getByLabel("Straße und Hausnummer / Postfach");
    const postalCodeInput = group.getByLabel("Postleitzahl");
    const cityInput = group.getByLabel("Bestimmungsort");
    const notice = page.locator('[data-notice="recipientAddress"]');
    const counter = page.locator('[data-counter="recipientAddress"]');

    await expect(counter).toHaveText("0 / 6 Zeilen");

    const wrappedAddressee = [
      "Musterfirma für Verwaltungs- und Korrespondenzdienstleistungen GmbH",
      "Abteilung Kundenservice",
      "Herrn Max Mustermann",
    ].join("\n");
    await addresseeInput.fill(wrappedAddressee);
    await streetInput.fill("Hauptstraße 5");
    await postalCodeInput.fill("80331");
    await cityInput.fill("München");
    await expect(counter).toHaveText("6 / 6 Zeilen");

    const visualLines = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      const r = sheet.store.getLetter().addressField.recipientAddressZone;
      return sheet.countRecipientVisualLines(
        [...r.addresseeLines, r.streetOrPoBox, [r.postalCode, r.city].filter(Boolean).join(" ")].filter(Boolean),
      );
    });
    expect(visualLines).toBe(6);
    await expect(notice).toHaveText("");

    // 1. Enter & bulk fill blocked at 6-line cap, notice placed beneath Empfängerbezeichnung
    await addresseeInput.focus();
    await addresseeInput.press("End");
    await addresseeInput.press("Enter");
    await expect(addresseeInput).toHaveValue(wrappedAddressee);
    await expect(addresseeInput).toHaveAttribute("aria-invalid", "true");
    await expect(notice).toHaveAttribute("role", "status");
    await expect(notice).toContainText("Maximal 6 Zeilen");
    await expectNoticeAfter(page, "recipientAddress", "recipient-addressee", ".form-field");

    await addresseeInput.fill(`${wrappedAddressee}\nSiebte Zeile`);
    await expect(addresseeInput).toHaveValue(wrappedAddressee);

    // 2. Zero overflow outside Anschriftzone bounds
    const boxAtCap = await measureInSheetMm(page, '[data-element="recipientLines"]');
    expect(boxAtCap.xMm).toBeGreaterThanOrEqual(ZONE.xMm - 0.15);
    expect(boxAtCap.rightMm).toBeLessThanOrEqual(ZONE.xMm + ZONE.widthMm + 0.15);
    expect(boxAtCap.yMm).toBeGreaterThanOrEqual(ZONE.yMm - 0.15);
    expect(boxAtCap.bottomMm).toBeLessThanOrEqual(ZONE.yMm + ZONE.heightMm + 0.25);

    // 3. Street wrapping onto 7th line is capped; notice moves beneath street
    const overlongStreet =
      "Hauptstraße 5 mit einem außergewöhnlich langen Adresszusatz für den Überlauftest in der siebten Zeile";
    await streetInput.fill(overlongStreet);
    expect((await streetInput.inputValue()).length).toBeLessThan(overlongStreet.length);
    await expect(streetInput).toHaveAttribute("aria-invalid", "true");
    await expect(addresseeInput).not.toHaveAttribute("aria-invalid");
    await expect(notice).toContainText("Maximal 6 Zeilen");
    await expectNoticeAfter(page, "recipientAddress", "recipient-street", ".form-field");

    // 4. City wrapping onto 7th line is capped; notice moves beneath postal/city row
    const overlongCity =
      "München-Unterföhring-Industriegebiet-Nordwest-Verwaltungszentrum-Südost";
    await cityInput.fill(overlongCity);
    expect((await cityInput.inputValue()).length).toBeLessThan(overlongCity.length);
    await expect(cityInput).toHaveAttribute("aria-invalid", "true");
    await expectNoticeAfter(page, "recipientAddress", "recipient-city", ".form-row");

    await expectWcagAA(page, "authoring-sidebar");

    const boxAfterCaps = await measureInSheetMm(page, '[data-element="recipientLines"]');
    expect(boxAfterCaps.bottomMm).toBeLessThanOrEqual(ZONE.yMm + ZONE.heightMm + 0.25);
    expect(boxAfterCaps.rightMm).toBeLessThanOrEqual(ZONE.xMm + ZONE.widthMm + 0.15);

    // 5. Freeing space clears notice & aria-invalid automatically
    await addresseeInput.fill("Musterfirma GmbH\nHerrn Max Mustermann");
    await expect(notice).toHaveText("");
    await expect(cityInput).not.toHaveAttribute("aria-invalid");
    await expect(counter).toHaveText("4 / 6 Zeilen");

    await streetInput.fill("Hauptstraße 5");
    await cityInput.fill("München");
    await expect(
      page.locator('[data-zone="recipientAddressZone"] .sheet-recipient-line'),
    ).toHaveText(["Musterfirma GmbH", "Herrn Max Mustermann", "Hauptstraße 5", "80331 München"]);
  });
});
