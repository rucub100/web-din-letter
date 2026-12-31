// @ts-check

import { getRecipientAddressFontSizePt } from "../letter/geometry.js";
import { projectRecipientAddressLines } from "../letter/normalize.js";

/** @typedef {import('../letter/model.js').Letter} Letter */

/**
 * Renders DOM-008 (Anschriftzone) left-aligned and top-aligned in strict DIN 5008
 * line order with zero blank lines (REQ-008, DAT-001, DAT-002).
 *
 * @param {HTMLElement} zoneEl
 * @param {Letter} letter
 */
export function renderRecipientAddressZone(zoneEl, letter) {
  const fontSizePt = getRecipientAddressFontSizePt(
    letter.typography.baseFontSizePt,
  );
  zoneEl.dataset["fontSizePt"] = String(fontSizePt);

  const lines = projectRecipientAddressLines(
    letter.addressField.recipientAddressZone,
  );
  if (lines.length === 0) {
    zoneEl.replaceChildren();
    return;
  }

  const listEl = document.createElement("div");
  listEl.className = "sheet-recipient-lines";
  listEl.dataset["element"] = "recipientLines";

  for (const line of lines) {
    const lineEl = document.createElement("p");
    lineEl.className = "sheet-recipient-line";
    lineEl.textContent = line;
    listEl.append(lineEl);
  }

  zoneEl.replaceChildren(listEl);
}
