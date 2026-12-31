// @ts-check
// verifies: [REQ-004], [REQ-005], [REQ-015], [TC-002], [TC-008]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaTopMm,
  getTextAreaWidthMm,
} from "../../src/letter/geometry.js";

const TOLERANCE_MM = FORM_B_GEOMETRY.page.toleranceMm;
const A4_ASPECT_RATIO =
  FORM_B_GEOMETRY.page.widthMm / FORM_B_GEOMETRY.page.heightMm;

/**
 * Measures an element's bounding box in sheet-relative millimeters (`210 x 297 mm`).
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
      yCenterMm: ((rect.top + rect.bottom) / 2 - sheetRect.top) / pxPerMmY,
      widthMm: rect.width / pxPerMmX,
      heightMm: rect.height / pxPerMmY,
      bottomMm: (rect.bottom - sheetRect.top) / pxPerMmY,
    };
  }, selector);
}

/**
 * Assert that `actual` is within `±tolerance` of `expected`.
 *
 * @param {number} actual
 * @param {number} expected
 * @param {number} [tolerance]
 */
function expectWithinMm(actual, expected, tolerance = TOLERANCE_MM) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

test.describe("Form B A4 sheet geometry, marks & scale-invariant live preview", () => {
  test("renders canonical Form B page, zones, vector marks, bundled font & omits Seitennummerierung", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);

    const sheetEl = page.locator(".letter-sheet__page");
    await expect(sheetEl).toBeVisible();
    await expect(sheetEl).toHaveAttribute("data-template", "formB");

    // Bundled IBM Plex Sans applied on canonical sheet
    const fontFamily = await sheetEl.evaluate(
      (el) => getComputedStyle(el).fontFamily,
    );
    expect(fontFamily).toMatch(/IBM Plex Sans/);

    // Seitennummerierung omitted on single-page letters (DOM-025)
    await expect(page.locator('[data-zone="pageNumbering"]')).toHaveCount(0);

    // Preview-only ISO 838 punch-hole aids present and tagged
    await expect(
      page.locator('[data-preview-only="punch-holes"] circle'),
    ).toHaveCount(2);

    // Measure every Form B zone against FORM_B_GEOMETRY within ±0.5 mm
    const letterhead = await measureInSheetMm(page, '[data-zone="letterhead"]');
    expectWithinMm(letterhead.xMm, FORM_B_GEOMETRY.letterhead.xMm);
    expectWithinMm(letterhead.yMm, FORM_B_GEOMETRY.letterhead.yMm);
    expectWithinMm(letterhead.widthMm, FORM_B_GEOMETRY.letterhead.widthMm);
    expectWithinMm(letterhead.heightMm, FORM_B_GEOMETRY.letterhead.heightMm);

    const addressField = await measureInSheetMm(
      page,
      '[data-zone="addressField"]',
    );
    expectWithinMm(addressField.xMm, FORM_B_GEOMETRY.addressField.xMm);
    expectWithinMm(addressField.yMm, FORM_B_GEOMETRY.addressField.yMm);
    expectWithinMm(addressField.widthMm, FORM_B_GEOMETRY.addressField.widthMm);
    expectWithinMm(
      addressField.heightMm,
      FORM_B_GEOMETRY.addressField.heightMm,
    );

    const endorsement = await measureInSheetMm(
      page,
      '[data-zone="endorsementZone"]',
    );
    expectWithinMm(endorsement.xMm, FORM_B_GEOMETRY.endorsementZone.xMm);
    expectWithinMm(endorsement.yMm, FORM_B_GEOMETRY.endorsementZone.yMm);
    expectWithinMm(
      endorsement.widthMm,
      FORM_B_GEOMETRY.endorsementZone.widthMm,
    );
    expectWithinMm(
      endorsement.heightMm,
      FORM_B_GEOMETRY.endorsementZone.heightMm,
    );

    const recipient = await measureInSheetMm(
      page,
      '[data-zone="recipientAddressZone"]',
    );
    expectWithinMm(recipient.xMm, FORM_B_GEOMETRY.recipientAddressZone.xMm);
    expectWithinMm(recipient.yMm, FORM_B_GEOMETRY.recipientAddressZone.yMm);
    expectWithinMm(
      recipient.widthMm,
      FORM_B_GEOMETRY.recipientAddressZone.widthMm,
    );
    expectWithinMm(
      recipient.heightMm,
      FORM_B_GEOMETRY.recipientAddressZone.heightMm,
    );

    const infoBlock = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expectWithinMm(infoBlock.xMm, FORM_B_GEOMETRY.informationBlock.xMm);
    expectWithinMm(infoBlock.yMm, FORM_B_GEOMETRY.informationBlock.yMm);
    expectWithinMm(infoBlock.widthMm, FORM_B_GEOMETRY.informationBlock.widthMm);
    expectWithinMm(infoBlock.bottomMm, 90);

    const textArea = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(textArea.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
    expectWithinMm(textArea.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
    expectWithinMm(
      textArea.yMm,
      getTextAreaTopMm({ subjectTopBlankLines: 2 }),
    );

    // Measure vector Falzmarken (105 mm, 210 mm) and Lochmarke (148.5 mm)
    const upperFold = await measureInSheetMm(page, '[data-mark="fold-upper"]');
    expectWithinMm(upperFold.xMm, FORM_B_GEOMETRY.foldMarks.upper.xMm);
    expectWithinMm(upperFold.yCenterMm, FORM_B_GEOMETRY.foldMarks.upper.yMm);
    expectWithinMm(upperFold.widthMm, FORM_B_GEOMETRY.foldMarks.upper.lengthMm);

    const punch = await measureInSheetMm(page, '[data-mark="punch"]');
    expectWithinMm(punch.xMm, FORM_B_GEOMETRY.punchMark.xMm);
    expectWithinMm(punch.yCenterMm, FORM_B_GEOMETRY.punchMark.yMm);
    expectWithinMm(punch.widthMm, FORM_B_GEOMETRY.punchMark.lengthMm);

    const lowerFold = await measureInSheetMm(page, '[data-mark="fold-lower"]');
    expectWithinMm(lowerFold.xMm, FORM_B_GEOMETRY.foldMarks.lower.xMm);
    expectWithinMm(lowerFold.yCenterMm, FORM_B_GEOMETRY.foldMarks.lower.yMm);
    expectWithinMm(lowerFold.widthMm, FORM_B_GEOMETRY.foldMarks.lower.lengthMm);
  });

  test("repositions Textfeld for sensitive 3-line spacing and tall Informationsblock, and reacts to mark flags", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);

    // Switch subjectTopBlankLines from 2 -> 3 via LetterStore
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ current) => ({
        ...current,
        textArea: { ...current.textArea, subjectTopBlankLines: 3 },
      }));
    });

    const sensitiveTextArea = await measureInSheetMm(
      page,
      '[data-zone="textArea"]',
    );
    expectWithinMm(
      sensitiveTextArea.yMm,
      getTextAreaTopMm({ subjectTopBlankLines: 3 }),
    );

    // Restore 2 blank lines and grow Informationsblock past y = 90 mm (60 mm tall -> y_infoBottom = 110 mm)
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ current) => ({
        ...current,
        textArea: { ...current.textArea, subjectTopBlankLines: 2 },
      }));
      const infoBlock = sheet.getZone("informationBlock");
      const spacer = document.createElement("div");
      spacer.style.height = "60mm";
      infoBlock.replaceChildren(spacer);
    });

    const tallInfo = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expectWithinMm(tallInfo.bottomMm, 110);

    const shiftedTextArea = await measureInSheetMm(
      page,
      '[data-zone="textArea"]',
    );
    expectWithinMm(
      shiftedTextArea.yMm,
      getTextAreaTopMm({
        infoBlockBottomMm: tallInfo.bottomMm,
        subjectTopBlankLines: 2,
      }),
    );

    // Toggling pageMarks hides and restores vector marks reactively
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ current) => ({
        ...current,
        pageMarks: { foldMarks: false, punchMark: false },
      }));
    });
    await expect(page.locator('[data-mark="fold-upper"]')).toBeHidden();
    await expect(page.locator('[data-mark="fold-lower"]')).toBeHidden();
    await expect(page.locator('[data-mark="punch"]')).toBeHidden();

    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ current) => ({
        ...current,
        pageMarks: { foldMarks: true, punchMark: true },
      }));
    });
    await expect(page.locator('[data-mark="fold-upper"]')).toBeVisible();
    await expect(page.locator('[data-mark="fold-lower"]')).toBeVisible();
    await expect(page.locator('[data-mark="punch"]')).toBeVisible();
  });

  test("preserves exact 210:297 aspect ratio and zero text reflow across 1024 px, 1280 px, and 1680 px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);

    // Populate Textfeld with a multi-line German paragraph to verify character-exact line wrapping
    await page.evaluate(() => {
      const textArea = document.querySelector('[data-zone="textArea"]');
      if (!textArea) {
        throw new Error("Missing textArea");
      }
      const p = document.createElement("p");
      p.id = "reflow-probe";
      p.style.margin = "0";
      p.textContent =
        "Sehr geehrte Damen und Herren, hiermit kündige ich meinen bestehenden Vertrag „Standard-Tarif“ fristgerecht zum nächstmöglichen Termin – bitte senden Sie mir eine schriftliche Bestätigung per Post · vielen Dank für Ihre Mühe und freundliche Grüße.";
      textArea.replaceChildren(p);
    });

    const viewports = [
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1680, height: 1050 },
    ];

    /**
     * @type {Array<{
     *   renderedWidth: number,
     *   renderedHeight: number,
     *   canonicalWidth: number,
     *   canonicalHeight: number,
     *   lines: string[],
     * }>}
     */
    const snapshots = [];

    for (const vp of viewports) {
      await page.setViewportSize(vp);

      // Wait until ResizeObserver tightly fits the sheet to the resized stage
      await expect
        .poll(async () => {
          return page.evaluate(() => {
            const host = document.querySelector("letter-sheet");
            const sheet = document.querySelector(".letter-sheet__page");
            if (!host || !sheet) {
              return false;
            }
            const hostRect = host.getBoundingClientRect();
            const sheetRect = sheet.getBoundingClientRect();
            const fitsInside =
              sheetRect.width <= hostRect.width + 1 &&
              sheetRect.height <= hostRect.height + 1;
            const touchesOneAxis =
              Math.abs(hostRect.width - sheetRect.width) < 3 ||
              Math.abs(hostRect.height - sheetRect.height) < 3;
            return sheetRect.width > 100 && fitsInside && touchesOneAxis;
          });
        })
        .toBe(true);

      const snapshot = await page.evaluate(() => {
        const sheet = /** @type {HTMLElement | null} */ (
          document.querySelector(".letter-sheet__page")
        );
        const probe = document.getElementById("reflow-probe");
        const textNode = probe?.firstChild;
        if (!sheet || !probe || !(textNode instanceof Text)) {
          throw new Error("Missing reflow probe");
        }

        const sheetRect = sheet.getBoundingClientRect();

        // Extract exact wrapped visual lines by grouping character client rects by vertical line band
        const range = document.createRange();
        const text = textNode.data;
        /** @type {Array<{ top: number, text: string }>} */
        const lineBuckets = [];
        for (let i = 0; i < text.length; i += 1) {
          range.setStart(textNode, i);
          range.setEnd(textNode, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect || rect.height === 0) {
            continue;
          }
          const last = lineBuckets[lineBuckets.length - 1];
          if (!last || Math.abs(rect.top - last.top) > rect.height * 0.5) {
            lineBuckets.push({ top: rect.top, text: text[i] ?? "" });
          } else {
            last.text += text[i] ?? "";
          }
        }

        return {
          renderedWidth: sheetRect.width,
          renderedHeight: sheetRect.height,
          canonicalWidth: sheet.offsetWidth,
          canonicalHeight: sheet.offsetHeight,
          lines: lineBuckets.map((entry) => entry.text.trim()),
        };
      });

      // Exact ISO 216 A4 aspect ratio (210:297)
      const ratio = snapshot.renderedWidth / snapshot.renderedHeight;
      expect(Math.abs(ratio - A4_ASPECT_RATIO)).toBeLessThan(0.005);
      // Sanity check that our probe actually wrapped into multiple lines
      expect(snapshot.lines.length).toBeGreaterThanOrEqual(3);

      snapshots.push(snapshot);
    }

    const [small, medium, large] = snapshots;
    if (!small || !medium || !large) {
      throw new Error("Expected 3 viewport snapshots");
    }

    // Visual preview actually scales up on larger viewports
    expect(small.renderedWidth).toBeLessThan(medium.renderedWidth);
    expect(medium.renderedWidth).toBeLessThan(large.renderedWidth);

    // Canonical unscaled A4 dimensions and exact character line breaks remain 100% invariant (zero reflow)
    expect(medium.canonicalWidth).toBe(small.canonicalWidth);
    expect(large.canonicalWidth).toBe(small.canonicalWidth);
    expect(medium.canonicalHeight).toBe(small.canonicalHeight);
    expect(large.canonicalHeight).toBe(small.canonicalHeight);
    expect(medium.lines).toEqual(small.lines);
    expect(large.lines).toEqual(small.lines);
  });
});
