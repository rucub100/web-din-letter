// @ts-check

import { sanitizeSingleLine } from "../letter/normalize.js";
import { el } from "./dom.js";
import { createTextField, syncControlValue } from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {'name' | 'streetOrPoBox' | 'postalCode' | 'city'} SenderFieldKey */

/**
 * Atomic Light-DOM form section for `Absenderangaben` (`letter.sender`).
 */
export class SenderSection extends LetterElement {
  /** @type {Map<SenderFieldKey, HTMLInputElement>} */
  #inputs = new Map();

  /** @override */
  buildDom() {
    const field = (
      /** @type {SenderFieldKey} */ key,
      /** @type {string} */ id,
      /** @type {string} */ label,
      /** @type {string} */ placeholder,
    ) => {
      const { wrapper, input } = createTextField({
        id,
        label,
        placeholder,
        onInput: (control) => this.#handleInput(key, control),
      });
      this.#inputs.set(key, input);
      return wrapper;
    };

    this.replaceChildren(
      el(
        "fieldset",
        { className: "form-section" },
        el("legend", { className: "form-section__title", text: "Absenderangaben" }),
        field("name", "sender-name", "Name / Bezeichnung", "z. B. Erika Mustermann"),
        field(
          "streetOrPoBox",
          "sender-street",
          "Straße und Hausnummer / Postfach",
          "z. B. Musterstraße 12",
        ),
        el(
          "div",
          { className: "form-row form-row--postal-city" },
          field("postalCode", "sender-postal-code", "Postleitzahl", "z. B. 10115"),
          field("city", "sender-city", "Ort", "z. B. Berlin"),
        ),
      ),
    );
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    for (const [key, input] of this.#inputs) {
      syncControlValue(input, letter.sender[key]);
    }
  }

  /**
   * @param {SenderFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleInput(fieldKey, input) {
    if (!this.store) return;
    const sanitized = sanitizeSingleLine(input.value);
    syncControlValue(input, sanitized);
    this.store.updateLetter((current) =>
      current.sender[fieldKey] === sanitized
        ? current
        : { ...current, sender: { ...current.sender, [fieldKey]: sanitized } },
    );
  }
}
