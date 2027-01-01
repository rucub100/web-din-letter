// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  normalizeLineEndings,
  parsePlainTextLines,
  projectRecipientAddressLines,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  applyCappedTextEdit,
  createLineCounter,
  isPlainEnterKey,
  LimitFeedbackController,
  stringArraysEqual,
  trimTrailingNewlines,
  updateLineCounter,
  wouldEnterExceedLineCap,
} from "./capacity-guard.js";
import { el } from "./dom.js";
import {
  createTextareaField,
  createTextField,
  syncControlValue,
} from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').DomesticRecipientAddress} DomesticRecipientAddress */
/** @typedef {import('../letter/types.js').BaseFontSizePt} BaseFontSizePt */
/** @typedef {'streetOrPoBox' | 'postalCode' | 'city'} SingleLineRecipientFieldKey */
/** @typedef {'addresseeLines' | SingleLineRecipientFieldKey} RecipientFieldKey */

const REJECTED_NOTICE_TEXT =
  "Maximal 6 Zeilen in der Anschriftzone erreicht. Weitere Eingaben wurden nicht übernommen.";
const TRIMMED_NOTICE_TEXT =
  "Maximal 6 Zeilen in der Anschriftzone erreicht. Der eingefügte Text wurde gekürzt.";

/**
 * @param {DomesticRecipientAddress} left
 * @param {DomesticRecipientAddress} right
 * @returns {boolean}
 */
function domesticRecipientEquals(left, right) {
  return (
    left.district === right.district &&
    left.streetOrPoBox === right.streetOrPoBox &&
    left.postalCode === right.postalCode &&
    left.city === right.city &&
    stringArraysEqual(left.addresseeLines, right.addresseeLines)
  );
}

/**
 * @param {DomesticRecipientAddress} current
 * @param {RecipientFieldKey} fieldKey
 * @param {string} rawValue
 * @returns {DomesticRecipientAddress}
 */
function withRecipientField(current, fieldKey, rawValue) {
  return fieldKey === "addresseeLines"
    ? { ...current, addresseeLines: parsePlainTextLines(rawValue) }
    : { ...current, [fieldKey]: rawValue };
}

/**
 * Atomic Light-DOM control group for domestic DOM-008 (`Anschriftzone`):
 * `Empfängerbezeichnung`, `Straße und Hausnummer / Postfach`, `Postleitzahl`,
 * and `Bestimmungsort`, enforcing the 6-visual-line capacity cap (REQ-008, REQ-013, NFR-003).
 */
export class RecipientAddressFields extends LetterElement {
  /** @type {string} */
  #lastValidAddresseeRaw = "";

  /** @type {HTMLTextAreaElement | null} */
  #addresseeTextarea = null;

  /** @type {Map<SingleLineRecipientFieldKey, HTMLInputElement>} */
  #inputs = new Map();

  /** @type {HTMLSpanElement | null} */
  #counterEl = null;

  /** @type {LimitFeedbackController | null} */
  #feedback = null;

  /** @override */
  get watchFonts() {
    return true;
  }

  /** @override */
  buildDom() {
    const groupLabelId = "recipient-address-group-label";
    this.setAttribute("role", "group");
    this.setAttribute("aria-labelledby", groupLabelId);

    const counter = createLineCounter("recipientAddress");
    const feedback = new LimitFeedbackController(
      "recipientAddress",
      "recipientAddressZone",
    );

    const { wrapper: addresseeField, textarea } = createTextareaField({
      id: "recipient-addressee",
      label: "Empfängerbezeichnung",
      rows: 3,
      placeholder: "z. B. Musterfirma GmbH\nFrau Dr. Erika Musterfrau",
      onInput: (control) =>
        this.#applyFieldChange(
          "addresseeLines",
          control,
          this.#lastValidAddresseeRaw,
          normalizeLineEndings(control.value),
        ),
      onKeyDown: (event, control) => this.#handleAddresseeKeyDown(event, control),
      onBlur: (control) => {
        this.#lastValidAddresseeRaw = trimTrailingNewlines(control);
      },
    });

    const singleLine = (
      /** @type {SingleLineRecipientFieldKey} */ key,
      /** @type {string} */ id,
      /** @type {string} */ label,
      /** @type {string} */ placeholder,
    ) => {
      const { wrapper, input } = createTextField({
        id,
        label,
        placeholder,
        onInput: (control) => {
          const recipient = this.store?.getLetter().addressField.recipientAddressZone;
          if (recipient?.mode === "domestic") {
            this.#applyFieldChange(
              key,
              control,
              recipient[key],
              sanitizeSingleLine(control.value),
            );
          }
        },
      });
      this.#inputs.set(key, input);
      return wrapper;
    };

    const streetField = singleLine(
      "streetOrPoBox",
      "recipient-street",
      "Straße und Hausnummer / Postfach",
      "z. B. Hauptstraße 5",
    );
    const postalCityRow = el(
      "div",
      { className: "form-row form-row--postal-city" },
      singleLine("postalCode", "recipient-postal-code", "Postleitzahl", "z. B. 80331"),
      singleLine("city", "recipient-city", "Bestimmungsort", "z. B. München"),
    );

    feedback.setAnchor("addresseeLines", addresseeField);
    feedback.setAnchor("streetOrPoBox", streetField);
    feedback.setAnchor("postalCode", postalCityRow);
    feedback.setAnchor("city", postalCityRow);

    this.#addresseeTextarea = textarea;
    this.#counterEl = counter;
    this.#feedback = feedback;

    this.replaceChildren(
      el(
        "div",
        { className: "form-subgroup__header" },
        el("span", {
          id: groupLabelId,
          className: "form-subgroup__title",
          text: "Empfängeranschrift",
        }),
        counter,
      ),
      addresseeField,
      feedback.element,
      streetField,
      postalCityRow,
    );
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    const recipient = letter.addressField.recipientAddressZone;
    if (recipient.mode !== "domestic") return;

    if (this.#addresseeTextarea) {
      const projectedStore = recipient.addresseeLines.flatMap(parsePlainTextLines);
      if (
        !stringArraysEqual(
          projectedStore,
          parsePlainTextLines(this.#addresseeTextarea.value),
        )
      ) {
        const joined = projectedStore.join("\n");
        this.#addresseeTextarea.value = joined;
        this.#lastValidAddresseeRaw = joined;
      }
    }

    for (const [key, input] of this.#inputs) {
      syncControlValue(input, recipient[key]);
    }
    this.#feedback?.render();
    this.#updateCounter(letter);
  }

  /**
   * @override
   * @param {Letter} letter
   */
  onMetricsReady(letter) {
    this.#updateCounter(letter);
  }

  /**
   * @param {KeyboardEvent} event
   * @param {HTMLTextAreaElement} textarea
   */
  #handleAddresseeKeyDown(event, textarea) {
    if (!isPlainEnterKey(event) || !this.store) return;
    const letter = this.store.getLetter();
    const recipient = letter.addressField.recipientAddressZone;
    if (recipient.mode !== "domestic") return;

    const baseFontSizePt = letter.typography.baseFontSizePt;
    const allowedLines = Math.max(
      TYPOGRAPHY_RULES.recipientAddressZone.maxLines,
      this.#countVisualLines(recipient, baseFontSizePt),
    );
    const wouldOverflow = wouldEnterExceedLineCap(
      textarea,
      (raw) =>
        this.#countVisualLines(
          withRecipientField(recipient, "addresseeLines", raw),
          baseFontSizePt,
        ),
      allowedLines,
    );
    if (wouldOverflow) {
      event.preventDefault();
      this.#showLimitFeedback(letter, "addresseeLines", textarea, false);
    }
  }

  /**
   * @param {RecipientFieldKey} fieldKey
   * @param {HTMLInputElement | HTMLTextAreaElement} control
   * @param {string} prevRaw
   * @param {string} nextRaw
   */
  #applyFieldChange(fieldKey, control, prevRaw, nextRaw) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const recipient = letter.addressField.recipientAddressZone;
    if (recipient.mode !== "domestic") return;

    const baseFontSizePt = letter.typography.baseFontSizePt;
    const allowedLines = Math.max(
      TYPOGRAPHY_RULES.recipientAddressZone.maxLines,
      this.#countVisualLines(recipient, baseFontSizePt),
    );

    applyCappedTextEdit({
      control,
      prevRaw,
      nextRaw,
      fits: (raw) =>
        this.#countVisualLines(
          withRecipientField(recipient, fieldKey, raw),
          baseFontSizePt,
        ) <= allowedLines,
      ...(fieldKey === "addresseeLines"
        ? { trimAccepted: (/** @type {string} */ raw) => raw.replace(/\n+$/, "") }
        : {}),
      onAccept: (accepted) => {
        if (fieldKey === "addresseeLines") this.#lastValidAddresseeRaw = accepted;
        this.#feedback?.clear();
        this.#commitRecipient(withRecipientField(recipient, fieldKey, accepted));
      },
      onReject: (accepted, wasTrimmed) => {
        if (fieldKey === "addresseeLines") this.#lastValidAddresseeRaw = accepted;
        this.#showLimitFeedback(letter, fieldKey, control, wasTrimmed);
        this.#commitRecipient(withRecipientField(recipient, fieldKey, accepted));
      },
    });
  }

  /**
   * @param {Letter} letter
   * @param {RecipientFieldKey} fieldKey
   * @param {HTMLInputElement | HTMLTextAreaElement} control
   * @param {boolean} wasTrimmed
   */
  #showLimitFeedback(letter, fieldKey, control, wasTrimmed) {
    this.#feedback?.show(
      control,
      wasTrimmed ? TRIMMED_NOTICE_TEXT : REJECTED_NOTICE_TEXT,
      this.sheet,
      fieldKey,
    );
    this.#updateCounter(letter);
  }

  /** @param {DomesticRecipientAddress} nextRecipient */
  #commitRecipient(nextRecipient) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const current = letter.addressField.recipientAddressZone;
    if (current.mode === "domestic" && domesticRecipientEquals(current, nextRecipient)) {
      this.#feedback?.render();
      this.#updateCounter(letter);
      return;
    }

    this.store.updateLetter((snapshot) => ({
      ...snapshot,
      addressField: {
        ...snapshot.addressField,
        recipientAddressZone: nextRecipient,
      },
    }));
  }

  /** @param {Letter} letter */
  #updateCounter(letter) {
    const recipient = letter.addressField.recipientAddressZone;
    if (recipient.mode !== "domestic") return;
    const maxLines = TYPOGRAPHY_RULES.recipientAddressZone.maxLines;
    const used = this.#countVisualLines(recipient, letter.typography.baseFontSizePt);

    updateLineCounter(this.#counterEl, used, maxLines, {
      tone: this.#feedback?.active ? "danger" : used >= maxLines ? "warning" : "neutral",
      title: "Maximal 6 sichtbare Zeilen in der Anschriftzone (DIN 5008)",
    });
  }

  /**
   * @param {DomesticRecipientAddress} recipient
   * @param {BaseFontSizePt} baseFontSizePt
   * @returns {number}
   */
  #countVisualLines(recipient, baseFontSizePt) {
    const projected = projectRecipientAddressLines(recipient);
    return this.sheet
      ? this.sheet.countRecipientVisualLines(projected, baseFontSizePt)
      : projected.length;
  }
}
