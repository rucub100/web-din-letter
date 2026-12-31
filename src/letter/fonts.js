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
 * Ordered by formal DIN 5008 default preference; index 0 is the default ([REQ-014]).
 * @type {readonly [BundledFontEntry, ...BundledFontEntry[]]}
 */
export const BUNDLED_FONTS = deepFreeze([
  {
    id: "ibm-plex-sans",
    displayName: "IBM Plex Sans",
    regularWoff2Path: "fonts/ibm-plex-sans/IBMPlexSans-Regular.woff2",
    boldWoff2Path: "fonts/ibm-plex-sans/IBMPlexSans-Bold.woff2",
    licensePath: "fonts/ibm-plex-sans/OFL.txt",
  },
  {
    id: "source-sans-3",
    displayName: "Source Sans 3",
    regularWoff2Path: "fonts/source-sans-3/SourceSans3-Regular.woff2",
    boldWoff2Path: "fonts/source-sans-3/SourceSans3-Bold.woff2",
    licensePath: "fonts/source-sans-3/OFL.txt",
  },
  {
    id: "libertinus-sans",
    displayName: "Libertinus Sans",
    regularWoff2Path: "fonts/libertinus-sans/LibertinusSans-Regular.woff2",
    boldWoff2Path: "fonts/libertinus-sans/LibertinusSans-Bold.woff2",
    licensePath: "fonts/libertinus-sans/OFL.txt",
  },
  {
    id: "arimo",
    displayName: "Arimo",
    regularWoff2Path: "fonts/arimo/Arimo-Regular.woff2",
    boldWoff2Path: "fonts/arimo/Arimo-Bold.woff2",
    licensePath: "fonts/arimo/OFL.txt",
  },
  {
    id: "noto-sans",
    displayName: "Noto Sans",
    regularWoff2Path: "fonts/noto-sans/NotoSans-Regular.woff2",
    boldWoff2Path: "fonts/noto-sans/NotoSans-Bold.woff2",
    licensePath: "fonts/noto-sans/OFL.txt",
  },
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
