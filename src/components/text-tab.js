// @ts-check

import {
  normalizeLineEndings,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  createSegmentedControl,
  createTextareaField,
  createTextField,
} from "./form-controls.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').SubjectTopBlankLines} SubjectTopBlankLines */
/** @typedef {import('../store.js').LetterStore} LetterStore */

/** @typedef {'2' | '3'} SubjectSpacingValue */

/** @type {readonly { value: SubjectSpacingValue, label: string, ariaLabel: string }[]} */
const SUBJECT_SPACING_OPTIONS = Object.freeze([
  {
    value: "2",
    label: "Standard (2)",
    ariaLabel: "Standard (2 Leerzeilen)",
  },
  {
    value: "3",
    label: "Vertraulich (3)",
    ariaLabel: "Vertraulich (3 Leerzeilen)",
  },
]);

/**
 * Light-DOM authoring form component for the `Text` tab (`DOM-023` M1 core):
 * `Betreff` (`DOM-010`) + sensitive-subject spacing (`2` vs. `3` blank lines),
 * `Anrede` (`DOM-011`), `Brieftext` (`DOM-012`), `Grußformel` (`DOM-013`), and
 * printed signer name (`DOM-014`) with plain-text paste normalization
 * (REQ-005, REQ-010, REQ-013, NFR-003, DES-002).
 */
export class TextTab extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {HTMLInputElement | null} */
  #subjectInput = null;

  /** @type {Map<SubjectSpacingValue, HTMLInputElement>} */
  #spacingRadios = new Map();

  /** @type {HTMLInputElement | null} */
  #salutationInput = null;

  /** @type {HTMLTextAreaElement | null} */
  #bodyTextarea = null;

  /** @type {HTMLInputElement | null} */
  #complimentaryCloseInput = null;

  /** @type {HTMLInputElement | null} */
  #signerNameInput = null;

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
    const stack = document.createElement("div");
    stack.className = "form-stack";

    const header = document.createElement("div");
    header.className = "form-tab-header";

    const heading = document.createElement("h2");
    heading.className = "form-tab-header__title";
    heading.textContent = "Textfeld";
    header.append(heading);

    const contentSection = document.createElement("div");
    contentSection.className = "form-section";

    const subjectField = createTextField({
      id: "text-subject",
      label: "Betreff",
      placeholder: "z. B. Kündigung meines Vertrags",
      onInput: (input) => this.#handleSingleLineField("subject", input),
    });

    const spacingRow = document.createElement("div");
    spacingRow.className = "form-subrow";

    const spacingLabel = document.createElement("span");
    spacingLabel.id = "text-subject-spacing-label";
    spacingLabel.className = "form-subrow__label";
    spacingLabel.textContent = "Abstand oben";

    const spacingControl = createSegmentedControl({
      name: "text-subject-spacing",
      idPrefix: "text-subject-spacing",
      labelledBy: spacingLabel.id,
      options: SUBJECT_SPACING_OPTIONS,
      compact: true,
      onChange: (value) => this.#handleSubjectSpacingChange(value),
    });
    spacingRow.append(spacingLabel, spacingControl.group);
    subjectField.wrapper.append(spacingRow);

    const salutationField = createTextField({
      id: "text-salutation",
      label: "Anrede",
      placeholder: "z. B. Sehr geehrte Damen und Herren,",
      onInput: (input) => this.#handleSingleLineField("salutation", input),
    });

    const bodyField = createTextareaField({
      id: "text-body",
      label: "Brieftext",
      rows: 8,
      placeholder: "Ihr Brieftext …",
      onInput: (textarea) => this.#handleLetterBodyInput(textarea),
    });

    contentSection.append(
      subjectField.wrapper,
      salutationField.wrapper,
      bodyField.wrapper,
    );

    const closingSection = document.createElement("div");
    closingSection.className = "form-section";

    const complimentaryCloseField = createTextField({
      id: "text-complimentary-close",
      label: "Grußformel",
      placeholder: "z. B. Mit freundlichen Grüßen",
      onInput: (input) =>
        this.#handleSingleLineField("complimentaryClose", input),
    });

    const signerNameField = createTextField({
      id: "text-signer-name",
      label: "Angaben zum Unterzeichnenden",
      placeholder: "z. B. Max Mustermann",
      onInput: (input) => this.#handleSignerNameInput(input),
    });

    closingSection.append(
      complimentaryCloseField.wrapper,
      signerNameField.wrapper,
    );

    stack.append(header, contentSection, closingSection);

    this.#subjectInput = subjectField.input;
    this.#spacingRadios = spacingControl.radios;
    this.#salutationInput = salutationField.input;
    this.#bodyTextarea = bodyField.textarea;
    this.#complimentaryCloseInput = complimentaryCloseField.input;
    this.#signerNameInput = signerNameField.input;

    this.replaceChildren(stack);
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
   * @param {'subject' | 'salutation' | 'complimentaryClose'} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleSingleLineField(fieldKey, input) {
    if (!this.#store) {
      return;
    }
    const sanitized = sanitizeSingleLine(input.value);
    if (input.value !== sanitized) {
      input.value = sanitized;
    }
    if (this.#store.getLetter().textArea[fieldKey] === sanitized) {
      return;
    }
    this.#store.updateLetter((current) => ({
      ...current,
      textArea: {
        ...current.textArea,
        [fieldKey]: sanitized,
      },
    }));
  }

  /** @param {SubjectSpacingValue} value */
  #handleSubjectSpacingChange(value) {
    if (!this.#store) {
      return;
    }
    /** @type {SubjectTopBlankLines} */
    const nextBlankLines = value === "3" ? 3 : 2;
    if (this.#store.getLetter().textArea.subjectTopBlankLines === nextBlankLines) {
      return;
    }
    this.#store.updateLetter((current) => ({
      ...current,
      textArea: {
        ...current.textArea,
        subjectTopBlankLines: nextBlankLines,
      },
    }));
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleLetterBodyInput(textarea) {
    if (!this.#store) {
      return;
    }
    const normalized = normalizeLineEndings(textarea.value);
    if (textarea.value !== normalized) {
      textarea.value = normalized;
    }
    if (this.#store.getLetter().textArea.letterBody === normalized) {
      return;
    }
    this.#store.updateLetter((current) => ({
      ...current,
      textArea: {
        ...current.textArea,
        letterBody: normalized,
      },
    }));
  }

  /** @param {HTMLInputElement} input */
  #handleSignerNameInput(input) {
    if (!this.#store) {
      return;
    }
    const sanitized = sanitizeSingleLine(input.value);
    if (input.value !== sanitized) {
      input.value = sanitized;
    }
    const currentSigners = this.#store.getLetter().textArea.signatureBlock.signers;
    const currentFirst = currentSigners[0] ?? { prefix: "", name: "", role: "" };
    if (currentFirst.name === sanitized) {
      return;
    }
    this.#store.updateLetter((current) => {
      const signers = current.textArea.signatureBlock.signers;
      const first = signers[0] ?? { prefix: "", name: "", role: "" };
      const nextSigners = [
        { ...first, name: sanitized },
        ...signers.slice(1),
      ];
      return {
        ...current,
        textArea: {
          ...current.textArea,
          signatureBlock: {
            ...current.textArea.signatureBlock,
            signers: nextSigners,
          },
        },
      };
    });
  }

  /** @param {Letter} letter */
  #syncFromLetter(letter) {
    const { textArea } = letter;

    if (this.#subjectInput && this.#subjectInput.value !== textArea.subject) {
      this.#subjectInput.value = textArea.subject;
    }

    /** @type {SubjectSpacingValue} */
    const activeSpacing = textArea.subjectTopBlankLines === 3 ? "3" : "2";
    for (const [value, radio] of this.#spacingRadios) {
      radio.checked = value === activeSpacing;
    }

    if (
      this.#salutationInput &&
      this.#salutationInput.value !== textArea.salutation
    ) {
      this.#salutationInput.value = textArea.salutation;
    }

    if (
      this.#bodyTextarea &&
      this.#bodyTextarea.value !== textArea.letterBody
    ) {
      this.#bodyTextarea.value = textArea.letterBody;
    }

    if (
      this.#complimentaryCloseInput &&
      this.#complimentaryCloseInput.value !== textArea.complimentaryClose
    ) {
      this.#complimentaryCloseInput.value = textArea.complimentaryClose;
    }

    const signerName = textArea.signatureBlock.signers[0]?.name ?? "";
    if (this.#signerNameInput && this.#signerNameInput.value !== signerName) {
      this.#signerNameInput.value = signerName;
    }
  }
}

export function registerTextTab() {
  if (!customElements.get("text-tab")) {
    customElements.define("text-tab", TextTab);
  }
}
