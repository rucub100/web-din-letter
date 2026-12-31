// @ts-check

import {
  FORM_B_GEOMETRY,
  getRecipientAddressFontSizePt,
  TYPOGRAPHY_RULES,
} from "../letter/geometry.js";

/** @typedef {import('../letter/types.js').BaseFontSizePt} BaseFontSizePt */

/**
 * @typedef {Object} SingleLineFitOptions
 * @property {number} widthMm
 * @property {number} maxFontSizePt
 * @property {number} minFontSizePt
 */

/**
 * @typedef {Object} SingleLineFitResult
 * @property {number} fontSizePt
 * @property {boolean} fits
 */

/**
 * @typedef {Object} VisualLineCountOptions
 * @property {number} widthMm
 * @property {number} fontSizePt
 * @property {string} lineHeightCss
 */

/**
 * Computes the largest font size in `[minFontSizePt, maxFontSizePt]` at which
 * a single-line string fits within `widthMm` inside the canonical A4 sheet.
 * Uses scale-invariant bounding-rect ratios measured inside the same sheet probe.
 *
 * @param {HTMLElement | null} probe
 * @param {string} text
 * @param {SingleLineFitOptions} options
 * @returns {SingleLineFitResult}
 */
export function measureSingleLineFit(
  probe,
  text,
  { widthMm, maxFontSizePt, minFontSizePt },
) {
  const trimmed = text.trim();
  if (trimmed === "" || !probe) {
    return { fontSizePt: maxFontSizePt, fits: true };
  }

  const box = document.createElement("div");
  box.style.width = `${widthMm}mm`;

  const span = document.createElement("span");
  span.style.display = "inline-block";
  span.style.whiteSpace = "nowrap";
  span.style.lineHeight = "1";
  span.textContent = trimmed;

  probe.replaceChildren(box, span);

  try {
    const maxWidth = box.getBoundingClientRect().width;
    if (maxWidth <= 0) {
      return { fontSizePt: maxFontSizePt, fits: true };
    }

    /** @param {number} pt */
    const measureAt = (pt) => {
      span.style.fontSize = `${pt}pt`;
      return span.getBoundingClientRect().width;
    };

    if (measureAt(maxFontSizePt) <= maxWidth) {
      return { fontSizePt: maxFontSizePt, fits: true };
    }

    if (measureAt(minFontSizePt) > maxWidth) {
      return { fontSizePt: minFontSizePt, fits: false };
    }

    let low = minFontSizePt;
    let high = maxFontSizePt;
    for (let step = 0; step < 10; step += 1) {
      const mid = (low + high) / 2;
      if (measureAt(mid) <= maxWidth) {
        low = mid;
      } else {
        high = mid;
      }
    }

    let chosen = Math.max(minFontSizePt, Math.floor(low * 20) / 20);
    while (chosen > minFontSizePt && measureAt(chosen) > maxWidth) {
      chosen = Math.max(minFontSizePt, Math.round((chosen - 0.05) * 100) / 100);
    }
    return { fontSizePt: chosen, fits: true };
  } finally {
    probe.replaceChildren();
  }
}

/**
 * Counts total rendered visual lines across logical lines when wrapped within
 * `widthMm` at `fontSizePt` and fixed `lineHeightCss` (shared by DOM-006 & DOM-008).
 *
 * @param {HTMLElement | null} probe
 * @param {readonly string[]} lines
 * @param {VisualLineCountOptions} options
 * @returns {number}
 */
export function countVisualLines(
  probe,
  lines,
  { widthMm, fontSizePt, lineHeightCss },
) {
  const nonEmpty = lines.map((line) => line.trim()).filter(Boolean);
  if (nonEmpty.length === 0) {
    return 0;
  }
  if (!probe) {
    return nonEmpty.length;
  }

  const container = document.createElement("div");
  container.style.width = `${widthMm}mm`;
  container.style.fontSize = `${fontSizePt}pt`;
  container.style.lineHeight = lineHeightCss;
  container.style.overflowWrap = "anywhere";
  container.style.whiteSpace = "normal";

  const probeLine = document.createElement("div");
  probeLine.textContent = "X";
  container.append(probeLine);
  probe.replaceChildren(container);

  try {
    const singleLineHeight = probeLine.getBoundingClientRect().height;
    if (singleLineHeight <= 0) {
      return nonEmpty.length;
    }

    let totalLines = 0;
    for (const line of nonEmpty) {
      probeLine.textContent = line;
      const height = probeLine.getBoundingClientRect().height;
      totalLines += Math.max(1, Math.round(height / singleLineHeight));
    }
    return totalLines;
  } finally {
    probe.replaceChildren();
  }
}

/**
 * Measures DOM-007 (Rücksendeangabe) fit inside the 80 mm endorsement zone (8 pt -> 6 pt).
 *
 * @param {HTMLElement | null} probe
 * @param {string} text
 * @returns {SingleLineFitResult}
 */
export function measureReturnAddressFit(probe, text) {
  return measureSingleLineFit(probe, text, {
    widthMm: FORM_B_GEOMETRY.endorsementZone.widthMm,
    maxFontSizePt: TYPOGRAPHY_RULES.endorsementZone.fontSizePt,
    minFontSizePt: TYPOGRAPHY_RULES.endorsementZone.returnAddressMinFontSizePt,
  });
}

/**
 * Counts rendered visual lines of DOM-006 endorsements within 80 mm at 8 pt / 10 pt.
 *
 * @param {HTMLElement | null} probe
 * @param {readonly string[]} lines
 * @returns {number}
 */
export function countEndorsementVisualLines(probe, lines) {
  return countVisualLines(probe, lines, {
    widthMm: FORM_B_GEOMETRY.endorsementZone.widthMm,
    fontSizePt: TYPOGRAPHY_RULES.endorsementZone.fontSizePt,
    lineHeightCss: `${TYPOGRAPHY_RULES.endorsementZone.lineHeightPt}pt`,
  });
}

/**
 * Counts rendered visual lines of DOM-008 recipient address lines within 80 mm
 * at `min(baseFontSizePt, 11 pt)` and fixed `4.55 mm` line height (REQ-008, DAT-002).
 *
 * @param {HTMLElement | null} probe
 * @param {readonly string[]} lines
 * @param {BaseFontSizePt} [baseFontSizePt=TYPOGRAPHY_RULES.defaultBaseFontSizePt]
 * @returns {number}
 */
export function countRecipientVisualLines(
  probe,
  lines,
  baseFontSizePt = TYPOGRAPHY_RULES.defaultBaseFontSizePt,
) {
  return countVisualLines(probe, lines, {
    widthMm: FORM_B_GEOMETRY.recipientAddressZone.widthMm,
    fontSizePt: getRecipientAddressFontSizePt(baseFontSizePt),
    lineHeightCss: `${TYPOGRAPHY_RULES.recipientAddressZone.lineHeightMm}mm`,
  });
}
