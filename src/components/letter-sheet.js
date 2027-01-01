// @ts-check

import { getFontCssStack } from "../letter/fonts.js";
import { FORM_B_GEOMETRY, TYPOGRAPHY_RULES } from "../letter/geometry.js";
import { renderEndorsementZone } from "./sheet-endorsement-zone.js";
import {
  measureInformationBlockLayout,
  renderInformationBlock,
} from "./sheet-information-block.js";
import {
  countEndorsementVisualLines,
  countRecipientVisualLines,
  countVisualLines,
  measureReturnAddressFit,
  measureSingleLineFit,
} from "./sheet-measure.js";
import { renderRecipientAddressZone } from "./sheet-recipient-zone.js";
import { renderTextArea } from "./sheet-text-area.js";

/** @typedef {import('../letter/model.js').InformationBlock} InformationBlock */
/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/types.js').BaseFontSizePt} BaseFontSizePt */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./sheet-information-block.js').InformationBlockLayout} InformationBlockLayout */
/** @typedef {import('./sheet-measure.js').SingleLineFitOptions} SingleLineFitOptions */
/** @typedef {import('./sheet-measure.js').SingleLineFitResult} SingleLineFitResult */
/** @typedef {import('./sheet-measure.js').VisualLineCountOptions} VisualLineCountOptions */
/**
 * @typedef {'letterhead' | 'addressField' | 'endorsementZone' | 'recipientAddressZone' | 'informationBlock' | 'textArea'} SheetZoneName
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_PREVIEW_SCALE = 1;
const MARK_THICKNESS_MM = 0.25;

/** Standard ISO 838 (DIN 838) 2-hole punch coordinates in mm for preview-only aids (DES-002). */
const PREVIEW_PUNCH_HOLES_MM = Object.freeze([
  { cx: 12, cy: 108.5, r: 3 },
  { cx: 12, cy: 188.5, r: 3 },
]);

/**
 * Creates a horizontal vector SVG hairline mark centered vertically at `mark.yMm`.
 * Uses `<rect>` rather than `<line>` so all browser engines report a consistent
 * non-zero bounding box while remaining foreground vector graphics for print.
 *
 * @param {string} markName
 * @param {{ readonly xMm: number, readonly yMm: number, readonly lengthMm: number }} mark
 * @returns {SVGRectElement}
 */
function createMarkRect(markName, mark) {
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("class", "letter-sheet__mark");
  rect.setAttribute("data-mark", markName);
  rect.setAttribute("x", String(mark.xMm));
  rect.setAttribute("y", String(mark.yMm - MARK_THICKNESS_MM / 2));
  rect.setAttribute("width", String(mark.lengthMm));
  rect.setAttribute("height", String(MARK_THICKNESS_MM));
  return rect;
}

/**
 * Cohesive Light-DOM Web Component rendering the canonical DIN 5008 Form B A4 sheet
 * inside a ResizeObserver-driven, scale-invariant preview viewport (REQ-005, REQ-015, ARC-002).
 */
export class LetterSheet extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {boolean} */
  #initialized = false;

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

  /** @type {boolean} */
  #fontsWatchStarted = false;

  /** @param {Event} event */
  #onStoreChange = (event) => {
    const customEvent = /** @type {CustomEvent<{ letter: Letter }>} */ (event);
    this.#renderLetter(customEvent.detail.letter);
  };

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    if (this.#store === value) {
      return;
    }
    this.#detachStore();
    this.#store = value;
    if (this.isConnected) {
      this.#attachStore();
    }
  }

  /**
   * Returns the canonical `210 mm x 297 mm` `<article>` sheet element.
   *
   * @returns {HTMLElement | null}
   */
  get pageElement() {
    return this.#page;
  }

  /**
   * Returns a DIN 5008 zone container element by its canonical DOM code name.
   *
   * @param {SheetZoneName} zoneName
   * @returns {HTMLElement | null}
   */
  getZone(zoneName) {
    return this.#zones.get(zoneName) ?? null;
  }

  /**
   * @param {string} text
   * @param {SingleLineFitOptions} options
   * @returns {SingleLineFitResult}
   */
  measureSingleLineFit(text, options) {
    return measureSingleLineFit(this.#measureProbe, text, options);
  }

  /**
   * @param {readonly string[]} lines
   * @param {VisualLineCountOptions} options
   * @returns {number}
   */
  countVisualLines(lines, options) {
    return countVisualLines(this.#measureProbe, lines, options);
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
    const resolvedBaseFontSizePt =
      baseFontSizePt ??
      this.#store?.getLetter().typography.baseFontSizePt ??
      TYPOGRAPHY_RULES.defaultBaseFontSizePt;
    return countRecipientVisualLines(
      this.#measureProbe,
      lines,
      resolvedBaseFontSizePt,
    );
  }

  /**
   * Measures DOM-009 (`Informationsblock`) layout, per-value shrink/wrap, and
   * total height in mm against the 85 mm cap (REQ-009, DAT-002).
   *
   * @param {InformationBlock} informationBlock
   * @returns {InformationBlockLayout}
   */
  measureInformationBlockLayout(informationBlock) {
    return measureInformationBlockLayout(this.#measureProbe, informationBlock);
  }

  /**
   * Briefly highlights a preview zone border to visually connect a form
   * capacity limit to its DIN 5008 physical zone (preview-only, stripped in print).
   *
   * @param {SheetZoneName} zoneName
   */
  pulseZoneLimit(zoneName) {
    const zoneEl = this.#zones.get(zoneName);
    if (!zoneEl) {
      return;
    }

    const existingTimer = this.#zonePulseTimers.get(zoneName);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
    }

    zoneEl.classList.remove("sheet-zone--limit-pulse");
    void zoneEl.offsetWidth;
    zoneEl.classList.add("sheet-zone--limit-pulse");

    const timer = window.setTimeout(() => {
      zoneEl.classList.remove("sheet-zone--limit-pulse");
      this.#zonePulseTimers.delete(zoneName);
    }, 900);
    this.#zonePulseTimers.set(zoneName, timer);
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#buildDom();
      this.#initialized = true;
    }

    this.#attachStore();
    this.#startScaleObserver();

    if (!this.#fontsWatchStarted && document.fonts) {
      this.#fontsWatchStarted = true;
      void document.fonts.ready.then(() => {
        if (this.isConnected && this.#store) {
          this.#renderLetter(this.#store.getLetter());
        }
      });
    }
  }

  disconnectedCallback() {
    this.#detachStore();
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    for (const timer of this.#zonePulseTimers.values()) {
      window.clearTimeout(timer);
    }
    this.#zonePulseTimers.clear();
  }

  #buildDom() {
    this.classList.add("letter-sheet");

    const viewport = document.createElement("div");
    viewport.className = "letter-sheet__viewport";

    const page = document.createElement("article");
    page.className = "letter-sheet__page";
    page.dataset["template"] = FORM_B_GEOMETRY.id;
    page.setAttribute("aria-label", "DIN-5008-Briefseite");

    const marksSvg = this.#buildMarksOverlay();
    const previewAidsSvg = this.#buildPreviewAidsOverlay();

    const letterhead = this.#createZone("header", "sheet-letterhead", "letterhead");
    const endorsementZone = this.#createZone(
      "div",
      "sheet-endorsement-zone",
      "endorsementZone",
    );
    const recipientZone = this.#createZone(
      "div",
      "sheet-recipient-zone",
      "recipientAddressZone",
    );
    const addressField = this.#createZone(
      "section",
      "sheet-address-field",
      "addressField",
    );
    addressField.append(endorsementZone, recipientZone);

    const infoBlock = this.#createZone(
      "section",
      "sheet-info-block",
      "informationBlock",
    );

    const headerBand = document.createElement("div");
    headerBand.className = "sheet-header-band";
    headerBand.append(addressField, infoBlock);

    const textArea = this.#createZone("section", "sheet-text-area", "textArea");

    const measureProbe = document.createElement("div");
    measureProbe.className = "letter-sheet__measure-probe";
    measureProbe.setAttribute("aria-hidden", "true");

    page.append(
      marksSvg,
      previewAidsSvg,
      letterhead,
      headerBand,
      textArea,
      measureProbe,
    );
    viewport.append(page);

    this.#page = page;
    this.#measureProbe = measureProbe;
    this.replaceChildren(viewport);
  }

  /** @returns {SVGSVGElement} */
  #buildMarksOverlay() {
    const { page, foldMarks, punchMark } = FORM_B_GEOMETRY;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "letter-sheet__marks");
    svg.setAttribute("viewBox", `0 0 ${page.widthMm} ${page.heightMm}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const upperFold = createMarkRect("fold-upper", foldMarks.upper);
    const punch = createMarkRect("punch", punchMark);
    const lowerFold = createMarkRect("fold-lower", foldMarks.lower);

    svg.append(upperFold, punch, lowerFold);
    this.#upperFoldMark = upperFold;
    this.#punchMark = punch;
    this.#lowerFoldMark = lowerFold;

    return svg;
  }

  /** @returns {SVGSVGElement} */
  #buildPreviewAidsOverlay() {
    const { page } = FORM_B_GEOMETRY;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "letter-sheet__preview-aids");
    svg.setAttribute("data-preview-only", "punch-holes");
    svg.setAttribute("viewBox", `0 0 ${page.widthMm} ${page.heightMm}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    for (const hole of PREVIEW_PUNCH_HOLES_MM) {
      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("class", "letter-sheet__punch-hole");
      circle.setAttribute("cx", String(hole.cx));
      circle.setAttribute("cy", String(hole.cy));
      circle.setAttribute("r", String(hole.r));
      svg.append(circle);
    }

    return svg;
  }

  /**
   * @param {'header' | 'section' | 'div'} tagName
   * @param {string} className
   * @param {SheetZoneName} zoneName
   * @returns {HTMLElement}
   */
  #createZone(tagName, className, zoneName) {
    const el = document.createElement(tagName);
    el.className = `sheet-zone ${className}`;
    el.dataset["zone"] = zoneName;
    this.#zones.set(zoneName, el);
    return el;
  }

  #attachStore() {
    if (!this.#store) {
      return;
    }
    this.#store.addEventListener("change", this.#onStoreChange);
    this.#renderLetter(this.#store.getLetter());
  }

  #detachStore() {
    this.#store?.removeEventListener("change", this.#onStoreChange);
  }

  /** @param {Letter} letter */
  #renderLetter(letter) {
    if (!this.#page) {
      return;
    }

    this.#page.dataset["template"] = letter.documentTemplate;
    this.#page.style.setProperty(
      "--sheet-font-family",
      getFontCssStack(letter.typography.fontFamily),
    );
    this.#page.style.setProperty(
      "--sheet-base-font-size",
      `${letter.typography.baseFontSizePt}pt`,
    );
    this.#page.style.setProperty(
      "--sheet-line-height-factor",
      String(letter.typography.lineHeightFactor),
    );
    this.#page.style.setProperty(
      "--sheet-subject-top-blank-lines",
      String(letter.textArea.subjectTopBlankLines),
    );

    const hideFoldMarks = !letter.pageMarks.foldMarks;
    const hidePunchMark = !letter.pageMarks.punchMark;
    this.#upperFoldMark?.toggleAttribute("hidden", hideFoldMarks);
    this.#lowerFoldMark?.toggleAttribute("hidden", hideFoldMarks);
    this.#punchMark?.toggleAttribute("hidden", hidePunchMark);

    const endorsementZone = this.#zones.get("endorsementZone");
    if (endorsementZone) {
      renderEndorsementZone(endorsementZone, this.#measureProbe, letter);
    }

    const recipientZone = this.#zones.get("recipientAddressZone");
    if (recipientZone) {
      renderRecipientAddressZone(recipientZone, letter);
    }

    const infoBlockZone = this.#zones.get("informationBlock");
    if (infoBlockZone) {
      renderInformationBlock(infoBlockZone, this.#measureProbe, letter);
    }

    const textAreaZone = this.#zones.get("textArea");
    if (textAreaZone) {
      renderTextArea(textAreaZone, letter);
    }
  }

  #startScaleObserver() {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        this.#updateScale(entry.contentRect.width, entry.contentRect.height);
      }
    });
    this.#resizeObserver.observe(this);
    this.#updateScale(this.clientWidth, this.clientHeight);
  }

  /**
   * Updates visual-only scale so the canonical 210 mm x 297 mm sheet fits
   * inside the preview stage without altering layout widths or line wrapping.
   *
   * @param {number} availableWidth
   * @param {number} availableHeight
   */
  #updateScale(availableWidth, availableHeight) {
    if (!this.#page || availableWidth <= 0 || availableHeight <= 0) {
      return;
    }

    const sheetWidth = this.#page.offsetWidth;
    const sheetHeight = this.#page.offsetHeight;
    if (sheetWidth <= 0 || sheetHeight <= 0) {
      return;
    }

    const rawScale = Math.min(
      availableWidth / sheetWidth,
      availableHeight / sheetHeight,
      MAX_PREVIEW_SCALE,
    );
    // Floor to 4 decimals so subpixel rounding never overflows the stage container.
    const scale = Math.max(0.1, Math.floor(rawScale * 10000) / 10000);
    this.style.setProperty("--preview-scale", String(scale));
  }
}

export function registerLetterSheet() {
  if (!customElements.get("letter-sheet")) {
    customElements.define("letter-sheet", LetterSheet);
  }
}
