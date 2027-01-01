// @ts-check
// verifies: [REQ-007], [TC-003]

import { expect, test } from "@playwright/test";
import { FORM_B_GEOMETRY, MM_PER_PT } from "../../src/letter/geometry.js";
import {
  dispatchRichPaste,
  expectRectWithinMm,
  expectWcagAA,
  expectWithinMm,
  measureInSheetMm,
  openDesktopApp,
  readTypography,
} from "./helpers.js";

const ZONE = FORM_B_GEOMETRY.endorsementZone;

test.describe("Endorsement zone typography, Rücksendeangabe & 5-line overflow guard (REQ-007, TC-003)", () => {
  test.beforeEach(async ({ page }) => {
    await openDesktopApp(page);
  });

  test("renders Rücksendeangabe (off, auto ·/,, empty sender, custom) and bottom-aligned 8 pt / 10 pt endorsements", async ({
    page,
  }) => {
    const zoneLocator = page.locator('[data-zone="endorsementZone"]');
    const returnAddressLocator = zoneLocator.locator('[data-element="returnAddress"]');
    const autoPreview = page.getByLabel("Automatische Rücksendeangabe");
    const senderGroup = page.getByRole("group", { name: "Absenderangaben" });

    // Default: Auto mode with empty sender omits return address line
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    await expect(autoPreview).toHaveValue("");
    await expect(returnAddressLocator).toHaveCount(0);

    await senderGroup.getByLabel("Name / Bezeichnung").fill("Erika Mustermann");
    await senderGroup.getByLabel("Straße und Hausnummer / Postfach").fill("Musterstraße 12");
    await senderGroup.getByLabel("Postleitzahl").fill("10115");
    await senderGroup.getByLabel("Ort").fill("Berlin");

    const expectedDot = "Erika Mustermann · Musterstraße 12 · 10115 Berlin";
    await expect(autoPreview).toHaveValue(expectedDot);
    await expect(returnAddressLocator).toHaveText(expectedDot);

    await page.getByRole("radio", { name: "Komma (,)" }).click();
    const expectedComma = "Erika Mustermann, Musterstraße 12, 10115 Berlin";
    await expect(autoPreview).toHaveValue(expectedComma);
    await expect(returnAddressLocator).toHaveText(expectedComma);

    await page.getByRole("radio", { name: "Mittelpunkt (·)" }).click();
    await expect(returnAddressLocator).toHaveText(expectedDot);

    await page.getByLabel("Zusätze und Vermerke").fill("Einschreiben\nPersönlich");

    const zoneTypo = await readTypography(page, '[data-zone="endorsementZone"]');
    const returnTypo = await readTypography(page, '[data-element="returnAddress"]');
    const lineTypo = await readTypography(page, ".sheet-endorsement-line");
    expect(zoneTypo.textAlign).toBe("left");
    expect(returnTypo.fontSizePt).toBeCloseTo(8, 1);
    expect(returnTypo.lineHeightPt).toBeCloseTo(10, 1);
    expect(lineTypo.fontSizePt).toBeCloseTo(8, 1);
    expect(lineTypo.lineHeightPt).toBeCloseTo(10, 1);

    // Bottom alignment inside 80 mm x 17.7 mm with return address above endorsements
    expectRectWithinMm(await measureInSheetMm(page, '[data-zone="endorsementZone"]'), ZONE);
    const returnBox = await measureInSheetMm(page, '[data-element="returnAddress"]');
    const endorsementsBox = await measureInSheetMm(page, '[data-element="endorsements"]');
    expectWithinMm(returnBox.xMm, ZONE.xMm);
    expectWithinMm(endorsementsBox.xMm, ZONE.xMm);
    expect(returnBox.yMm).toBeGreaterThan(ZONE.yMm + 3);
    expect(returnBox.bottomMm).toBeLessThanOrEqual(endorsementsBox.yMm + 0.1);
    expectWithinMm(endorsementsBox.bottomMm, ZONE.yMm + ZONE.heightMm, 0.25);

    // Aus (off) hides return address while keeping endorsements
    await page.getByLabel("Aus", { exact: true }).click();
    await expect(returnAddressLocator).toHaveCount(0);
    await expect(zoneLocator.locator(".sheet-endorsement-line")).toHaveCount(2);

    // Benutzerdefiniert (custom) strips rich paste & newlines
    await page.getByLabel("Benutzerdefiniert", { exact: true }).click();
    const customInput = page.getByLabel("Benutzerdefinierte Rücksendeangabe");
    await dispatchRichPaste(
      customInput,
      "Eigene Rücksendeangabe\nMusterstadt",
      "<b>Eigene Rücksendeangabe</b><br><i>Musterstadt</i>",
    );
    await expect(customInput).toHaveValue("Eigene Rücksendeangabe Musterstadt");
    await expect(returnAddressLocator).toHaveText("Eigene Rücksendeangabe Musterstadt");

    await expectWcagAA(page, "authoring-sidebar");
  });

  test("shrinks overlong Rücksendeangabe from 8 pt to 6 pt, caps custom > 80 mm with German notice, and warns + clips in auto mode without blocking sender edits", async ({
    page,
  }) => {
    const returnAddressLocator = page.locator('[data-element="returnAddress"]');
    const returnNotice = page.locator('[data-notice="returnAddress"]');
    const senderGroup = page.getByRole("group", { name: "Absenderangaben" });

    const readReturnMetrics = () =>
      returnAddressLocator.evaluate((el) => ({
        fontSizePt: Number.parseFloat(el.getAttribute("data-font-size-pt") ?? "0"),
        overflow: el.getAttribute("data-overflow"),
        clientWidth: el.clientWidth,
        scrollWidth: el.scrollWidth,
      }));

    // 1. Auto mode: shrinks between 6 pt and 8 pt
    await senderGroup.getByLabel("Name / Bezeichnung").fill("Dr. Maximiliane Musterfrau-Weber");
    await senderGroup.getByLabel("Straße und Hausnummer / Postfach").fill("Hauptstraße 128");
    await senderGroup.getByLabel("Postleitzahl").fill("80331");
    await senderGroup.getByLabel("Ort").fill("München");

    await expect(returnAddressLocator).toBeVisible();
    const shrunk = await readReturnMetrics();
    expect(shrunk.fontSizePt).toBeLessThan(8);
    expect(shrunk.fontSizePt).toBeGreaterThanOrEqual(6);
    expect(shrunk.overflow).toBe("none");
    expect(shrunk.scrollWidth).toBeLessThanOrEqual(shrunk.clientWidth + 1);
    await expect(returnNotice).toHaveText("");

    // 2. Auto mode: > 80 mm at 6 pt -> unblocked sender, warning notice, single clipped line
    const veryLongName =
      "Außerordentlich Langer Unternehmensname für Verwaltungs- und Korrespondenzdienstleistungen GmbH & Co. KG";
    const nameInput = page.getByLabel("Name / Bezeichnung");
    await nameInput.fill(veryLongName);
    await expect(nameInput).toHaveValue(veryLongName);
    await expect(returnNotice).toBeVisible();
    await expect(returnNotice).toContainText("6 pt");
    await expect(returnNotice).toContainText("80 mm");

    const clipped = await readReturnMetrics();
    expect(clipped.fontSizePt).toBe(6);
    expect(clipped.overflow).toBe("clipped");

    const clippedBox = await measureInSheetMm(page, '[data-element="returnAddress"]');
    expect(clippedBox.widthMm).toBeLessThanOrEqual(ZONE.widthMm + 0.1);
    expect(clippedBox.rightMm).toBeLessThanOrEqual(ZONE.xMm + ZONE.widthMm + 0.1);
    expectWithinMm(clippedBox.heightMm, 10 * MM_PER_PT, 0.25);

    await nameInput.fill("Erika Mustermann");
    await senderGroup.getByLabel("Straße und Hausnummer / Postfach").fill("Weg 1");
    await expect(returnNotice).toHaveText("");

    // 3. Custom mode: capped at 80 mm / 6 pt with German notice and zero overflow
    await page.getByLabel("Benutzerdefiniert", { exact: true }).click();
    const customInput = page.getByLabel("Benutzerdefinierte Rücksendeangabe");
    const overlongCustom =
      "Maximal überlange benutzerdefinierte Rücksendeangabe mit sehr vielen Zeichen, Straße, Hausnummer, Postleitzahl und Ort für den Überlauftest 1234567890";
    await customInput.fill(overlongCustom);

    const acceptedCustom = await customInput.inputValue();
    expect(acceptedCustom.length).toBeGreaterThan(0);
    expect(acceptedCustom.length).toBeLessThan(overlongCustom.length);
    await expect(returnNotice).toBeVisible();
    await expect(returnNotice).toContainText("80 mm");

    const customMetrics = await readReturnMetrics();
    expect(customMetrics.fontSizePt).toBeGreaterThanOrEqual(6);
    expect(customMetrics.overflow).toBe("none");
    expect(customMetrics.scrollWidth).toBeLessThanOrEqual(customMetrics.clientWidth + 1);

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

    await senderGroup.getByLabel("Name / Bezeichnung").fill("Erika Mustermann");
    await senderGroup.getByLabel("Ort").fill("Berlin");
    await expect(endorsementsCounter).toHaveText("0 / 4 Zeilen");

    const wrappedFourVisualLines = [
      "Einschreiben mit Rückschein und persönlicher Übergabe an den Empfänger",
      "Nicht nachsenden",
      "Vertraulich",
    ].join("\n");
    await endorsementsInput.fill(wrappedFourVisualLines);
    await expect(endorsementsCounter).toHaveText("4 / 4 Zeilen");

    const visualLines = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      return sheet.countEndorsementVisualLines(
        sheet.store.getLetter().addressField.endorsementZone.endorsements,
      );
    });
    expect(visualLines).toBe(4);
    await expect(endorsementsNotice).toHaveText("");

    // Enter & bulk overflow at 4-line cap are blocked
    await endorsementsInput.focus();
    await endorsementsInput.press("End");
    await endorsementsInput.press("Enter");
    await expect(endorsementsInput).toHaveValue(wrappedFourVisualLines);
    await expect(endorsementsInput).toHaveAttribute("aria-invalid", "true");
    await expect(endorsementsNotice).toContainText("Maximal 5 Zeilen");

    await endorsementsInput.fill(`${wrappedFourVisualLines}\nZusätzliche Zeile`);
    await expect(endorsementsInput).toHaveValue(wrappedFourVisualLines);
    await expect(endorsementsNotice).toContainText("Maximal 5 Zeilen");

    // Zero overflow outside 80 mm x 17.7 mm
    const returnBox = await measureInSheetMm(page, '[data-element="returnAddress"]');
    const endorsementsBox = await measureInSheetMm(page, '[data-element="endorsements"]');
    expect(returnBox.yMm).toBeGreaterThanOrEqual(ZONE.yMm - 0.1);
    expect(endorsementsBox.bottomMm).toBeLessThanOrEqual(ZONE.yMm + ZONE.heightMm + 0.1);
    expect(endorsementsBox.xMm).toBeGreaterThanOrEqual(ZONE.xMm - 0.1);
    expect(endorsementsBox.rightMm).toBeLessThanOrEqual(ZONE.xMm + ZONE.widthMm + 0.1);

    // Aus allows 5 endorsement lines; 6th line blocked
    await page.getByLabel("Aus", { exact: true }).click();
    const fiveLines = ["Einschreiben", "Eigenhändig", "Persönlich", "Nicht nachsenden", "Vertraulich"].join("\n");
    const fourLines = ["Einschreiben", "Eigenhändig", "Persönlich", "Nicht nachsenden"].join("\n");
    await endorsementsInput.fill(fiveLines);
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(endorsementsNotice).toHaveText("");

    await endorsementsInput.fill(`${fiveLines}\nSechste Zeile`);
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(endorsementsNotice).toContainText("Maximal 5 Zeilen");

    // Mode switch Aus -> Auto / Benutzerdefiniert blocked while 5 lines occupied
    for (const label of ["Auto", "Benutzerdefiniert"]) {
      await page.getByLabel(label, { exact: true }).click();
      await expect(page.getByRole("radio", { name: "Aus" })).toBeChecked();
      await expect(endorsementsInput).toHaveValue(fiveLines);
      await expect(returnNotice).toContainText("5 Zeilen");
    }

    // Shortening to 4 lines clears notices and permits Auto
    await endorsementsInput.fill(fourLines);
    await expect(endorsementsNotice).toHaveText("");
    await expect(returnNotice).toHaveText("");

    await page.getByLabel("Auto", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    await expect(page.locator('[data-element="returnAddress"]')).toHaveText("Erika Mustermann · Berlin");

    const finalReturnBox = await measureInSheetMm(page, '[data-element="returnAddress"]');
    const finalEndorsementsBox = await measureInSheetMm(page, '[data-element="endorsements"]');
    expect(finalReturnBox.yMm).toBeGreaterThanOrEqual(ZONE.yMm - 0.1);
    expect(finalEndorsementsBox.bottomMm).toBeLessThanOrEqual(ZONE.yMm + ZONE.heightMm + 0.1);

    // Auto with empty sender + 5 lines -> typing sender never blocks, suppresses return address, restores on shrink
    await senderGroup.getByLabel("Name / Bezeichnung").fill("");
    await senderGroup.getByLabel("Ort").fill("");
    await endorsementsInput.fill(fiveLines);
    await senderGroup.getByLabel("Name / Bezeichnung").fill("Max Mustermann");
    await expect(senderGroup.getByLabel("Name / Bezeichnung")).toHaveValue("Max Mustermann");
    await expect(endorsementsInput).toHaveValue(fiveLines);
    await expect(returnNotice).toContainText("5 Zeilen");
    await expect(page.locator('[data-element="returnAddress"]')).toHaveCount(0);

    await endorsementsInput.fill(fourLines);
    await expect(returnNotice).toHaveText("");
    await expect(page.locator('[data-element="returnAddress"]')).toHaveText("Max Mustermann");
  });
});
