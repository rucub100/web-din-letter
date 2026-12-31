// @ts-check

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * @typedef {'chevron-left' | 'chevron-right' | 'printer' | 'external-link' | 'desktop-warning'} IconName
 */

/**
 * @typedef {Object} IconShape
 * @property {'path' | 'rect' | 'line' | 'circle'} tag
 * @property {Record<string, string>} attrs
 */

/**
 * @typedef {Object} IconDefinition
 * @property {string} viewBox
 * @property {string} strokeWidth
 * @property {readonly IconShape[]} shapes
 */

/** @type {Readonly<Record<IconName, IconDefinition>>} */
const ICONS = Object.freeze({
  "chevron-left": {
    viewBox: "0 0 16 16",
    strokeWidth: "1.75",
    shapes: [{ tag: "path", attrs: { d: "M10 3.5 5.5 8 10 12.5" } }],
  },
  "chevron-right": {
    viewBox: "0 0 16 16",
    strokeWidth: "1.75",
    shapes: [{ tag: "path", attrs: { d: "M6 3.5 10.5 8 6 12.5" } }],
  },
  printer: {
    viewBox: "0 0 20 20",
    strokeWidth: "1.6",
    shapes: [
      { tag: "path", attrs: { d: "M5.5 7V3.5h9V7" } },
      {
        tag: "path",
        attrs: {
          d: "M5.5 14H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5h12A1.5 1.5 0 0 1 17.5 9v3.5A1.5 1.5 0 0 1 16 14h-1.5",
        },
      },
      {
        tag: "rect",
        attrs: { x: "5.5", y: "11.5", width: "9", height: "5", rx: "0.75" },
      },
    ],
  },
  "external-link": {
    viewBox: "0 0 16 16",
    strokeWidth: "1.5",
    shapes: [
      {
        tag: "path",
        attrs: { d: "M9.5 2.5h4v4M13.5 2.5 7 9" },
      },
      {
        tag: "path",
        attrs: {
          d: "M12 9.25V12a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 2 12V5a1.5 1.5 0 0 1 1.5-1.5h2.75",
        },
      },
    ],
  },
  "desktop-warning": {
    viewBox: "0 0 120 96",
    strokeWidth: "2.25",
    shapes: [
      {
        tag: "rect",
        attrs: { x: "12", y: "10", width: "96", height: "62", rx: "10" },
      },
      { tag: "line", attrs: { x1: "60", y1: "72", x2: "60", y2: "86" } },
      { tag: "line", attrs: { x1: "40", y1: "86", x2: "80", y2: "86" } },
      {
        tag: "path",
        attrs: {
          d: "M60 28.5 71.2 48.2a1.6 1.6 0 0 1-1.4 2.3H50.2a1.6 1.6 0 0 1-1.4-2.3L60 28.5Z",
        },
      },
      { tag: "line", attrs: { x1: "60", y1: "36.5", x2: "60", y2: "42.5" } },
      {
        tag: "circle",
        attrs: { cx: "60", cy: "46.5", r: "0.9", fill: "currentColor" },
      },
    ],
  },
});

/**
 * Checks whether a string is a supported inline UI icon identifier.
 *
 * @param {string | null | undefined} value
 * @returns {value is IconName}
 */
export function isIconName(value) {
  return typeof value === "string" && Object.hasOwn(ICONS, value);
}

/**
 * Creates a decorative inline SVG icon (strictly self-hosted, zero network egress).
 *
 * @param {IconName} name
 * @param {string} [className]
 * @returns {SVGSVGElement}
 */
export function createIcon(name, className = "ui-icon") {
  const definition = ICONS[name];
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", definition.viewBox);
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", definition.strokeWidth);
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", className);

  for (const shape of definition.shapes) {
    const el = document.createElementNS(SVG_NS, shape.tag);
    for (const [attr, val] of Object.entries(shape.attrs)) {
      el.setAttribute(attr, val);
    }
    svg.append(el);
  }

  return svg;
}
