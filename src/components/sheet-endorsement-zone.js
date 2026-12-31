// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  projectEndorsements,
  projectReturnAddress,
} from "../letter/normalize.js";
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

  const maxLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;
  const showReturnAddress =
    rawReturnAddress !== "" && endorsementVisualLines < maxLines;

  /** @type {HTMLElement[]} */
  const children = [];

  if (showReturnAddress) {
    const fit = measureReturnAddressFit(measureProbe, rawReturnAddress);
    const returnEl = document.createElement("p");
    returnEl.className = "sheet-return-address";
    returnEl.dataset["element"] = "returnAddress";
    returnEl.dataset["fontSizePt"] = String(fit.fontSizePt);
    returnEl.dataset["overflow"] = fit.fits ? "none" : "clipped";
    returnEl.style.setProperty(
      "--sheet-return-address-font-size",
      `${fit.fontSizePt}pt`,
    );
    returnEl.textContent = rawReturnAddress;
    children.push(returnEl);
  }

  if (endorsementLines.length > 0) {
    const listEl = document.createElement("div");
    listEl.className = "sheet-endorsements";
    listEl.dataset["element"] = "endorsements";
    for (const line of endorsementLines) {
      const lineEl = document.createElement("p");
      lineEl.className = "sheet-endorsement-line";
      lineEl.textContent = line;
      listEl.append(lineEl);
    }
    children.push(listEl);
  }

  zoneEl.replaceChildren(...children);
}
