// @ts-check

import {
  FORM_B_GEOMETRY,
  getRecipientAddressFontSizePt,
  TYPOGRAPHY_RULES,
} from "../letter/geometry.js";
import { el } from "./dom.js";

/** @typedef {import('../letter/types.js').BaseFontSizePt} BaseFontSizePt */
/** @typedef {{ widthMm: number, maxFontSizePt: number, minFontSizePt: number }} SingleLineFitOptions */
/** @typedef {{ fontSizePt: number, fits: boolean }} SingleLineFitResult */
/** @typedef {{ widthMm: number, fontSizePt: number, lineHeightCss: string }} VisualLineCountOptions */

/**
 * Mounts temporary measurement nodes inside the off-flow sheet probe and always cleans up.
 *
 * @template T
 * @param {HTMLElement} probe
 * @param {readonly Node[]} nodes
 * @param {() => T} measure
 * @returns {T}
 */
export function withProbe(probe, nodes, measure) {
  probe.replaceChildren(...nodes);
  try {
    return measure();
  } finally {
    probe.replaceChildren();
  }
}

/**
 * Computes the largest font size in `[minFontSizePt, maxFontSizePt]` at which
 * a single-line string fits within `widthMm` inside the canonical A4 sheet.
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

  const box = el("div", { style: { width: `${widthMm}mm` } });
  const span = el("span", {
    text: trimmed,
    style: { display: "inline-block", "white-space": "nowrap", "line-height": "1" },
  });

  return withProbe(probe, [box, span], () => {
    const maxWidth = box.getBoundingClientRect().width;
    if (maxWidth <= 0) return { fontSizePt: maxFontSizePt, fits: true };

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
      if (measureAt(mid) <= maxWidth) low = mid;
      else high = mid;
    }

    let chosen = Math.max(minFontSizePt, Math.floor(low * 20) / 20);
    while (chosen > minFontSizePt && measureAt(chosen) > maxWidth) {
      chosen = Math.max(minFontSizePt, Math.round((chosen - 0.05) * 100) / 100);
    }
    return { fontSizePt: chosen, fits: true };
  });
}

/**
 * Counts total rendered visual lines across logical lines wrapped within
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
  if (nonEmpty.length === 0 || !probe) return nonEmpty.length;

  const probeLine = el("div", { text: "X" });
  const container = el(
    "div",
    {
      style: {
        width: `${widthMm}mm`,
        "font-size": `${fontSizePt}pt`,
        "line-height": lineHeightCss,
        "overflow-wrap": "anywhere",
        "white-space": "normal",
      },
    },
    probeLine,
  );

  return withProbe(probe, [container], () => {
    const singleLineHeight = probeLine.getBoundingClientRect().height;
    if (singleLineHeight <= 0) return nonEmpty.length;

    let totalLines = 0;
    for (const line of nonEmpty) {
      probeLine.textContent = line;
      totalLines += Math.max(
        1,
        Math.round(probeLine.getBoundingClientRect().height / singleLineHeight),
      );
    }
    return totalLines;
  });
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
