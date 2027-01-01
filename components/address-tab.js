// @ts-check

import { el } from "./dom.js";

/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./letter-element.js').LetterElement} LetterElement */

/**
 * Thin Light-DOM coordinator composing the `Anschrift` tab sections
 * (`<sender-section>`, `<return-address-field>`, `<endorsements-field>`,
 * and `<recipient-address-fields>`).
 */
export class AddressTab extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {LetterElement[]} */
  #sections = [];

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    this.#store = value;
    this.#propagate();
  }

  /** @returns {LetterSheet | null} */
  get sheet() {
    return this.#sheet;
  }

  /** @param {LetterSheet | null} value */
  set sheet(value) {
    this.#sheet = value;
    this.#propagate();
  }

  connectedCallback() {
    if (!this.#initialized) {
      const sender = /** @type {LetterElement} */ (document.createElement("sender-section"));
      const returnAddress = /** @type {LetterElement} */ (
        document.createElement("return-address-field")
      );
      const endorsements = /** @type {LetterElement} */ (
        document.createElement("endorsements-field")
      );
      const recipient = /** @type {LetterElement} */ (
        document.createElement("recipient-address-fields")
      );
      this.#sections = [sender, returnAddress, endorsements, recipient];

      this.replaceChildren(
        el(
          "div",
          { className: "form-stack" },
          sender,
          el(
            "fieldset",
            { className: "form-section" },
            el("legend", { className: "form-section__title", text: "Anschriftfeld" }),
            returnAddress,
            endorsements,
            recipient,
          ),
        ),
      );
      this.#initialized = true;
    }
    this.#propagate();
  }

  #propagate() {
    for (const section of this.#sections) {
      section.store = this.#store;
      if (section.tagName !== "SENDER-SECTION") {
        section.sheet = this.#sheet;
      }
    }
  }
}
