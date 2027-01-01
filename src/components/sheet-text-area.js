// @ts-check

import { projectTextArea } from "../letter/normalize.js";
import { el } from "./dom.js";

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
    elements.push(
      el("p", {
        className: projected.subjectBold
          ? "sheet-subject sheet-subject--bold"
          : "sheet-subject",
        dataset: { element: "subject" },
        text: projected.subject,
      }),
    );
  }

  if (projected.salutation !== "") {
    elements.push(
      el("p", {
        className: "sheet-salutation",
        dataset: { element: "salutation" },
        text: projected.salutation,
      }),
    );
  }

  if (projected.bodyParagraphs.length > 0) {
    elements.push(
      el(
        "div",
        { className: "sheet-letter-body", dataset: { element: "letterBody" } },
        ...projected.bodyParagraphs.map((paragraph) =>
          el("p", {
            className: "sheet-body-paragraph",
            dataset: { element: "bodyParagraph" },
            text: paragraph,
          }),
        ),
      ),
    );
  }

  if (projected.complimentaryClose !== "") {
    elements.push(
      el("p", {
        className: projected.signatureBlock.reserveSignatureSpace
          ? "sheet-complimentary-close sheet-complimentary-close--with-signature-space"
          : "sheet-complimentary-close",
        dataset: { element: "complimentaryClose" },
        text: projected.complimentaryClose,
      }),
    );
  }

  const { handwrittenSignature, reserveSignatureSpace, signerName } =
    projected.signatureBlock;
  if (reserveSignatureSpace || signerName !== "") {
    const className = reserveSignatureSpace
      ? "sheet-signature-block sheet-signature-block--after-close"
      : handwrittenSignature
        ? "sheet-signature-block sheet-signature-block--handwritten"
        : "sheet-signature-block";
    elements.push(
      el(
        "div",
        { className, dataset: { element: "signatureBlock" } },
        reserveSignatureSpace &&
          el("div", {
            className: "sheet-signature-space",
            dataset: { element: "signatureSpace" },
            attrs: { "aria-hidden": "true" },
          }),
        signerName !== "" &&
          el("p", {
            className: "sheet-signer-name",
            dataset: { element: "signerName" },
            text: signerName,
          }),
      ),
    );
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
