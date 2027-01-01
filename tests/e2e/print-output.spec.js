// @ts-check
// verifies: [REQ-005], [REQ-014], [REQ-016], [TC-010]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaTopMm,
  getTextAreaWidthMm,
} from "../../src/letter/geometry.js";
import {
  dispatchRichPaste,
  expectFormBFixedZonesWithinMm,
  expectFormBMarksWithinMm,
  expectWithinMm,
  getInfoFields,
  getTextFields,
  installPrintSpy,
  makeNumberedLines,
  measureInSheetMm,
  openDesktopApp,
} from "./helpers.js";
import { inspectPdfBuffer } from "./pdf-helpers.js";

const PX_TO_MM = 25.4 / 96;
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;

/**
 * Populates a realistic German DIN 5008 letter with umlauts & `ß` and triggers
 * an active single-page capacity warning notice in the sidebar.
 *
 * @param {import('@playwright/test').Page} page
 */
async function composeSampleLetterWithActiveWarning(page) {
  const senderGroup = page.getByRole("group", { name: "Absenderangaben" });
  await senderGroup.getByLabel("Name / Bezeichnung").fill("Erika Mustermann");
  await senderGroup.getByLabel("Straße und Hausnummer / Postfach").fill("Musterstraße 12");
  await senderGroup.getByLabel("Postleitzahl").fill("10115");
  await senderGroup.getByLabel("Ort").fill("Berlin");

  const recipientGroup = page.getByRole("group", { name: "Empfängeranschrift" });
  await recipientGroup.getByLabel("Empfängerbezeichnung").fill("Wohnungsbau GmbH");
  await recipientGroup.getByLabel("Straße und Hausnummer / Postfach").fill("Ämterstraße 7");
  await recipientGroup.getByLabel("Postleitzahl").fill("80331");
  await recipientGroup.getByLabel("Bestimmungsort").fill("München");

  await page.getByRole("tab", { name: "Info" }).click();
  const info = getInfoFields(page);
  await info.date.fill("2026-12-29");

  await page.getByRole("tab", { name: "Text" }).click();
  const text = getTextFields(page);
  await text.subject.fill("Kündigung Mietvertrag");
  await text.salutation.fill("Sehr geehrte Damen und Herren,");
  await dispatchRichPaste(
    text.body,
    makeNumberedLines(55),
    `<p>${makeNumberedLines(55).replace(/\n/g, "<br>")}</p>`,
  );

  // Confirm active warning notice is visible on screen before print tests run
  await expect(text.notice).toBeVisible();
  await expect(text.notice).toContainText(/277 mm/);
}

test.describe("Browser print & Save-as-PDF output, chrome exclusion & suggested filename (REQ-005, REQ-014, REQ-016, TC-010)", () => {
  test("@media print hides UI chrome, active warning & preview aids while preserving unscaled 210 × 297 mm Form B geometry and marks", async ({
    page,
  }) => {
    await openDesktopApp(page);
    await composeSampleLetterWithActiveWarning(page);

    const sidebar = page.locator("authoring-sidebar");
    const warningNotice = page.locator('[data-notice="textArea"]');
    const punchHoleAids = page.locator('[data-preview-only="punch-holes"]');
    const viewportGuard = page.locator("viewport-guard");
    const measureProbe = page.locator(".letter-sheet__measure-probe");
    const sheet = page.locator(".letter-sheet__page");

    await expect(sidebar).toBeVisible();
    await expect(warningNotice).toBeVisible();
    await expect(punchHoleAids).toBeVisible();

    await page.emulateMedia({ media: "print" });

    try {
      await expect(sidebar).toBeHidden();
      await expect(warningNotice).toBeHidden();
      await expect(punchHoleAids).toBeHidden();
      await expect(viewportGuard).toBeHidden();
      await expect(measureProbe).toBeHidden();
      await expect(sheet).toBeVisible();

      const sheetMetrics = await sheet.evaluate((el) => {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          widthPx: rect.width,
          heightPx: rect.height,
          transform: style.transform,
          boxShadow: style.boxShadow,
          fontFamily: style.fontFamily,
        };
      });

      expect(sheetMetrics.transform).toBe("none");
      expect(sheetMetrics.boxShadow).toBe("none");
      expect(sheetMetrics.fontFamily).toMatch(/IBM Plex Sans/);
      expectWithinMm(sheetMetrics.widthPx * PX_TO_MM, FORM_B_GEOMETRY.page.widthMm);
      expectWithinMm(sheetMetrics.heightPx * PX_TO_MM, FORM_B_GEOMETRY.page.heightMm);

      await expectFormBFixedZonesWithinMm(page);
      await expectFormBMarksWithinMm(page);

      const infoBlock = await measureInSheetMm(page, '[data-zone="informationBlock"]');
      expectWithinMm(infoBlock.xMm, FORM_B_GEOMETRY.informationBlock.xMm);
      expectWithinMm(infoBlock.yMm, FORM_B_GEOMETRY.informationBlock.yMm);
      expectWithinMm(infoBlock.widthMm, FORM_B_GEOMETRY.informationBlock.widthMm);
      expectWithinMm(infoBlock.bottomMm, 90);

      const textArea = await measureInSheetMm(page, '[data-zone="textArea"]');
      expectWithinMm(textArea.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
      expectWithinMm(textArea.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
      expectWithinMm(textArea.yMm, getTextAreaTopMm({ subjectTopBlankLines: 2 }));
    } finally {
      await page.emulateMedia({ media: "screen" });
    }
  });

  test("Drucken button and beforeprint/afterprint swap & restore document.title across all 4 filename cases without altering Letter state", async ({
    page,
  }) => {
    await openDesktopApp(page, "Text");
    const originalTitle = await page.title();
    expect(originalTitle).toMatch(/Web DIN Letter/);

    await installPrintSpy(page);

    const filenameCases = [
      {
        date: "2026-12-29",
        subject: "Kündigung Mietvertrag",
        expected: "2026-12-29_kuendigung_mietvertrag",
      },
      {
        date: "2026-12-29",
        subject: "",
        expected: "2026-12-29_brief",
      },
      {
        date: "",
        subject: "Kündigung Mietvertrag",
        expected: "kuendigung_mietvertrag",
      },
      {
        date: "",
        subject: "",
        expected: "brief",
      },
    ];

    const info = getInfoFields(page);
    const text = getTextFields(page);
    const printButton = page.locator("authoring-sidebar").getByRole("button", { name: "Drucken" });

    for (let index = 0; index < filenameCases.length; index += 1) {
      const item = filenameCases[index];
      if (!item) continue;

      await page.getByRole("tab", { name: "Info" }).click();
      await info.date.fill(item.date);

      await page.getByRole("tab", { name: "Text" }).click();
      await text.subject.fill(item.subject);
      if (index === 0) {
        await text.salutation.fill("Sehr geehrte Damen und Herren,");
        await text.body.fill("Hiermit bestätige ich die unveränderte Zustandsprüfung.");
      }

      const beforePrintState = await page.evaluate(() => {
        const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
        const letter = sheet.store.getLetter();
        /** @type {any} */ (window).__letterSnapshotRef = letter;
        return structuredClone(letter);
      });

      // 1. Trigger via Drucken button
      await printButton.click();

      const afterButtonPrint = await page.evaluate(() => {
        const host = /** @type {any} */ (window);
        const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
        const latest = sheet.store.getLetter();
        return {
          calls: host.__printCalls.slice(),
          sameRef: latest === host.__letterSnapshotRef,
          letter: structuredClone(latest),
          title: document.title,
        };
      });

      expect(afterButtonPrint.calls).toHaveLength(index + 1);
      expect(afterButtonPrint.calls[index]).toEqual({
        titleDuringPrint: item.expected,
        titleAfterPrint: originalTitle,
      });
      expect(afterButtonPrint.title).toBe(originalTitle);
      expect(afterButtonPrint.sameRef).toBe(true);
      expect(afterButtonPrint.letter).toEqual(beforePrintState);

      // 2. Trigger via browser-initiated beforeprint / afterprint (e.g. Ctrl+P & cancel)
      const shortcutResult = await page.evaluate(() => {
        const host = /** @type {any} */ (window);
        const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
        window.dispatchEvent(new Event("beforeprint"));
        const titleDuringCancel = document.title;
        window.dispatchEvent(new Event("afterprint"));
        const latest = sheet.store.getLetter();
        return {
          titleDuringCancel,
          titleAfterCancel: document.title,
          sameRef: latest === host.__letterSnapshotRef,
          letter: structuredClone(latest),
        };
      });

      expect(shortcutResult.titleDuringCancel).toBe(item.expected);
      expect(shortcutResult.titleAfterCancel).toBe(originalTitle);
      expect(shortcutResult.sameRef).toBe(true);
      expect(shortcutResult.letter).toEqual(beforePrintState);
    }
  });

  test("Chromium page.pdf() outputs 1 A4 portrait page with selectable UTF-8 German text, embedded IBM Plex Sans, and zero leaked UI chrome or warnings", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "page.pdf() is only supported in Chromium");

    await openDesktopApp(page);
    await composeSampleLetterWithActiveWarning(page);

    const pdfBuffer = await page.pdf({ preferCSSPageSize: true });
    const inspected = await inspectPdfBuffer(pdfBuffer);

    expect(inspected.numPages).toBe(1);
    expect(Math.abs(inspected.widthPt - A4_WIDTH_PT)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(inspected.heightPt - A4_HEIGHT_PT)).toBeLessThanOrEqual(1.5);
    expectWithinMm(inspected.widthMm, FORM_B_GEOMETRY.page.widthMm);
    expectWithinMm(inspected.heightMm, FORM_B_GEOMETRY.page.heightMm);

    // Selectable UTF-8 German text including umlauts & ß
    for (const expectedSnippet of [
      "Erika Mustermann",
      "Musterstraße 12",
      "Wohnungsbau GmbH",
      "Ämterstraße 7",
      "80331 München",
      "2026-12-29",
      "Kündigung Mietvertrag",
      "Sehr geehrte Damen und Herren,",
      "Mustertext für DIN 5008.",
      "Mit freundlichen Grüßen",
    ]) {
      expect(inspected.text).toContain(expectedSnippet);
    }

    // Embedded IBM Plex Sans font (both regular 400 and bold 700 subsets)
    expect(inspected.fonts.length).toBeGreaterThanOrEqual(2);
    expect(
      inspected.fonts.every(
        (font) => font.embedded && /IBM\s*Plex\s*Sans|IBMPlexSans/i.test(font.name),
      ),
    ).toBe(true);

    // Strictly zero leaked authoring chrome, controls, viewport guard, or active warning notices
    for (const forbiddenText of [
      "Web DIN Letter",
      "DIN 5008:2020 · Form B",
      "Drucken",
      "Quellcode",
      "Desktop-Ansicht erforderlich",
      "Maximale Seitenhöhe",
      "277 mm",
      "gekürzt",
    ]) {
      expect(inspected.text).not.toContain(forbiddenText);
    }
  });
});
