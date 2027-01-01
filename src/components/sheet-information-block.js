// @ts-check

import { FORM_B_GEOMETRY, TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  formatInformationBlockLabel,
  projectInformationBlock,
} from "../letter/normalize.js";
import { measureSingleLineFit } from "./sheet-measure.js";

/** @typedef {import('../letter/model.js').InformationBlock} InformationBlock */
/** @typedef {import('../letter/model.js').InformationBlockGroup} InformationBlockGroup */
/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {'empty' | 'date-only' | 'block'} InformationBlockLayoutMode */

/**
 * Horizontal gap between the label column (*Leitwörter*) and value column
 * (*neue Fluchtlinie*), matching `.sheet-info-grid` `column-gap: 2mm` (>= 1 whitespace
 * at both 8 pt and 10 pt; REQ-009).
 */
export const INFO_BLOCK_COLUMN_GAP_MM = 2;

/**
 * Tiny safety epsilon subtracted from measured value-column width during single-line
 * fit probing so subpixel rounding never causes a fitted single-line value to wrap.
 */
const FIT_WIDTH_EPSILON_MM = 0.05;

/**
 * @typedef {Object} InformationBlockEntryLayout
 * @property {string} label
 * @property {string} value
 * @property {number} fontSizePt
 * @property {boolean} wraps
 */

/**
 * @typedef {Object} InformationBlockGroupLayout
 * @property {InformationBlockEntryLayout[]} entries
 */

/**
 * @typedef {Object} InformationBlockLayout
 * @property {InformationBlockLayoutMode} layoutMode
 * @property {string | null} dateOnlyValue
 * @property {InformationBlockGroupLayout[]} groups
 * @property {number} valueColumnWidthMm
 * @property {number} heightMm
 * @property {boolean} fits
 */

/**
 * Checks whether a standard `Informationsblock` contains solely a populated `Datum`
 * entry (all `Bezugszeichen` and `Kommunikationsangaben` empty; REQ-009).
 *
 * @param {InformationBlock} informationBlock
 * @param {readonly InformationBlockGroup[]} projectedGroups
 * @returns {string | null}
 */
function getDateOnlyValue(informationBlock, projectedGroups) {
  if (informationBlock.mode !== "standard" || projectedGroups.length !== 1) {
    return null;
  }
  const onlyGroup = projectedGroups[0];
  if (!onlyGroup || onlyGroup.entries.length !== 1) {
    return null;
  }
  const onlyEntry = onlyGroup.entries[0];
  return onlyEntry?.label === "Datum" ? onlyEntry.value : null;
}

/**
 * Builds the DIN 5008 date-only paragraph element (base font size, right-aligned
 * to `Textfeld` right margin `190 mm`, bottom-aligned at `y_bottom = 90 mm`).
 *
 * @param {string} isoDate
 * @returns {HTMLParagraphElement}
 */
function buildDateOnlyElement(isoDate) {
  const el = document.createElement("p");
  el.className = "sheet-info-date-only";
  el.dataset["element"] = "infoDateOnly";
  el.textContent = isoDate;
  return el;
}

/**
 * Builds the canonical 2-column CSS subgrid DOM for DOM-009 (`Informationsblock`).
 * Shared by both off-flow measurement (`#measureProbe`) and live rendering so
 * measured height and rendered geometry stay strictly identical (REQ-009, DAT-002).
 *
 * @param {readonly InformationBlockGroupLayout[]} groups
 * @returns {HTMLDivElement}
 */
function buildInformationBlockGrid(groups) {
  const grid = document.createElement("div");
  grid.className = "sheet-info-grid";
  grid.dataset["element"] = "infoGrid";

  for (const group of groups) {
    const groupEl = document.createElement("dl");
    groupEl.className = "sheet-info-group";
    groupEl.dataset["element"] = "infoGroup";

    for (const entry of group.entries) {
      const labelEl = document.createElement("dt");
      labelEl.className = "sheet-info-label";
      labelEl.dataset["element"] = "infoLabel";
      labelEl.textContent = entry.label;

      const valueEl = document.createElement("dd");
      valueEl.className = "sheet-info-value";
      valueEl.dataset["element"] = "infoValue";
      valueEl.dataset["fontSizePt"] = String(entry.fontSizePt);
      valueEl.dataset["wrapped"] = entry.wraps ? "true" : "false";
      valueEl.style.setProperty(
        "--sheet-info-value-font-size",
        `${entry.fontSizePt}pt`,
      );
      valueEl.textContent = entry.value;

      groupEl.append(labelEl, valueEl);
    }

    grid.append(groupEl);
  }

  return grid;
}

/**
 * Measures the remaining value-column width (`minmax(0, 1fr)`) in millimeters
 * inside the real 2-column `.sheet-info-grid` for the currently rendered labels.
 *
 * @param {HTMLElement} probe
 * @param {readonly InformationBlockGroup[]} groups
 * @returns {number}
 */
function measureValueColumnWidthMm(probe, groups) {
  const { widthMm } = FORM_B_GEOMETRY.informationBlock;

  /** @type {Set<string>} */
  const uniqueLabels = new Set();
  for (const group of groups) {
    for (const entry of group.entries) {
      uniqueLabels.add(entry.label);
    }
  }

  const grid = document.createElement("div");
  grid.className = "sheet-info-grid";

  const groupEl = document.createElement("dl");
  groupEl.className = "sheet-info-group";

  /** @type {HTMLElement | null} */
  let sampleValueCell = null;

  for (const label of uniqueLabels) {
    const dt = document.createElement("dt");
    dt.className = "sheet-info-label";
    dt.textContent = label;

    const dd = document.createElement("dd");
    dd.className = "sheet-info-value";
    if (!sampleValueCell) {
      sampleValueCell = dd;
    }

    groupEl.append(dt, dd);
  }

  grid.append(groupEl);
  probe.replaceChildren(grid);

  try {
    const gridWidthPx = grid.getBoundingClientRect().width;
    const valueWidthPx = sampleValueCell?.getBoundingClientRect().width ?? 0;
    if (gridWidthPx <= 0) {
      return Math.max(0, widthMm - INFO_BLOCK_COLUMN_GAP_MM);
    }
    return Math.max(0, (valueWidthPx / gridWidthPx) * widthMm);
  } finally {
    probe.replaceChildren();
  }
}

/**
 * Measures the scale-invariant height in millimeters of a lone `Datum` line.
 *
 * @param {HTMLElement | null} probe
 * @param {string} isoDate
 * @returns {number}
 */
function measureDateOnlyHeightMm(probe, isoDate) {
  if (!probe) {
    return 0;
  }
  const { widthMm } = FORM_B_GEOMETRY.informationBlock;
  const box = document.createElement("div");
  box.style.width = `${widthMm}mm`;
  const dateEl = buildDateOnlyElement(isoDate);
  box.append(dateEl);
  probe.replaceChildren(box);

  try {
    const boxRect = box.getBoundingClientRect();
    const dateRect = dateEl.getBoundingClientRect();
    return boxRect.width > 0 ? (dateRect.height / boxRect.width) * widthMm : 0;
  } finally {
    probe.replaceChildren();
  }
}

/**
 * Computes the complete DIN 5008 DOM-009 layout: date-only placement vs. canonical
 * group projection, shared secondary alignment column width, per-value `10 pt -> 8 pt`
 * shrink before wrapping, and exact rendered height in millimeters against the 85 mm cap
 * (REQ-009, DAT-002).
 *
 * @param {HTMLElement | null} measureProbe
 * @param {InformationBlock} informationBlock
 * @returns {InformationBlockLayout}
 */
export function measureInformationBlockLayout(measureProbe, informationBlock) {
  const { widthMm, maxHeightMm } = FORM_B_GEOMETRY.informationBlock;
  const { valueFontSizePt, valueMinFontSizePt } =
    TYPOGRAPHY_RULES.informationBlock;
  const projectedGroups = projectInformationBlock(informationBlock);

  if (projectedGroups.length === 0) {
    return {
      layoutMode: "empty",
      dateOnlyValue: null,
      groups: [],
      valueColumnWidthMm: widthMm,
      heightMm: 0,
      fits: true,
    };
  }

  const dateOnlyValue = getDateOnlyValue(informationBlock, projectedGroups);
  if (dateOnlyValue !== null) {
    const heightMm = measureDateOnlyHeightMm(measureProbe, dateOnlyValue);
    return {
      layoutMode: "date-only",
      dateOnlyValue,
      groups: [],
      valueColumnWidthMm: widthMm,
      heightMm,
      fits: heightMm <= maxHeightMm,
    };
  }

  // Terminate every non-empty Leitwort (DOM-030) with ':' once before both
  // column-width measurement and rendering so measured and rendered widths match.
  const formattedGroups = projectedGroups.map((group) => ({
    entries: group.entries.map((entry) => ({
      label: formatInformationBlockLabel(entry.label),
      value: entry.value,
    })),
  }));

  if (!measureProbe) {
    const fallbackGroups = formattedGroups.map((group) => ({
      entries: group.entries.map((entry) => ({
        label: entry.label,
        value: entry.value,
        fontSizePt: valueFontSizePt,
        wraps: false,
      })),
    }));
    return {
      layoutMode: "block",
      dateOnlyValue: null,
      groups: fallbackGroups,
      valueColumnWidthMm: Math.max(0, widthMm - INFO_BLOCK_COLUMN_GAP_MM),
      heightMm: 0,
      fits: true,
    };
  }

  const valueColumnWidthMm = measureValueColumnWidthMm(
    measureProbe,
    formattedGroups,
  );
  const fitWidthMm = Math.max(0, valueColumnWidthMm - FIT_WIDTH_EPSILON_MM);

  /** @type {InformationBlockGroupLayout[]} */
  const resolvedGroups = formattedGroups.map((group) => ({
    entries: group.entries.map((entry) => {
      const fit = measureSingleLineFit(measureProbe, entry.value, {
        widthMm: fitWidthMm,
        maxFontSizePt: valueFontSizePt,
        minFontSizePt: valueMinFontSizePt,
      });
      return {
        label: entry.label,
        value: entry.value,
        fontSizePt: fit.fontSizePt,
        wraps: !fit.fits,
      };
    }),
  }));

  const grid = buildInformationBlockGrid(resolvedGroups);
  measureProbe.replaceChildren(grid);

  try {
    const gridRect = grid.getBoundingClientRect();
    const heightMm =
      gridRect.width > 0 ? (gridRect.height / gridRect.width) * widthMm : 0;
    return {
      layoutMode: "block",
      dateOnlyValue: null,
      groups: resolvedGroups,
      valueColumnWidthMm,
      heightMm,
      fits: heightMm <= maxHeightMm,
    };
  } finally {
    measureProbe.replaceChildren();
  }
}

/**
 * Renders DOM-009 (`Informationsblock`) into the sheet's information block zone
 * (REQ-005, REQ-009, DAT-002).
 *
 * @param {HTMLElement} zoneEl
 * @param {HTMLElement | null} measureProbe
 * @param {Letter} letter
 * @returns {InformationBlockLayout}
 */
export function renderInformationBlock(zoneEl, measureProbe, letter) {
  const layout = measureInformationBlockLayout(
    measureProbe,
    letter.informationBlock,
  );

  zoneEl.dataset["layout"] = layout.layoutMode;

  if (layout.layoutMode === "empty") {
    zoneEl.dataset["heightMm"] = "0";
    zoneEl.replaceChildren();
    return layout;
  }

  zoneEl.dataset["heightMm"] = layout.heightMm.toFixed(2);

  if (layout.layoutMode === "date-only" && layout.dateOnlyValue !== null) {
    zoneEl.replaceChildren(buildDateOnlyElement(layout.dateOnlyValue));
    return layout;
  }

  zoneEl.replaceChildren(buildInformationBlockGrid(layout.groups));
  return layout;
}
