// @ts-check

import { projectTextArea } from "../letter/normalize.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/normalize.js').TextAreaProjection} TextAreaProjection */

/**
 * Builds the canonical DIN 5008 DOM-023 (`Textfeld`) child elements in strict
 * vertical order with CSS-collapsible spacing and explicit reserved handwritten
 * signature space (REQ-001, REQ-003, REQ-010, DAT-001, DAT-002).
 *
 * @param {TextAreaProjection} projected
 * @returns {HTMLElement[]}
 */
export function buildTextAreaElements(projected) {
  /** @type {HTMLElement[]} */
  const elements = [];

  if (projected.subject !== "") {
    const subjectEl = document.createElement("p");
    subjectEl.className = projected.subjectBold
      ? "sheet-subject sheet-subject--bold"
      : "sheet-subject";
    subjectEl.dataset["element"] = "subject";
    subjectEl.textContent = projected.subject;
    elements.push(subjectEl);
  }

  if (projected.salutation !== "") {
    const salutationEl = document.createElement("p");
    salutationEl.className = "sheet-salutation";
    salutationEl.dataset["element"] = "salutation";
    salutationEl.textContent = projected.salutation;
    elements.push(salutationEl);
  }

  if (projected.bodyParagraphs.length > 0) {
    const bodyEl = document.createElement("div");
    bodyEl.className = "sheet-letter-body";
    bodyEl.dataset["element"] = "letterBody";

    for (const paragraph of projected.bodyParagraphs) {
      const paragraphEl = document.createElement("p");
      paragraphEl.className = "sheet-body-paragraph";
      paragraphEl.dataset["element"] = "bodyParagraph";
      paragraphEl.textContent = paragraph;
      bodyEl.append(paragraphEl);
    }

    elements.push(bodyEl);
  }

  if (projected.complimentaryClose !== "") {
    const closeEl = document.createElement("p");
    closeEl.className = projected.signatureBlock.reserveSignatureSpace
      ? "sheet-complimentary-close sheet-complimentary-close--with-signature-space"
      : "sheet-complimentary-close";
    closeEl.dataset["element"] = "complimentaryClose";
    closeEl.textContent = projected.complimentaryClose;
    elements.push(closeEl);
  }

  const { handwrittenSignature, reserveSignatureSpace, signerName } =
    projected.signatureBlock;
  if (reserveSignatureSpace || signerName !== "") {
    const signatureBlockEl = document.createElement("div");
    signatureBlockEl.className = reserveSignatureSpace
      ? "sheet-signature-block sheet-signature-block--after-close"
      : handwrittenSignature
        ? "sheet-signature-block sheet-signature-block--handwritten"
        : "sheet-signature-block";
    signatureBlockEl.dataset["element"] = "signatureBlock";

    if (reserveSignatureSpace) {
      const spaceEl = document.createElement("div");
      spaceEl.className = "sheet-signature-space";
      spaceEl.dataset["element"] = "signatureSpace";
      spaceEl.setAttribute("aria-hidden", "true");
      signatureBlockEl.append(spaceEl);
    }

    if (signerName !== "") {
      const signerEl = document.createElement("p");
      signerEl.className = "sheet-signer-name";
      signerEl.dataset["element"] = "signerName";
      signerEl.textContent = signerName;
      signatureBlockEl.append(signerEl);
    }

    elements.push(signatureBlockEl);
  }

  return elements;
}

/**
 * Renders DOM-023 (`Textfeld`) into the sheet's text area zone.
 *
 * @param {HTMLElement} zoneEl
 * @param {Letter} letter
 * @returns {TextAreaProjection}
 */
export function renderTextArea(zoneEl, letter) {
  const projected = projectTextArea(letter.textArea);
  zoneEl.style.setProperty(
    "--sheet-signature-space-lines",
    String(projected.signatureBlock.signatureSpaceLines),
  );
  zoneEl.replaceChildren(...buildTextAreaElements(projected));
  return projected;
}
