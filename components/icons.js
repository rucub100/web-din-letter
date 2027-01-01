// @ts-check

import { svgEl } from "./dom.js";

/** @typedef {'chevron-left' | 'chevron-right' | 'printer' | 'external-link' | 'desktop-warning'} IconName */

/** @type {Readonly<Record<IconName, readonly [string, string, string]>>} */
const ICONS = Object.freeze({
  "chevron-left": ["0 0 16 16", "1.75", '<path d="M10 3.5 5.5 8 10 12.5"/>'],
  "chevron-right": ["0 0 16 16", "1.75", '<path d="M6 3.5 10.5 8 6 12.5"/>'],
  printer: [
    "0 0 20 20",
    "1.6",
    '<path d="M5.5 7V3.5h9V7"/><path d="M5.5 14H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5h12A1.5 1.5 0 0 1 17.5 9v3.5A1.5 1.5 0 0 1 16 14h-1.5"/><rect x="5.5" y="11.5" width="9" height="5" rx="0.75"/>',
  ],
  "external-link": [
    "0 0 16 16",
    "1.5",
    '<path d="M9.5 2.5h4v4M13.5 2.5 7 9"/><path d="M12 9.25V12a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 2 12V5a1.5 1.5 0 0 1 1.5-1.5h2.75"/>',
  ],
  "desktop-warning": [
    "0 0 120 96",
    "2.25",
    '<rect x="12" y="10" width="96" height="62" rx="10"/><line x1="60" y1="72" x2="60" y2="86"/><line x1="40" y1="86" x2="80" y2="86"/><path d="M60 28.5 71.2 48.2a1.6 1.6 0 0 1-1.4 2.3H50.2a1.6 1.6 0 0 1-1.4-2.3L60 28.5Z"/><line x1="60" y1="36.5" x2="60" y2="42.5"/><circle cx="60" cy="46.5" r="0.9" fill="currentColor"/>',
  ],
});

/**
 * @param {string | null | undefined} value
 * @returns {value is IconName}
 */
export function isIconName(value) {
  return typeof value === "string" && Object.hasOwn(ICONS, value);
}

/**
 * Creates a decorative self-hosted inline SVG icon (zero network egress).
 *
 * @param {IconName} name
 * @param {string} [className]
 * @returns {SVGSVGElement}
 */
export function createIcon(name, className = "ui-icon") {
  const [viewBox, strokeWidth, markup] = ICONS[name];
  const svg = svgEl("svg", {
    viewBox,
    fill: "none",
    stroke: "currentColor",
    "stroke-width": strokeWidth,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
    focusable: "false",
    class: className,
  });
  svg.innerHTML = markup;
  return svg;
}
