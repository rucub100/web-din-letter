// @ts-check

import { getDocument, OPS, VerbosityLevel } from "pdfjs-dist/legacy/build/pdf.mjs";
import { MM_PER_PT } from "../../src/letter/geometry.js";

/**
 * @typedef {{
 *   name: string,
 *   embedded: boolean,
 * }} PdfFontInfo
 * @typedef {{
 *   numPages: number,
 *   widthPt: number,
 *   heightPt: number,
 *   widthMm: number,
 *   heightMm: number,
 *   text: string,
 *   fonts: PdfFontInfo[],
 * }} PdfInspectionResult
 */

/**
 * Inspects a generated PDF buffer via `pdfjs-dist`, extracting page count,
 * page-1 dimensions (`pt` & `mm`), selectable UTF-8 text, and embedded font metadata.
 *
 * @param {Buffer | Uint8Array} pdfBytes
 * @returns {Promise<PdfInspectionResult>}
 */
export async function inspectPdfBuffer(pdfBytes) {
  const loadingTask = getDocument({
    data: new Uint8Array(pdfBytes),
    useSystemFonts: false,
    disableFontFace: true,
    fontExtraProperties: true,
    verbosity: VerbosityLevel.ERRORS,
  });

  try {
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();
    const text = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    const operatorList = await page.getOperatorList();
    /** @type {Set<string>} */
    const fontIds = new Set(Object.keys(textContent.styles));

    for (let i = 0; i < operatorList.fnArray.length; i += 1) {
      if (operatorList.fnArray[i] !== OPS.setFont) continue;
      const args = operatorList.argsArray[i];
      const fontId = Array.isArray(args) ? args[0] : null;
      if (typeof fontId === "string") {
        fontIds.add(fontId);
      }
    }

    /** @type {PdfFontInfo[]} */
    const fonts = await Promise.all(
      Array.from(fontIds).map(
        (fontId) =>
          new Promise((resolve) => {
            page.commonObjs.get(fontId, (/** @type {unknown} */ rawFont) => {
              const fontObj = /** @type {{ name?: string, missingFile?: boolean } | null} */ (
                rawFont
              );
              resolve({
                name: typeof fontObj?.name === "string" ? fontObj.name : fontId,
                embedded: fontObj ? !fontObj.missingFile : false,
              });
            });
          }),
      ),
    );

    return {
      numPages: pdf.numPages,
      widthPt: viewport.width,
      heightPt: viewport.height,
      widthMm: viewport.width * MM_PER_PT,
      heightMm: viewport.height * MM_PER_PT,
      text,
      fonts,
    };
  } finally {
    await loadingTask.destroy();
  }
}
