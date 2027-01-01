// @ts-check
// verifies: [REQ-014], [REQ-015], [CON-001], [NFR-001], [TC-008]

import { expect, test } from "@playwright/test";
import { FORM_B_GEOMETRY } from "../../src/letter/geometry.js";
import {
  fillLetter,
  getTextFields,
  measureWrappedLines,
  openDesktopApp,
  readTypography,
  SAMPLE_LETTER_FIXTURE,
  TALL_INFO_FIXTURE,
} from "./helpers.js";

const A4_ASPECT_RATIO =
  FORM_B_GEOMETRY.page.widthMm / FORM_B_GEOMETRY.page.heightMm;

/**
 * Waits until `<letter-sheet>` finishes scaling to fit its preview stage container.
 *
 * @param {import('@playwright/test').Page} page
 */
async function waitForSheetScaleSettle(page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const host = document.querySelector("letter-sheet");
        const sheet = document.querySelector(".letter-sheet__page");
        if (!host || !sheet) return false;
        const hostRect = host.getBoundingClientRect();
        const sheetRect = sheet.getBoundingClientRect();
        const fitsInside =
          sheetRect.width <= hostRect.width + 1 &&
          sheetRect.height <= hostRect.height + 1;
        const touchesAxis =
          Math.abs(hostRect.width - sheetRect.width) < 3 ||
          Math.abs(hostRect.height - sheetRect.height) < 3;
        return sheetRect.width > 100 && fitsInside && touchesAxis;
      }),
    )
    .toBe(true);
}

test.describe("Live A4 preview scale invariance, bundled IBM Plex Sans, ISO-10646 glyphs & visual baselines (REQ-014, REQ-015, TC-008)", () => {
  test("loads bundled IBM Plex Sans (400 & 700), updates live on edit, and preserves zero text reflow across 1024 px, 1280 px & 1680 px", async ({
    page,
  }) => {
    await openDesktopApp(page);
    await fillLetter(page, SAMPLE_LETTER_FIXTURE);

    const sheet = page.locator(".letter-sheet__page");
    await expect(sheet).toBeVisible();

    // Verify bundled IBM Plex Sans Regular (400) and Bold (700) are loaded via document.fonts
    const loadedPlexWeights = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.family.replace(/['"]/g, "") === "IBM Plex Sans" && f.status === "loaded")
        .map((f) => String(f.weight));
    });
    expect(loadedPlexWeights).toEqual(expect.arrayContaining(["400", "700"]));

    const sheetFontFamily = await sheet.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(sheetFontFamily).toMatch(/IBM Plex Sans/);

    // Verify Regular (400) body vs. Bold (700) Betreff typography
    expect((await readTypography(page, '[data-element="subject"]')).fontWeight).toBe(700);
    expect((await readTypography(page, '[data-element="letterBody"]')).fontWeight).toBe(400);

    // Verify ISO/IEC 10646 German characters and typographic punctuation render intact
    await expect(sheet).toContainText("Erika Mustermann · Musterstraße 12 · 10115 Berlin");
    await expect(sheet).toContainText("Ämterstraße 7");
    await expect(sheet).toContainText("80331 München");
    await expect(sheet).toContainText("„Wohnung 3. OG links“ – Bitte um schriftliche Bestätigung");
    await expect(sheet).toContainText("Montag · Mittwoch · Freitag");

    // Verify live preview reflects edits immediately (keeping Betreff multi-line for reflow check)
    const textFields = getTextFields(page);
    const updatedSubject =
      "Fristgerechte Kündigung des Mietvertrags „Wohnung 3. OG links“ – Bitte um schriftliche Bestätigung zum Monatsende";
    await textFields.subject.fill(updatedSubject);
    await expect(sheet.locator('[data-element="subject"]')).toHaveText(updatedSubject);

    // Measure exact 210:297 ratio & identical line breaks across 1024, 1280, and 1680 px
    const viewports = [
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1680, height: 1050 },
    ];
    /** @type {Array<{ renderedWidth: number, renderedHeight: number, canonicalWidth: number, canonicalHeight: number, subjectLines: string[], bodyLines: string[] }>} */
    const snapshots = [];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await waitForSheetScaleSettle(page);

      const dims = await sheet.evaluate((el) => {
        const htmlEl = /** @type {HTMLElement} */ (el);
        const rect = htmlEl.getBoundingClientRect();
        return {
          renderedWidth: rect.width,
          renderedHeight: rect.height,
          canonicalWidth: htmlEl.offsetWidth,
          canonicalHeight: htmlEl.offsetHeight,
        };
      });
      const subjectLines = await measureWrappedLines(page, '[data-element="subject"]');
      const bodyLines = await measureWrappedLines(page, '[data-element="letterBody"]');

      expect(Math.abs(dims.renderedWidth / dims.renderedHeight - A4_ASPECT_RATIO)).toBeLessThan(
        0.005,
      );
      expect(subjectLines.length).toBeGreaterThanOrEqual(2);
      expect(bodyLines.length).toBeGreaterThanOrEqual(4);

      snapshots.push({ ...dims, subjectLines, bodyLines });
    }

    const [small, medium, large] = snapshots;
    if (!small || !medium || !large) throw new Error("Expected 3 viewport snapshots");

    expect(small.renderedWidth).toBeLessThan(medium.renderedWidth);
    expect(medium.renderedWidth).toBeLessThan(large.renderedWidth);

    for (const next of [medium, large]) {
      expect(next.canonicalWidth).toBe(small.canonicalWidth);
      expect(next.canonicalHeight).toBe(small.canonicalHeight);
      expect(next.subjectLines).toEqual(small.subjectLines);
      expect(next.bodyLines).toEqual(small.bodyLines);
    }
  });

  test("matches canonical Form B visual regression baselines (sparse 2-line & tall 3-line layouts)", async ({
    page,
  }) => {
    await openDesktopApp(page);
    await fillLetter(page, SAMPLE_LETTER_FIXTURE);
    await page.evaluate(() => document.fonts.ready);
    await waitForSheetScaleSettle(page);

    const sheet = page.locator(".letter-sheet__page");

    // Baseline 1: canonical Form B letter with date-only Informationsblock & 2-line Betreff spacing
    await expect(sheet).toHaveScreenshot("form-b-canonical-sparse.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.005,
    });

    // Baseline 2: tall 3-group Informationsblock (> 90 mm) & 3-line Vertraulich Betreff spacing
    await fillLetter(page, {
      info: TALL_INFO_FIXTURE,
      text: { subjectTopBlankLines: 3 },
    });
    await page.evaluate(() => document.fonts.ready);
    await waitForSheetScaleSettle(page);

    await expect(sheet).toHaveScreenshot("form-b-tall-info-sensitive.png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.005,
    });
  });
});
