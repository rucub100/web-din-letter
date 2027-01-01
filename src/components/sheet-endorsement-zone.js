// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  projectEndorsements,
  projectReturnAddress,
} from "../letter/normalize.js";
import { el } from "./dom.js";
import {
  countEndorsementVisualLines,
  measureReturnAddressFit,
} from "./sheet-measure.js";

/** @typedef {import('../letter/model.js').Letter} Letter */

/**
 * Renders DOM-006 (Zusatz- und Vermerkzone) and DOM-007 (Rücksendeangabe)
 * into the sheet's endorsement zone element (REQ-007, DAT-002).
 *
 * @param {HTMLElement} zoneEl
 * @param {HTMLElement | null} measureProbe
 * @param {Letter} letter
 */
export function renderEndorsementZone(zoneEl, measureProbe, letter) {
  const { endorsementZone } = letter.addressField;
  const endorsementLines = projectEndorsements(endorsementZone.endorsements);
  const endorsementVisualLines = countEndorsementVisualLines(
    measureProbe,
    endorsementLines,
  );
  const rawReturnAddress = projectReturnAddress(
    letter.sender,
    endorsementZone.returnAddress,
  );

  /** @type {HTMLElement[]} */
  const children = [];

  if (
    rawReturnAddress !== "" &&
    endorsementVisualLines < TYPOGRAPHY_RULES.endorsementZone.maxLines
  ) {
    const fit = measureReturnAddressFit(measureProbe, rawReturnAddress);
    children.push(
      el("p", {
        className: "sheet-return-address",
        dataset: {
          element: "returnAddress",
          fontSizePt: String(fit.fontSizePt),
          overflow: fit.fits ? "none" : "clipped",
        },
        style: { "--sheet-return-address-font-size": `${fit.fontSizePt}pt` },
        text: rawReturnAddress,
      }),
    );
  }

  if (endorsementLines.length > 0) {
    children.push(
      el(
        "div",
        { className: "sheet-endorsements", dataset: { element: "endorsements" } },
        ...endorsementLines.map((line) =>
          el("p", { className: "sheet-endorsement-line", text: line }),
        ),
      ),
    );
  }

  zoneEl.replaceChildren(...children);
}
