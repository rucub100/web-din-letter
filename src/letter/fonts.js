// @ts-check

import { deepFreeze } from "../utils/object.js";

/** @typedef {import('./types.js').FontFamilyId} FontFamilyId */

/**
 * @typedef {{
 *   readonly id: FontFamilyId,
 *   readonly displayName: string,
 *   readonly regularWoff2Path: string,
 *   readonly boldWoff2Path: string,
 *   readonly licensePath: string,
 * }} BundledFontEntry
 */

/**
 * @param {FontFamilyId} id
 * @param {string} displayName
 * @param {string} filePrefix
 * @returns {BundledFontEntry}
 */
function fontEntry(id, displayName, filePrefix) {
  return {
    id,
    displayName,
    regularWoff2Path: `fonts/${id}/${filePrefix}-Regular.woff2`,
    boldWoff2Path: `fonts/${id}/${filePrefix}-Bold.woff2`,
    licensePath: `fonts/${id}/OFL.txt`,
  };
}

/**
 * Ordered by formal DIN 5008 default preference; index 0 is the default ([REQ-014]).
 * @type {readonly [BundledFontEntry, ...BundledFontEntry[]]}
 */
export const BUNDLED_FONTS = deepFreeze([
  fontEntry("ibm-plex-sans", "IBM Plex Sans", "IBMPlexSans"),
  fontEntry("source-sans-3", "Source Sans 3", "SourceSans3"),
  fontEntry("libertinus-sans", "Libertinus Sans", "LibertinusSans"),
  fontEntry("arimo", "Arimo", "Arimo"),
  fontEntry("noto-sans", "Noto Sans", "NotoSans"),
]);

/** @type {FontFamilyId} */
export const DEFAULT_FONT_ID = BUNDLED_FONTS[0].id;

/**
 * Resolves a bundled font catalog entry by ID, failing fast on unknown IDs.
 *
 * @param {FontFamilyId} fontId
 * @returns {BundledFontEntry}
 */
export function getBundledFont(fontId) {
  const entry = BUNDLED_FONTS.find((font) => font.id === fontId);
  if (!entry) {
    throw new RangeError(`Unsupported font family: ${fontId}`);
  }
  return entry;
}

/**
 * Returns the CSS `font-family` stack for a bundled font ID.
 *
 * @param {FontFamilyId} fontId
 * @returns {string}
 */
export function getFontCssStack(fontId) {
  return `'${getBundledFont(fontId).displayName}', sans-serif`;
}
