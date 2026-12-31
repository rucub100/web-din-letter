// @ts-check

import { deepFreeze } from "../utils/object.js";

/** @typedef {import('./types.js').DocumentTemplate} DocumentTemplate */
/** @typedef {import('./types.js').BaseFontSizePt} BaseFontSizePt */

/** Normative DTP point conversion ([CON-006]): 1 pt = 25.4 / 72 mm */
export const MM_PER_PT = 25.4 / 72;

/**
 * @typedef {{
 *   readonly xMm: number,
 *   readonly yMm: number,
 *   readonly widthMm: number,
 *   readonly heightMm: number,
 * }} RectMm
 */

/**
 * @typedef {{
 *   readonly xMm: number,
 *   readonly yMm: number,
 *   readonly lengthMm: number,
 * }} HorizontalMarkMm
 */

/**
 * @typedef {{
 *   readonly id: DocumentTemplate,
 *   readonly page: {
 *     readonly widthMm: number,
 *     readonly heightMm: number,
 *     readonly toleranceMm: number,
 *     readonly printableEdgeMarginMm: number,
 *   },
 *   readonly margins: {
 *     readonly innerMarginMm: number,
 *     readonly outerMarginMm: number,
 *     readonly continuationTopMarginMm: number,
 *     readonly bottomContentMarginMm: number,
 *   },
 *   readonly letterhead: RectMm,
 *   readonly addressField: RectMm,
 *   readonly endorsementZone: RectMm,
 *   readonly recipientAddressZone: RectMm,
 *   readonly informationBlock: {
 *     readonly xMm: number,
 *     readonly yMm: number,
 *     readonly widthMm: number,
 *     readonly maxHeightMm: number,
 *   },
 *   readonly foldMarks: {
 *     readonly upper: HorizontalMarkMm,
 *     readonly lower: HorizontalMarkMm,
 *   },
 *   readonly punchMark: HorizontalMarkMm,
 * }} TemplateGeometry
 */

/**
 * @typedef {{
 *   readonly allowedBaseFontSizesPt: readonly number[],
 *   readonly defaultBaseFontSizePt: BaseFontSizePt,
 *   readonly minLineHeightFactor: number,
 *   readonly endorsementZone: {
 *     readonly fontSizePt: number,
 *     readonly returnAddressMinFontSizePt: number,
 *     readonly lineHeightPt: number,
 *     readonly maxLines: number,
 *   },
 *   readonly recipientAddressZone: {
 *     readonly maxFontSizePt: number,
 *     readonly lineHeightMm: number,
 *     readonly maxLines: number,
 *   },
 *   readonly informationBlock: {
 *     readonly labelFontSizePt: number,
 *     readonly valueFontSizePt: number,
 *     readonly valueMinFontSizePt: number,
 *     readonly lineHeightPt: number,
 *   },
 *   readonly textAreaBlankLines: {
 *     readonly beforeSubjectDefault: number,
 *     readonly beforeSubjectSensitive: number,
 *     readonly afterSubject: number,
 *     readonly afterSalutation: number,
 *     readonly betweenParagraphs: number,
 *     readonly beforeComplimentaryClose: number,
 *     readonly minSignatureSpace: number,
 *     readonly beforePageNumberingOrFooter: number,
 *   },
 * }} TypographyRules
 */

/**
 * @typedef {{
 *   geometry?: TemplateGeometry,
 *   pageNumber?: number,
 *   infoBlockBottomMm?: number,
 *   subjectTopBlankLines?: number,
 *   baseFontSizePt?: BaseFontSizePt,
 *   lineHeightFactor?: number,
 * }} TextAreaTopOptions
 */

/**
 * Canonical DIN 5008 Form B geometry ([REQ-005]).
 * @type {TemplateGeometry}
 */
export const FORM_B_GEOMETRY = deepFreeze({
  id: "formB",
  page: {
    widthMm: 210,
    heightMm: 297,
    toleranceMm: 0.5,
    printableEdgeMarginMm: 5,
  },
  margins: {
    innerMarginMm: 25,
    outerMarginMm: 20,
    continuationTopMarginMm: 20,
    bottomContentMarginMm: 20,
  },
  letterhead: { xMm: 0, yMm: 0, widthMm: 210, heightMm: 45 },
  addressField: { xMm: 20, yMm: 45, widthMm: 85, heightMm: 45 },
  endorsementZone: { xMm: 25, yMm: 45, widthMm: 80, heightMm: 17.7 },
  recipientAddressZone: { xMm: 25, yMm: 62.7, widthMm: 80, heightMm: 27.3 },
  informationBlock: { xMm: 125, yMm: 50, widthMm: 75, maxHeightMm: 85 },
  foldMarks: {
    upper: { xMm: 5, yMm: 105, lengthMm: 5 },
    lower: { xMm: 5, yMm: 210, lengthMm: 5 },
  },
  punchMark: { xMm: 5, yMm: 148.5, lengthMm: 8 },
});

/**
 * Canonical DIN 5008 zone typography & spacing rules.
 * @type {TypographyRules}
 */
export const TYPOGRAPHY_RULES = deepFreeze({
  allowedBaseFontSizesPt: [10, 11, 12],
  defaultBaseFontSizePt: 11,
  minLineHeightFactor: 1.3,
  endorsementZone: {
    fontSizePt: 8,
    returnAddressMinFontSizePt: 6,
    lineHeightPt: 10,
    maxLines: 5,
  },
  recipientAddressZone: {
    maxFontSizePt: 11,
    lineHeightMm: 4.55,
    maxLines: 6,
  },
  informationBlock: {
    labelFontSizePt: 8,
    valueFontSizePt: 10,
    valueMinFontSizePt: 8,
    lineHeightPt: 12,
  },
  textAreaBlankLines: {
    beforeSubjectDefault: 2,
    beforeSubjectSensitive: 3,
    afterSubject: 2,
    afterSalutation: 1,
    betweenParagraphs: 1,
    beforeComplimentaryClose: 1,
    minSignatureSpace: 3,
    beforePageNumberingOrFooter: 1,
  },
});

/**
 * Converts DTP points to millimeters ([CON-006]).
 *
 * @param {number} pt
 * @returns {number}
 */
export function ptToMm(pt) {
  return pt * MM_PER_PT;
}

/**
 * Computes Textfeld width in mm (`165 mm` for Form B).
 *
 * @param {TemplateGeometry} [geometry=FORM_B_GEOMETRY]
 * @returns {number}
 */
export function getTextAreaWidthMm(geometry = FORM_B_GEOMETRY) {
  return (
    geometry.page.widthMm -
    geometry.margins.innerMarginMm -
    geometry.margins.outerMarginMm
  );
}

/**
 * Computes maximum Textfeld bottom y-coordinate in mm (`277 mm` for Form B).
 *
 * @param {TemplateGeometry} [geometry=FORM_B_GEOMETRY]
 * @returns {number}
 */
export function getTextAreaBottomLimitMm(geometry = FORM_B_GEOMETRY) {
  return geometry.page.heightMm - geometry.margins.bottomContentMarginMm;
}

/**
 * Computes active Anschriftzone font size in pt, capped at 11 pt ([REQ-008], [DAT-002]).
 *
 * @param {BaseFontSizePt} [baseFontSizePt=TYPOGRAPHY_RULES.defaultBaseFontSizePt]
 * @returns {number}
 */
export function getRecipientAddressFontSizePt(
  baseFontSizePt = TYPOGRAPHY_RULES.defaultBaseFontSizePt,
) {
  return Math.min(baseFontSizePt, TYPOGRAPHY_RULES.recipientAddressZone.maxFontSizePt);
}

/**
 * Computes active Textfeld line height in mm (`baseFontSizePt * lineHeightFactor * MM_PER_PT`).
 *
 * @param {BaseFontSizePt} [baseFontSizePt=TYPOGRAPHY_RULES.defaultBaseFontSizePt]
 * @param {number} [lineHeightFactor=TYPOGRAPHY_RULES.minLineHeightFactor]
 * @returns {number}
 */
export function getTextAreaLineHeightMm(
  baseFontSizePt = TYPOGRAPHY_RULES.defaultBaseFontSizePt,
  lineHeightFactor = TYPOGRAPHY_RULES.minLineHeightFactor,
) {
  return ptToMm(baseFontSizePt * lineHeightFactor);
}

/**
 * Computes Textfeld top y-coordinate in mm for page 1 or continuation pages (page 2+).
 * Enforces the informationBlock maxHeightMm cap on page 1.
 *
 * @param {TextAreaTopOptions} [options={}]
 * @returns {number}
 */
export function getTextAreaTopMm({
  geometry = FORM_B_GEOMETRY,
  pageNumber = 1,
  infoBlockBottomMm = 0,
  subjectTopBlankLines = TYPOGRAPHY_RULES.textAreaBlankLines
    .beforeSubjectDefault,
  baseFontSizePt = TYPOGRAPHY_RULES.defaultBaseFontSizePt,
  lineHeightFactor = TYPOGRAPHY_RULES.minLineHeightFactor,
} = {}) {
  if (pageNumber > 1) {
    return geometry.margins.continuationTopMarginMm;
  }
  const addressBottomMm =
    geometry.addressField.yMm + geometry.addressField.heightMm;
  const maxInfoBottomMm =
    geometry.informationBlock.yMm + geometry.informationBlock.maxHeightMm;
  const clampedInfoBottomMm = Math.min(
    Math.max(0, infoBlockBottomMm),
    maxInfoBottomMm,
  );
  const lineHeightMm = getTextAreaLineHeightMm(
    baseFontSizePt,
    lineHeightFactor,
  );
  return (
    Math.max(addressBottomMm, clampedInfoBottomMm) +
    subjectTopBlankLines * lineHeightMm
  );
}
