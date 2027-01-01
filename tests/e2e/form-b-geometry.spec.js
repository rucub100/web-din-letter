// @ts-check
// verifies: [REQ-004], [REQ-005], [TC-002]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaBottomLimitMm,
  getTextAreaTopMm,
  getTextAreaWidthMm,
} from "../../src/letter/geometry.js";
import {
  expectFormBFixedZonesWithinMm,
  expectFormBMarksWithinMm,
  expectWithinMm,
  fillLetter,
  getInfoFields,
  getTextFields,
  measureInSheetMm,
  openDesktopApp,
  SAMPLE_LETTER_FIXTURE,
  TALL_INFO_FIXTURE,
} from "./helpers.js";

const MAX_TEXT_BOTTOM_MM = getTextAreaBottomLimitMm(FORM_B_GEOMETRY);
const ADDRESS_BOTTOM_MM =
  FORM_B_GEOMETRY.addressField.yMm + FORM_B_GEOMETRY.addressField.heightMm;

test.describe("Form B A4 sheet geometry, marks & dynamic Textfeld matrix (REQ-004, REQ-005, TC-002)", () => {
  test("renders canonical Form B page, zones, vector marks, omits Seitennummerierung & toggles pageMarks reactively", async ({
    page,
  }) => {
    await openDesktopApp(page);

    const sheetEl = page.locator(".letter-sheet__page");
    await expect(sheetEl).toBeVisible();
    await expect(sheetEl).toHaveAttribute("data-template", "formB");

    // Seitennummerierung omitted on single-page letters (DOM-025); ISO 838 preview aids present
    await expect(page.locator('[data-zone="pageNumbering"]')).toHaveCount(0);
    await expect(page.locator('[data-preview-only="punch-holes"] circle')).toHaveCount(2);

    // Measure every Form B fixed zone and vector mark against FORM_B_GEOMETRY within ±0.5 mm
    await expectFormBFixedZonesWithinMm(page);
    await expectFormBMarksWithinMm(page);

    const infoBlock = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expectWithinMm(infoBlock.xMm, FORM_B_GEOMETRY.informationBlock.xMm);
    expectWithinMm(infoBlock.yMm, FORM_B_GEOMETRY.informationBlock.yMm);
    expectWithinMm(infoBlock.widthMm, FORM_B_GEOMETRY.informationBlock.widthMm);
    expectWithinMm(infoBlock.bottomMm, ADDRESS_BOTTOM_MM);

    const textArea = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(textArea.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
    expectWithinMm(textArea.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
    expectWithinMm(textArea.yMm, getTextAreaTopMm({ subjectTopBlankLines: 2 }));

    // Toggling pageMarks hides and restores vector marks reactively
    for (const visible of [false, true]) {
      await page.evaluate((flag) => {
        const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
        sheet.store.updateLetter((/** @type {any} */ l) => ({
          ...l,
          pageMarks: { foldMarks: flag, punchMark: flag },
        }));
      }, visible);
      for (const mark of ["fold-upper", "fold-lower", "punch"]) {
        const loc = page.locator(`[data-mark="${mark}"]`);
        if (visible) await expect(loc).toBeVisible();
        else await expect(loc).toBeHidden();
      }
    }
  });

  test("satisfies full Form B mm geometry matrix (±0.5 mm) across sparse/tall Informationsblock × 2/3 blank-line Betreff spacing on a fully populated letter", async ({
    page,
  }) => {
    await openDesktopApp(page);
    await fillLetter(page, SAMPLE_LETTER_FIXTURE);

    const text = getTextFields(page);
    const info = getInfoFields(page);

    /**
     * Verifies all Form B fixed zones, marks, `Informationsblock`, and dynamically positioned
     * `Textfeld` against `FORM_B_GEOMETRY` within `±0.5 mm`.
     *
     * @param {{ infoMode: 'sparse' | 'tall', subjectTopBlankLines: 2 | 3 }} state
     */
    const verifyGeometryState = async ({ infoMode, subjectTopBlankLines }) => {
      await expectFormBFixedZonesWithinMm(page);
      await expectFormBMarksWithinMm(page);

      const infoBlock = await measureInSheetMm(page, '[data-zone="informationBlock"]');
      expectWithinMm(infoBlock.xMm, FORM_B_GEOMETRY.informationBlock.xMm);
      expectWithinMm(infoBlock.yMm, FORM_B_GEOMETRY.informationBlock.yMm);
      expectWithinMm(infoBlock.widthMm, FORM_B_GEOMETRY.informationBlock.widthMm);

      if (infoMode === "sparse") {
        expect(infoBlock.bottomMm).toBeLessThanOrEqual(ADDRESS_BOTTOM_MM + 0.5);
        expectWithinMm(infoBlock.bottomMm, ADDRESS_BOTTOM_MM);
      } else {
        expect(infoBlock.bottomMm).toBeGreaterThan(ADDRESS_BOTTOM_MM + 4);
        expect(infoBlock.heightMm).toBeLessThanOrEqual(
          FORM_B_GEOMETRY.informationBlock.maxHeightMm + 0.5,
        );
      }

      const textArea = await measureInSheetMm(page, '[data-zone="textArea"]');
      const expectedTopMm = getTextAreaTopMm({
        infoBlockBottomMm: infoBlock.bottomMm,
        subjectTopBlankLines,
      });
      expectWithinMm(textArea.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
      expectWithinMm(textArea.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
      expectWithinMm(textArea.yMm, expectedTopMm);
      expect(textArea.bottomMm).toBeLessThanOrEqual(MAX_TEXT_BOTTOM_MM + 0.5);

      return { infoBottomMm: infoBlock.bottomMm, textTopMm: textArea.yMm };
    };

    // Cell 1: sparse Informationsblock (<= 90 mm) × 2 blank lines above Betreff
    const sparse2 = await verifyGeometryState({ infoMode: "sparse", subjectTopBlankLines: 2 });

    // Cell 2: sparse Informationsblock (<= 90 mm) × 3 blank lines above Betreff
    await text.sensitiveSpacing.click();
    const sparse3 = await verifyGeometryState({ infoMode: "sparse", subjectTopBlankLines: 3 });
    expect(sparse3.textTopMm).toBeGreaterThan(sparse2.textTopMm + 3.5);

    // Grow Informationsblock past y = 90 mm through real Info tab controls
    await page.getByRole("tab", { name: "Info" }).click();
    await fillLetter(page, { info: TALL_INFO_FIXTURE });
    await expect(info.notice).toBeHidden();

    // Cell 3: tall Informationsblock (> 90 mm) × 3 blank lines above Betreff
    const tall3 = await verifyGeometryState({ infoMode: "tall", subjectTopBlankLines: 3 });
    expect(tall3.infoBottomMm).toBeGreaterThan(sparse3.infoBottomMm + 4);
    expect(tall3.textTopMm).toBeGreaterThan(sparse3.textTopMm + 4);

    // Cell 4: tall Informationsblock (> 90 mm) × 2 blank lines above Betreff
    await page.getByRole("tab", { name: "Text" }).click();
    await text.standardSpacing.click();
    const tall2 = await verifyGeometryState({ infoMode: "tall", subjectTopBlankLines: 2 });
    expect(tall2.textTopMm).toBeLessThan(tall3.textTopMm - 3.5);
    expect(tall2.textTopMm).toBeGreaterThan(sparse2.textTopMm + 4);
  });
});
