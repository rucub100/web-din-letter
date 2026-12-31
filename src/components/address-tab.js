// @ts-check

import {
  EndorsementsField,
  registerEndorsementsField,
} from "./endorsements-field.js";
import {
  registerReturnAddressField,
  ReturnAddressField,
} from "./return-address-field.js";
import { registerSenderSection, SenderSection } from "./sender-section.js";

/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */

/**
 * Thin Light-DOM coordinator composing the `Anschrift` tab sections
 * (`<sender-section>`, `<return-address-field>`, and `<endorsements-field>`).
 */
export class AddressTab extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {SenderSection | null} */
  #senderSection = null;

  /** @type {ReturnAddressField | null} */
  #returnAddressField = null;

  /** @type {EndorsementsField | null} */
  #endorsementsField = null;

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    this.#store = value;
    this.#propagateDependencies();
  }

  /** @returns {LetterSheet | null} */
  get sheet() {
    return this.#sheet;
  }

  /** @param {LetterSheet | null} value */
  set sheet(value) {
    this.#sheet = value;
    this.#propagateDependencies();
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#buildDom();
      this.#initialized = true;
    }
    this.#propagateDependencies();
  }

  #buildDom() {
    const stack = document.createElement("div");
    stack.className = "form-stack";

    const senderSection = /** @type {SenderSection} */ (
      document.createElement("sender-section")
    );

    const addressFieldset = document.createElement("fieldset");
    addressFieldset.className = "form-section";

    const legend = document.createElement("legend");
    legend.className = "form-section__title";
    legend.textContent = "Anschriftfeld";

    const returnAddressField = /** @type {ReturnAddressField} */ (
      document.createElement("return-address-field")
    );
    const endorsementsField = /** @type {EndorsementsField} */ (
      document.createElement("endorsements-field")
    );

    addressFieldset.append(legend, returnAddressField, endorsementsField);
    stack.append(senderSection, addressFieldset);

    this.#senderSection = senderSection;
    this.#returnAddressField = returnAddressField;
    this.#endorsementsField = endorsementsField;
    this.replaceChildren(stack);
  }

  #propagateDependencies() {
    if (this.#senderSection) {
      this.#senderSection.store = this.#store;
    }
    if (this.#returnAddressField) {
      this.#returnAddressField.store = this.#store;
      this.#returnAddressField.sheet = this.#sheet;
    }
    if (this.#endorsementsField) {
      this.#endorsementsField.store = this.#store;
      this.#endorsementsField.sheet = this.#sheet;
    }
  }
}

export function registerAddressTab() {
  registerSenderSection();
  registerReturnAddressField();
  registerEndorsementsField();
  if (!customElements.get("address-tab")) {
    customElements.define("address-tab", AddressTab);
  }
}
