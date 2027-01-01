// @ts-check
// verifies: [REQ-004], [REQ-005], [REQ-015], [TC-002], [TC-008]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaTopMm,
  getTextAreaWidthMm,
} from "../../src/letter/geometry.js";
import {
  expectRectWithinMm,
  expectWithinMm,
  measureInSheetMm,
  openDesktopApp,
} from "./helpers.js";

const A4_ASPECT_RATIO =
  FORM_B_GEOMETRY.page.widthMm / FORM_B_GEOMETRY.page.heightMm;

test.describe("Form B A4 sheet geometry, marks & scale-invariant live preview", () => {
  test("renders canonical Form B page, zones, vector marks, bundled font & omits Seitennummerierung", async ({
    page,
  }) => {
    await openDesktopApp(page);

    const sheetEl = page.locator(".letter-sheet__page");
    await expect(sheetEl).toBeVisible();
    await expect(sheetEl).toHaveAttribute("data-template", "formB");

    const fontFamily = await sheetEl.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(fontFamily).toMatch(/IBM Plex Sans/);

    // Seitennummerierung omitted on single-page letters (DOM-025); ISO 838 preview aids present
    await expect(page.locator('[data-zone="pageNumbering"]')).toHaveCount(0);
    await expect(page.locator('[data-preview-only="punch-holes"] circle')).toHaveCount(2);

    // Measure every Form B fixed zone against FORM_B_GEOMETRY within ±0.5 mm
    const fixedZones = /** @type {const} */ ([
      ["letterhead", FORM_B_GEOMETRY.letterhead],
      ["addressField", FORM_B_GEOMETRY.addressField],
      ["endorsementZone", FORM_B_GEOMETRY.endorsementZone],
      ["recipientAddressZone", FORM_B_GEOMETRY.recipientAddressZone],
    ]);
    for (const [zoneName, expected] of fixedZones) {
      expectRectWithinMm(await measureInSheetMm(page, `[data-zone="${zoneName}"]`), expected);
    }

    const infoBlock = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expectWithinMm(infoBlock.xMm, FORM_B_GEOMETRY.informationBlock.xMm);
    expectWithinMm(infoBlock.yMm, FORM_B_GEOMETRY.informationBlock.yMm);
    expectWithinMm(infoBlock.widthMm, FORM_B_GEOMETRY.informationBlock.widthMm);
    expectWithinMm(infoBlock.bottomMm, 90);

    const textArea = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(textArea.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
    expectWithinMm(textArea.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
    expectWithinMm(textArea.yMm, getTextAreaTopMm({ subjectTopBlankLines: 2 }));

    // Measure vector Falzmarken (105 mm, 210 mm) and Lochmarke (148.5 mm)
    const marks = /** @type {const} */ ([
      ["fold-upper", FORM_B_GEOMETRY.foldMarks.upper],
      ["punch", FORM_B_GEOMETRY.punchMark],
      ["fold-lower", FORM_B_GEOMETRY.foldMarks.lower],
    ]);
    for (const [markName, expected] of marks) {
      const box = await measureInSheetMm(page, `[data-mark="${markName}"]`);
      expectWithinMm(box.xMm, expected.xMm);
      expectWithinMm(box.yCenterMm, expected.yMm);
      expectWithinMm(box.widthMm, expected.lengthMm);
    }
  });

  test("repositions Textfeld for sensitive 3-line spacing and tall Informationsblock, and reacts to mark flags", async ({
    page,
  }) => {
    await openDesktopApp(page);

    // Switch subjectTopBlankLines from 2 -> 3 via LetterStore
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        textArea: { ...l.textArea, subjectTopBlankLines: 3 },
      }));
    });
    const sensitiveTextArea = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(sensitiveTextArea.yMm, getTextAreaTopMm({ subjectTopBlankLines: 3 }));

    // Restore 2 blank lines and grow Informationsblock past y = 90 mm (60 mm tall -> y_infoBottom = 110 mm)
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        textArea: { ...l.textArea, subjectTopBlankLines: 2 },
      }));
      const spacer = document.createElement("div");
      spacer.style.height = "60mm";
      sheet.getZone("informationBlock").replaceChildren(spacer);
    });

    const tallInfo = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expectWithinMm(tallInfo.bottomMm, 110);
    const shiftedTextArea = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(
      shiftedTextArea.yMm,
      getTextAreaTopMm({ infoBlockBottomMm: tallInfo.bottomMm, subjectTopBlankLines: 2 }),
    );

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

  test("preserves exact 210:297 aspect ratio and zero text reflow across 1024 px, 1280 px, and 1680 px", async ({
    page,
  }) => {
    await openDesktopApp(page);

    await page.evaluate(() => {
      const textArea = document.querySelector('[data-zone="textArea"]');
      if (!textArea) throw new Error("Missing textArea");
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
    /** @type {Array<{ renderedWidth: number, renderedHeight: number, canonicalWidth: number, canonicalHeight: number, lines: string[] }>} */
    const snapshots = [];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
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

      const snapshot = await page.evaluate(() => {
        const sheet = /** @type {HTMLElement | null} */ (
          document.querySelector(".letter-sheet__page")
        );
        const textNode = document.getElementById("reflow-probe")?.firstChild;
        if (!sheet || !(textNode instanceof Text)) throw new Error("Missing reflow probe");

        const sheetRect = sheet.getBoundingClientRect();
        const range = document.createRange();
        /** @type {Array<{ top: number, text: string }>} */
        const lineBuckets = [];
        for (let i = 0; i < textNode.data.length; i += 1) {
          range.setStart(textNode, i);
          range.setEnd(textNode, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect || rect.height === 0) continue;
          const last = lineBuckets[lineBuckets.length - 1];
          if (!last || Math.abs(rect.top - last.top) > rect.height * 0.5) {
            lineBuckets.push({ top: rect.top, text: textNode.data[i] ?? "" });
          } else {
            last.text += textNode.data[i] ?? "";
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

      expect(Math.abs(snapshot.renderedWidth / snapshot.renderedHeight - A4_ASPECT_RATIO)).toBeLessThan(0.005);
      expect(snapshot.lines.length).toBeGreaterThanOrEqual(3);
      snapshots.push(snapshot);
    }

    const [small, medium, large] = snapshots;
    if (!small || !medium || !large) throw new Error("Expected 3 viewport snapshots");

    expect(small.renderedWidth).toBeLessThan(medium.renderedWidth);
    expect(medium.renderedWidth).toBeLessThan(large.renderedWidth);
    for (const next of [medium, large]) {
      expect(next.canonicalWidth).toBe(small.canonicalWidth);
      expect(next.canonicalHeight).toBe(small.canonicalHeight);
      expect(next.lines).toEqual(small.lines);
    }
  });
});
