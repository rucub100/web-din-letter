// @ts-check

import { FORM_B_GEOMETRY, TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  formatInformationBlockLabel,
  projectInformationBlock,
} from "../letter/normalize.js";
import { el } from "./dom.js";
import { measureSingleLineFit, withProbe } from "./sheet-measure.js";

/** @typedef {import('../letter/model.js').InformationBlock} InformationBlock */
/** @typedef {import('../letter/model.js').InformationBlockGroup} InformationBlockGroup */
/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {'empty' | 'date-only' | 'block'} InformationBlockLayoutMode */
/** @typedef {{ label: string, value: string, fontSizePt: number, wraps: boolean }} InformationBlockEntryLayout */
/** @typedef {{ entries: InformationBlockEntryLayout[] }} InformationBlockGroupLayout */
/**
 * @typedef {{
 *   layoutMode: InformationBlockLayoutMode,
 *   dateOnlyValue: string | null,
 *   groups: InformationBlockGroupLayout[],
 *   valueColumnWidthMm: number,
 *   heightMm: number,
 *   fits: boolean,
 * }} InformationBlockLayout
 */

export const INFO_BLOCK_COLUMN_GAP_MM = 2;
const FIT_WIDTH_EPSILON_MM = 0.05;

/**
 * Returns the lone ISO date string when DOM-009 contains solely `Datum` (REQ-009).
 *
 * @param {InformationBlock} informationBlock
 * @param {readonly InformationBlockGroup[]} projectedGroups
 * @returns {string | null}
 */
function getDateOnlyValue(informationBlock, projectedGroups) {
  const onlyEntry =
    informationBlock.mode === "standard" &&
    projectedGroups.length === 1 &&
    projectedGroups[0]?.entries.length === 1
      ? projectedGroups[0].entries[0]
      : null;
  return onlyEntry?.label === "Datum" ? onlyEntry.value : null;
}

/**
 * @param {string} isoDate
 * @returns {HTMLParagraphElement}
 */
function buildDateOnlyElement(isoDate) {
  return el("p", {
    className: "sheet-info-date-only",
    dataset: { element: "infoDateOnly" },
    text: isoDate,
  });
}

/**
 * Builds the canonical 2-column CSS subgrid DOM for DOM-009 (shared by probe & live sheet).
 *
 * @param {readonly InformationBlockGroupLayout[]} groups
 * @returns {HTMLDivElement}
 */
function buildInformationBlockGrid(groups) {
  return el(
    "div",
    { className: "sheet-info-grid", dataset: { element: "infoGrid" } },
    ...groups.map((group) =>
      el(
        "dl",
        { className: "sheet-info-group", dataset: { element: "infoGroup" } },
        ...group.entries.flatMap((entry) => [
          el("dt", {
            className: "sheet-info-label",
            dataset: { element: "infoLabel" },
            text: entry.label,
          }),
          el("dd", {
            className: "sheet-info-value",
            dataset: {
              element: "infoValue",
              fontSizePt: String(entry.fontSizePt),
              wrapped: entry.wraps ? "true" : "false",
            },
            style: { "--sheet-info-value-font-size": `${entry.fontSizePt}pt` },
            text: entry.value,
          }),
        ]),
      ),
    ),
  );
}

/**
 * Measures the remaining value-column width (`minmax(0, 1fr)`) in mm for the active labels.
 *
 * @param {HTMLElement} probe
 * @param {readonly InformationBlockGroup[]} groups
 * @returns {number}
 */
function measureValueColumnWidthMm(probe, groups) {
  const { widthMm } = FORM_B_GEOMETRY.informationBlock;
  const labels = [...new Set(groups.flatMap((g) => g.entries.map((e) => e.label)))];
  /** @type {HTMLElement | null} */
  let sampleValueCell = null;

  const grid = el(
    "div",
    { className: "sheet-info-grid" },
    el(
      "dl",
      { className: "sheet-info-group" },
      ...labels.flatMap((label) => {
        const dd = el("dd", { className: "sheet-info-value" });
        sampleValueCell ??= dd;
        return [el("dt", { className: "sheet-info-label", text: label }), dd];
      }),
    ),
  );

  return withProbe(probe, [grid], () => {
    const gridWidthPx = grid.getBoundingClientRect().width;
    if (gridWidthPx <= 0) return Math.max(0, widthMm - INFO_BLOCK_COLUMN_GAP_MM);
    const valueWidthPx = sampleValueCell?.getBoundingClientRect().width ?? 0;
    return Math.max(0, (valueWidthPx / gridWidthPx) * widthMm);
  });
}

/**
 * Computes DOM-009 layout: date-only vs. grouped subgrid, shared `neue Fluchtlinie`
 * value width, per-value `10 pt -> 8 pt` shrink before wrapping, and exact height in mm.
 *
 * @param {HTMLElement | null} measureProbe
 * @param {InformationBlock} informationBlock
 * @returns {InformationBlockLayout}
 */
export function measureInformationBlockLayout(measureProbe, informationBlock) {
  const { widthMm, maxHeightMm } = FORM_B_GEOMETRY.informationBlock;
  const { valueFontSizePt, valueMinFontSizePt } = TYPOGRAPHY_RULES.informationBlock;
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
    let heightMm = 0;
    if (measureProbe) {
      const dateEl = buildDateOnlyElement(dateOnlyValue);
      const box = el("div", { style: { width: `${widthMm}mm` } }, dateEl);
      heightMm = withProbe(measureProbe, [box], () => {
        const boxWidth = box.getBoundingClientRect().width;
        return boxWidth > 0 ? (dateEl.getBoundingClientRect().height / boxWidth) * widthMm : 0;
      });
    }
    return {
      layoutMode: "date-only",
      dateOnlyValue,
      groups: [],
      valueColumnWidthMm: widthMm,
      heightMm,
      fits: heightMm <= maxHeightMm,
    };
  }

  const formattedGroups = projectedGroups.map((group) => ({
    entries: group.entries.map((entry) => ({
      label: formatInformationBlockLabel(entry.label),
      value: entry.value,
    })),
  }));

  if (!measureProbe) {
    return {
      layoutMode: "block",
      dateOnlyValue: null,
      groups: formattedGroups.map((group) => ({
        entries: group.entries.map((entry) => ({
          ...entry,
          fontSizePt: valueFontSizePt,
          wraps: false,
        })),
      })),
      valueColumnWidthMm: Math.max(0, widthMm - INFO_BLOCK_COLUMN_GAP_MM),
      heightMm: 0,
      fits: true,
    };
  }

  const valueColumnWidthMm = measureValueColumnWidthMm(measureProbe, formattedGroups);
  const fitWidthMm = Math.max(0, valueColumnWidthMm - FIT_WIDTH_EPSILON_MM);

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
  const heightMm = withProbe(measureProbe, [grid], () => {
    const rect = grid.getBoundingClientRect();
    return rect.width > 0 ? (rect.height / rect.width) * widthMm : 0;
  });

  return {
    layoutMode: "block",
    dateOnlyValue: null,
    groups: resolvedGroups,
    valueColumnWidthMm,
    heightMm,
    fits: heightMm <= maxHeightMm,
  };
}

/**
 * Renders DOM-009 (`Informationsblock`) into the sheet zone (REQ-005, REQ-009, DAT-002).
 *
 * @param {HTMLElement} zoneEl
 * @param {HTMLElement | null} measureProbe
 * @param {Letter} letter
 * @returns {InformationBlockLayout}
 */
export function renderInformationBlock(zoneEl, measureProbe, letter) {
  const layout = measureInformationBlockLayout(measureProbe, letter.informationBlock);
  zoneEl.dataset["layout"] = layout.layoutMode;

  if (layout.layoutMode === "empty") {
    zoneEl.dataset["heightMm"] = "0";
    zoneEl.replaceChildren();
    return layout;
  }

  zoneEl.dataset["heightMm"] = layout.heightMm.toFixed(2);
  zoneEl.replaceChildren(
    layout.layoutMode === "date-only" && layout.dateOnlyValue !== null
      ? buildDateOnlyElement(layout.dateOnlyValue)
      : buildInformationBlockGrid(layout.groups),
  );
  return layout;
}
