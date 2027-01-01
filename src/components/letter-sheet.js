// @ts-check

import { getFontCssStack } from "../letter/fonts.js";
import {
  FORM_B_GEOMETRY,
  getTextAreaBottomLimitMm,
  getTextAreaTopMm,
  TYPOGRAPHY_RULES,
} from "../letter/geometry.js";
import { el, setCssProps, svgEl } from "./dom.js";
import { LetterElement } from "./letter-element.js";
import { renderEndorsementZone } from "./sheet-endorsement-zone.js";
import {
  measureInformationBlockLayout,
  renderInformationBlock,
} from "./sheet-information-block.js";
import {
  countEndorsementVisualLines,
  countRecipientVisualLines,
  measureReturnAddressFit,
} from "./sheet-measure.js";
import { renderRecipientAddressZone } from "./sheet-recipient-zone.js";
import { measureTextAreaHeightMm, renderTextArea } from "./sheet-text-area.js";

/** @typedef {import('../letter/model.js').InformationBlock} InformationBlock */
/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/types.js').BaseFontSizePt} BaseFontSizePt */
/** @typedef {import('../letter/types.js').FontFamilyId} FontFamilyId */
/** @typedef {import('./sheet-information-block.js').InformationBlockLayout} InformationBlockLayout */
/** @typedef {import('./sheet-measure.js').SingleLineFitResult} SingleLineFitResult */
/** @typedef {'letterhead' | 'addressField' | 'endorsementZone' | 'recipientAddressZone' | 'informationBlock' | 'textArea'} SheetZoneName */
/**
 * @typedef {{
 *   infoBlockHeightMm: number,
 *   textAreaTopMm: number,
 *   textAreaHeightMm: number,
 *   availableTextHeightMm: number,
 *   bottomMm: number,
 *   maxBottomMm: number,
 *   fits: boolean,
 * }} SinglePageFitResult
 */

const MAX_PREVIEW_SCALE = 1;
const MARK_THICKNESS_MM = 0.25;

/** Standard ISO 838 (DIN 838) 2-hole punch coordinates in mm for preview-only aids (DES-002). */
const PREVIEW_PUNCH_HOLES_MM = Object.freeze([
  { cx: 12, cy: 108.5, r: 3 },
  { cx: 12, cy: 188.5, r: 3 },
]);

/**
 * Creates a horizontal vector SVG hairline mark centered vertically at `mark.yMm`.
 *
 * @param {string} markName
 * @param {{ readonly xMm: number, readonly yMm: number, readonly lengthMm: number }} mark
 * @returns {SVGRectElement}
 */
function createMarkRect(markName, mark) {
  return svgEl("rect", {
    class: "letter-sheet__mark",
    "data-mark": markName,
    x: mark.xMm,
    y: mark.yMm - MARK_THICKNESS_MM / 2,
    width: mark.lengthMm,
    height: MARK_THICKNESS_MM,
  });
}

/**
 * Cohesive Light-DOM Web Component rendering the canonical DIN 5008 Form B A4 sheet
 * inside a ResizeObserver-driven, scale-invariant preview viewport (REQ-005, REQ-015, ARC-002).
 */
export class LetterSheet extends LetterElement {
  /** @type {HTMLElement | null} */
  #page = null;

  /** @type {HTMLDivElement | null} */
  #measureProbe = null;

  /** @type {SVGRectElement | null} */
  #upperFoldMark = null;

  /** @type {SVGRectElement | null} */
  #punchMark = null;

  /** @type {SVGRectElement | null} */
  #lowerFoldMark = null;

  /** @type {Map<SheetZoneName, HTMLElement>} */
  #zones = new Map();

  /** @type {ResizeObserver | null} */
  #resizeObserver = null;

  /** @type {Map<SheetZoneName, number>} */
  #zonePulseTimers = new Map();

  /** @type {InformationBlock | null} */
  #cachedInfoBlock = null;

  /** @type {FontFamilyId | null} */
  #cachedInfoFontFamily = null;

  /** @type {number | null} */
  #cachedInfoBlockHeightMm = null;

  /** @override */
  get watchFonts() {
    return true;
  }

  /**
   * @param {SheetZoneName} zoneName
   * @returns {HTMLElement | null}
   */
  getZone(zoneName) {
    return this.#zones.get(zoneName) ?? null;
  }

  /**
   * @param {string} text
   * @returns {SingleLineFitResult}
   */
  measureReturnAddressFit(text) {
    return measureReturnAddressFit(this.#measureProbe, text);
  }

  /**
   * @param {readonly string[]} lines
   * @returns {number}
   */
  countEndorsementVisualLines(lines) {
    return countEndorsementVisualLines(this.#measureProbe, lines);
  }

  /**
   * @param {readonly string[]} lines
   * @param {BaseFontSizePt} [baseFontSizePt]
   * @returns {number}
   */
  countRecipientVisualLines(lines, baseFontSizePt) {
    const resolvedPt =
      baseFontSizePt ??
      this.store?.getLetter().typography.baseFontSizePt ??
      TYPOGRAPHY_RULES.defaultBaseFontSizePt;
    return countRecipientVisualLines(this.#measureProbe, lines, resolvedPt);
  }

  /**
   * @param {InformationBlock} informationBlock
   * @returns {InformationBlockLayout}
   */
  measureInformationBlockLayout(informationBlock) {
    return measureInformationBlockLayout(this.#measureProbe, informationBlock);
  }

  /**
   * Measures canonical single-page vertical fit (`y <= 277 mm`) across
   * `Informationsblock` and `Textfeld` (including reserved 3-line signature space)
   * without mutating the live sheet DOM (REQ-010, REQ-012, DAT-002, ARC-002).
   *
   * @param {Letter} letter
   * @returns {SinglePageFitResult}
   */
  measureSinglePageFit(letter) {
    const maxBottomMm = getTextAreaBottomLimitMm(FORM_B_GEOMETRY);
    const infoBlockHeightMm =
      this.#cachedInfoBlock === letter.informationBlock &&
      this.#cachedInfoFontFamily === letter.typography.fontFamily &&
      this.#cachedInfoBlockHeightMm !== null
        ? this.#cachedInfoBlockHeightMm
        : measureInformationBlockLayout(this.#measureProbe, letter.informationBlock)
            .heightMm;

    const infoBlockBottomMm =
      infoBlockHeightMm > 0
        ? FORM_B_GEOMETRY.informationBlock.yMm + infoBlockHeightMm
        : 0;
    const textAreaTopMm = getTextAreaTopMm({
      geometry: FORM_B_GEOMETRY,
      infoBlockBottomMm,
      subjectTopBlankLines: letter.textArea.subjectTopBlankLines,
      baseFontSizePt: letter.typography.baseFontSizePt,
      lineHeightFactor: letter.typography.lineHeightFactor,
    });
    const textAreaHeightMm = measureTextAreaHeightMm(this.#measureProbe, letter);
    const addressBottomMm =
      FORM_B_GEOMETRY.addressField.yMm + FORM_B_GEOMETRY.addressField.heightMm;
    const maxInfoBottomMm =
      FORM_B_GEOMETRY.informationBlock.yMm + FORM_B_GEOMETRY.informationBlock.maxHeightMm;
    const headerBottomMm = Math.max(
      addressBottomMm,
      Math.min(infoBlockBottomMm, maxInfoBottomMm),
    );
    const bottomMm =
      textAreaHeightMm > 0 ? textAreaTopMm + textAreaHeightMm : headerBottomMm;
    const availableTextHeightMm = Math.max(0, maxBottomMm - textAreaTopMm);

    return {
      infoBlockHeightMm,
      textAreaTopMm,
      textAreaHeightMm,
      availableTextHeightMm,
      bottomMm,
      maxBottomMm,
      fits: bottomMm <= maxBottomMm,
    };
  }

  /**
   * Briefly highlights a preview zone border when a form capacity limit blocks input.
   *
   * @param {SheetZoneName} zoneName
   */
  pulseZoneLimit(zoneName) {
    const zoneEl = this.#zones.get(zoneName);
    if (!zoneEl) return;

    const existingTimer = this.#zonePulseTimers.get(zoneName);
    if (existingTimer !== undefined) window.clearTimeout(existingTimer);

    zoneEl.classList.remove("sheet-zone--limit-pulse");
    void zoneEl.offsetWidth;
    zoneEl.classList.add("sheet-zone--limit-pulse");

    this.#zonePulseTimers.set(
      zoneName,
      window.setTimeout(() => {
        zoneEl.classList.remove("sheet-zone--limit-pulse");
        this.#zonePulseTimers.delete(zoneName);
      }, 900),
    );
  }

  /** @override */
  buildDom() {
    this.classList.add("letter-sheet");
    const { page, foldMarks, punchMark } = FORM_B_GEOMETRY;
    const viewBox = `0 0 ${page.widthMm} ${page.heightMm}`;

    this.#upperFoldMark = createMarkRect("fold-upper", foldMarks.upper);
    this.#punchMark = createMarkRect("punch", punchMark);
    this.#lowerFoldMark = createMarkRect("fold-lower", foldMarks.lower);

    const marksSvg = svgEl(
      "svg",
      { class: "letter-sheet__marks", viewBox, "aria-hidden": "true", focusable: "false" },
      this.#upperFoldMark,
      this.#punchMark,
      this.#lowerFoldMark,
    );
    const previewAidsSvg = svgEl(
      "svg",
      {
        class: "letter-sheet__preview-aids",
        "data-preview-only": "punch-holes",
        viewBox,
        "aria-hidden": "true",
        focusable: "false",
      },
      ...PREVIEW_PUNCH_HOLES_MM.map((hole) =>
        svgEl("circle", { class: "letter-sheet__punch-hole", ...hole }),
      ),
    );

    const addressField = this.#createZone(
      "section",
      "sheet-address-field",
      "addressField",
      this.#createZone("div", "sheet-endorsement-zone", "endorsementZone"),
      this.#createZone("div", "sheet-recipient-zone", "recipientAddressZone"),
    );

    this.#measureProbe = el("div", {
      className: "letter-sheet__measure-probe",
      attrs: { "aria-hidden": "true" },
    });

    this.#page = el(
      "article",
      {
        className: "letter-sheet__page",
        dataset: { template: FORM_B_GEOMETRY.id },
        attrs: { "aria-label": "DIN-5008-Briefseite" },
      },
      marksSvg,
      previewAidsSvg,
      this.#createZone("header", "sheet-letterhead", "letterhead"),
      el(
        "div",
        { className: "sheet-header-band" },
        addressField,
        this.#createZone("section", "sheet-info-block", "informationBlock"),
      ),
      this.#createZone("section", "sheet-text-area", "textArea"),
      this.#measureProbe,
    );

    this.replaceChildren(
      el("div", { className: "letter-sheet__viewport" }, this.#page),
    );
  }

  /** @override */
  onConnect() {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) this.#updateScale(entry.contentRect.width, entry.contentRect.height);
    });
    this.#resizeObserver.observe(this);
    this.#updateScale(this.clientWidth, this.clientHeight);
  }

  /** @override */
  onDisconnect() {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    for (const timer of this.#zonePulseTimers.values()) {
      window.clearTimeout(timer);
    }
    this.#zonePulseTimers.clear();
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    if (!this.#page) return;

    this.#page.dataset["template"] = letter.documentTemplate;
    setCssProps(this.#page, {
      "--sheet-font-family": getFontCssStack(letter.typography.fontFamily),
      "--sheet-base-font-size": `${letter.typography.baseFontSizePt}pt`,
      "--sheet-line-height-factor": String(letter.typography.lineHeightFactor),
      "--sheet-subject-top-blank-lines": String(letter.textArea.subjectTopBlankLines),
    });

    const hideFoldMarks = !letter.pageMarks.foldMarks;
    this.#upperFoldMark?.toggleAttribute("hidden", hideFoldMarks);
    this.#lowerFoldMark?.toggleAttribute("hidden", hideFoldMarks);
    this.#punchMark?.toggleAttribute("hidden", !letter.pageMarks.punchMark);

    const endorsementZone = this.#zones.get("endorsementZone");
    if (endorsementZone) renderEndorsementZone(endorsementZone, this.#measureProbe, letter);

    const recipientZone = this.#zones.get("recipientAddressZone");
    if (recipientZone) renderRecipientAddressZone(recipientZone, letter);

    const infoBlockZone = this.#zones.get("informationBlock");
    if (infoBlockZone) {
      const infoLayout = renderInformationBlock(infoBlockZone, this.#measureProbe, letter);
      this.#cachedInfoBlock = letter.informationBlock;
      this.#cachedInfoFontFamily = letter.typography.fontFamily;
      this.#cachedInfoBlockHeightMm = infoLayout.heightMm;
    }

    const textAreaZone = this.#zones.get("textArea");
    if (textAreaZone) renderTextArea(textAreaZone, letter);
  }

  /**
   * @param {'header' | 'section' | 'div'} tagName
   * @param {string} className
   * @param {SheetZoneName} zoneName
   * @param {...HTMLElement} children
   * @returns {HTMLElement}
   */
  #createZone(tagName, className, zoneName, ...children) {
    const zone = el(
      tagName,
      { className: `sheet-zone ${className}`, dataset: { zone: zoneName } },
      ...children,
    );
    this.#zones.set(zoneName, zone);
    return zone;
  }

  /**
   * Updates visual-only scale so the canonical 210 mm x 297 mm sheet fits
   * inside the preview stage without altering layout widths or line wrapping.
   *
   * @param {number} availableWidth
   * @param {number} availableHeight
   */
  #updateScale(availableWidth, availableHeight) {
    if (!this.#page || availableWidth <= 0 || availableHeight <= 0) return;
    const sheetWidth = this.#page.offsetWidth;
    const sheetHeight = this.#page.offsetHeight;
    if (sheetWidth <= 0 || sheetHeight <= 0) return;

    const rawScale = Math.min(
      availableWidth / sheetWidth,
      availableHeight / sheetHeight,
      MAX_PREVIEW_SCALE,
    );
    const scale = Math.max(0.1, Math.floor(rawScale * 10000) / 10000);
    this.style.setProperty("--preview-scale", String(scale));
  }
}
