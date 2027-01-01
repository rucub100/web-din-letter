// @ts-check

import { getRecipientAddressFontSizePt } from "../letter/geometry.js";
import { projectRecipientAddressLines } from "../letter/normalize.js";
import { el } from "./dom.js";

/** @typedef {import('../letter/model.js').Letter} Letter */

/**
 * Renders DOM-008 (Anschriftzone) left- and top-aligned in strict DIN 5008
 * line order with zero blank lines (REQ-008, DAT-001, DAT-002).
 *
 * @param {HTMLElement} zoneEl
 * @param {Letter} letter
 */
export function renderRecipientAddressZone(zoneEl, letter) {
  zoneEl.dataset["fontSizePt"] = String(
    getRecipientAddressFontSizePt(letter.typography.baseFontSizePt),
  );

  const lines = projectRecipientAddressLines(
    letter.addressField.recipientAddressZone,
  );
  if (lines.length === 0) {
    zoneEl.replaceChildren();
    return;
  }

  zoneEl.replaceChildren(
    el(
      "div",
      { className: "sheet-recipient-lines", dataset: { element: "recipientLines" } },
      ...lines.map((line) =>
        el("p", { className: "sheet-recipient-line", text: line }),
      ),
    ),
  );
}
