// @ts-check

import { sanitizeSingleLine } from "../letter/normalize.js";
import { createTextField } from "./form-controls.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {'name' | 'streetOrPoBox' | 'postalCode' | 'city'} SenderFieldKey */

/**
 * Atomic Light-DOM form section for `Absenderangaben` (`letter.sender`).
 */
export class SenderSection extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {Map<SenderFieldKey, HTMLInputElement>} */
  #inputs = new Map();

  /** @param {Event} event */
  #onStoreChange = (event) => {
    const customEvent = /** @type {CustomEvent<{ letter: Letter }>} */ (event);
    this.#syncFromLetter(customEvent.detail.letter);
  };

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    if (this.#store === value) {
      return;
    }
    this.#detachStore();
    this.#store = value;
    if (this.isConnected) {
      this.#attachStore();
    }
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#buildDom();
      this.#initialized = true;
    }
    this.#attachStore();
  }

  disconnectedCallback() {
    this.#detachStore();
  }

  #buildDom() {
    const section = document.createElement("fieldset");
    section.className = "form-section";

    const legend = document.createElement("legend");
    legend.className = "form-section__title";
    legend.textContent = "Absenderangaben";

    const nameField = this.#buildField(
      "name",
      "sender-name",
      "Name / Bezeichnung",
      "z. B. Erika Mustermann",
    );
    const streetField = this.#buildField(
      "streetOrPoBox",
      "sender-street",
      "Straße und Hausnummer / Postfach",
      "z. B. Musterstraße 12",
    );

    const postalCityRow = document.createElement("div");
    postalCityRow.className = "form-row form-row--postal-city";
    postalCityRow.append(
      this.#buildField(
        "postalCode",
        "sender-postal-code",
        "Postleitzahl",
        "z. B. 10115",
      ),
      this.#buildField("city", "sender-city", "Ort", "z. B. Berlin"),
    );

    section.append(legend, nameField, streetField, postalCityRow);
    this.replaceChildren(section);
  }

  /**
   * @param {SenderFieldKey} fieldKey
   * @param {string} id
   * @param {string} label
   * @param {string} placeholder
   * @returns {HTMLDivElement}
   */
  #buildField(fieldKey, id, label, placeholder) {
    const { wrapper, input } = createTextField({
      id,
      label,
      placeholder,
      onInput: (el) => this.#handleInput(fieldKey, el),
    });
    this.#inputs.set(fieldKey, input);
    return wrapper;
  }

  #attachStore() {
    if (!this.#store) {
      return;
    }
    this.#store.addEventListener("change", this.#onStoreChange);
    this.#syncFromLetter(this.#store.getLetter());
  }

  #detachStore() {
    this.#store?.removeEventListener("change", this.#onStoreChange);
  }

  /**
   * @param {SenderFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleInput(fieldKey, input) {
    if (!this.#store) {
      return;
    }

    const sanitized = sanitizeSingleLine(input.value);
    if (sanitized !== input.value) {
      input.value = sanitized;
    }

    this.#store.updateLetter((current) => {
      if (current.sender[fieldKey] === sanitized) {
        return current;
      }
      return {
        ...current,
        sender: {
          ...current.sender,
          [fieldKey]: sanitized,
        },
      };
    });
  }

  /** @param {Letter} letter */
  #syncFromLetter(letter) {
    for (const [fieldKey, input] of this.#inputs) {
      const value = letter.sender[fieldKey];
      if (input.value !== value) {
        input.value = value;
      }
    }
  }
}

export function registerSenderSection() {
  if (!customElements.get("sender-section")) {
    customElements.define("sender-section", SenderSection);
  }
}
