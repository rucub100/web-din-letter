// @ts-check

import {
  normalizeLineEndings,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import { el } from "./dom.js";
import {
  createSegmentedControl,
  createTextareaField,
  createTextField,
  syncControlValue,
  syncRadios,
} from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').SubjectTopBlankLines} SubjectTopBlankLines */
/** @typedef {'2' | '3'} SubjectSpacingValue */
/** @typedef {'subject' | 'salutation' | 'complimentaryClose'} TextAreaSingleLineKey */

/** @type {readonly { value: SubjectSpacingValue, label: string, ariaLabel: string }[]} */
const SUBJECT_SPACING_OPTIONS = Object.freeze([
  { value: "2", label: "Standard (2)", ariaLabel: "Standard (2 Leerzeilen)" },
  { value: "3", label: "Vertraulich (3)", ariaLabel: "Vertraulich (3 Leerzeilen)" },
]);

/**
 * Light-DOM authoring form component for the `Text` tab (`DOM-023` M1 core):
 * `Betreff` (`DOM-010`) + sensitive-subject spacing, `Anrede` (`DOM-011`),
 * `Brieftext` (`DOM-012`), `Grußformel` (`DOM-013`), and signer name (`DOM-014`)
 * (REQ-005, REQ-010, REQ-013, NFR-003, DES-002).
 */
export class TextTab extends LetterElement {
  /** @type {Map<TextAreaSingleLineKey, HTMLInputElement>} */
  #singleLineInputs = new Map();

  /** @type {Map<SubjectSpacingValue, HTMLInputElement>} */
  #spacingRadios = new Map();

  /** @type {HTMLTextAreaElement | null} */
  #bodyTextarea = null;

  /** @type {HTMLInputElement | null} */
  #signerNameInput = null;

  /** @override */
  buildDom() {
    const singleLine = (
      /** @type {TextAreaSingleLineKey} */ key,
      /** @type {string} */ id,
      /** @type {string} */ label,
      /** @type {string} */ placeholder,
    ) => {
      const { wrapper, input } = createTextField({
        id,
        label,
        placeholder,
        onInput: (control) => this.#handleSingleLineField(key, control),
      });
      this.#singleLineInputs.set(key, input);
      return wrapper;
    };

    const subjectField = singleLine(
      "subject",
      "text-subject",
      "Betreff",
      "z. B. Kündigung meines Vertrags",
    );
    const spacingControl = createSegmentedControl({
      name: "text-subject-spacing",
      idPrefix: "text-subject-spacing",
      labelledBy: "text-subject-spacing-label",
      options: SUBJECT_SPACING_OPTIONS,
      compact: true,
      onChange: (value) => this.#handleSubjectSpacingChange(value),
    });
    this.#spacingRadios = spacingControl.radios;

    subjectField.append(
      el(
        "div",
        { className: "form-subrow" },
        el("span", {
          id: "text-subject-spacing-label",
          className: "form-subrow__label",
          text: "Abstand oben",
        }),
        spacingControl.group,
      ),
    );

    const bodyField = createTextareaField({
      id: "text-body",
      label: "Brieftext",
      rows: 8,
      placeholder: "Ihr Brieftext …",
      onInput: (textarea) => this.#handleLetterBodyInput(textarea),
    });
    this.#bodyTextarea = bodyField.textarea;

    const signerField = createTextField({
      id: "text-signer-name",
      label: "Angaben zum Unterzeichnenden",
      placeholder: "z. B. Max Mustermann",
      onInput: (input) => this.#handleSignerNameInput(input),
    });
    this.#signerNameInput = signerField.input;

    this.replaceChildren(
      el(
        "div",
        { className: "form-stack" },
        el(
          "div",
          { className: "form-tab-header" },
          el("h2", { className: "form-tab-header__title", text: "Textfeld" }),
        ),
        el(
          "div",
          { className: "form-section" },
          subjectField,
          singleLine(
            "salutation",
            "text-salutation",
            "Anrede",
            "z. B. Sehr geehrte Damen und Herren,",
          ),
          bodyField.wrapper,
        ),
        el(
          "div",
          { className: "form-section" },
          singleLine(
            "complimentaryClose",
            "text-complimentary-close",
            "Grußformel",
            "z. B. Mit freundlichen Grüßen",
          ),
          signerField.wrapper,
        ),
      ),
    );
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    const { textArea } = letter;
    for (const [key, input] of this.#singleLineInputs) {
      syncControlValue(input, textArea[key]);
    }
    syncRadios(this.#spacingRadios, textArea.subjectTopBlankLines === 3 ? "3" : "2");
    syncControlValue(this.#bodyTextarea, textArea.letterBody);
    syncControlValue(this.#signerNameInput, textArea.signatureBlock.signers[0]?.name ?? "");
  }

  /**
   * @param {TextAreaSingleLineKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleSingleLineField(fieldKey, input) {
    const sanitized = sanitizeSingleLine(input.value);
    syncControlValue(input, sanitized);
    this.#updateTextArea((textArea) =>
      textArea[fieldKey] === sanitized ? null : { ...textArea, [fieldKey]: sanitized },
    );
  }

  /** @param {SubjectSpacingValue} value */
  #handleSubjectSpacingChange(value) {
    /** @type {SubjectTopBlankLines} */
    const nextBlankLines = value === "3" ? 3 : 2;
    this.#updateTextArea((textArea) =>
      textArea.subjectTopBlankLines === nextBlankLines
        ? null
        : { ...textArea, subjectTopBlankLines: nextBlankLines },
    );
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleLetterBodyInput(textarea) {
    const normalized = normalizeLineEndings(textarea.value);
    syncControlValue(textarea, normalized);
    this.#updateTextArea((textArea) =>
      textArea.letterBody === normalized ? null : { ...textArea, letterBody: normalized },
    );
  }

  /** @param {HTMLInputElement} input */
  #handleSignerNameInput(input) {
    const sanitized = sanitizeSingleLine(input.value);
    syncControlValue(input, sanitized);
    this.#updateTextArea((textArea) => {
      const signers = textArea.signatureBlock.signers;
      const first = signers[0] ?? { prefix: "", name: "", role: "" };
      if (first.name === sanitized) return null;
      return {
        ...textArea,
        signatureBlock: {
          ...textArea.signatureBlock,
          signers: [{ ...first, name: sanitized }, ...signers.slice(1)],
        },
      };
    });
  }

  /** @param {(textArea: Letter['textArea']) => Letter['textArea'] | null} updater */
  #updateTextArea(updater) {
    this.store?.updateLetter((current) => {
      const next = updater(current.textArea);
      return next ? { ...current, textArea: next } : current;
    });
  }
}
