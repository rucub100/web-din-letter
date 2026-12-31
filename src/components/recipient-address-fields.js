// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  normalizeLineEndings,
  parsePlainTextLines,
  projectRecipientAddressLines,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  createInlineNotice,
  createLineCounter,
  createTextareaField,
  createTextField,
  findLongestFittingPrefix,
  restoreControlValueWithCaret,
  setControlLimitState,
  stringArraysEqual,
  triggerControlShake,
  updateInlineNotice,
  updateLineCounter,
  wouldEnterExceedLineCap,
} from "./form-controls.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').DomesticRecipientAddress} DomesticRecipientAddress */
/** @typedef {import('../letter/types.js').BaseFontSizePt} BaseFontSizePt */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./form-controls.js').InlineNotice} InlineNotice */
/** @typedef {'streetOrPoBox' | 'postalCode' | 'city'} SingleLineRecipientFieldKey */
/** @typedef {'addresseeLines' | SingleLineRecipientFieldKey} RecipientFieldKey */

const REJECTED_NOTICE_TEXT =
  "Maximal 6 Zeilen in der Anschriftzone erreicht. Weitere Eingaben wurden nicht übernommen.";
const TRIMMED_NOTICE_TEXT =
  "Maximal 6 Zeilen in der Anschriftzone erreicht. Der eingefügte Text wurde gekürzt.";

/**
 * Compares two domestic recipient address objects for equality across M1 fields.
 *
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
 * Atomic Light-DOM control group for domestic DOM-008 (`Anschriftzone`):
 * `Empfängerbezeichnung`, `Straße und Hausnummer / Postfach`, `Postleitzahl`,
 * and `Bestimmungsort`, enforcing the 6-visual-line capacity cap across all
 * four fields with a live visual-line counter, Enter-at-cap prevention,
 * contextual per-field notice placement, and immediate limit feedback
 * (REQ-008, REQ-013, NFR-003).
 */
export class RecipientAddressFields extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {boolean} */
  #fontsWatchStarted = false;

  /** @type {string} */
  #lastValidAddresseeRaw = "";

  /** @type {InlineNotice | null} */
  #notice = null;

  /** @type {HTMLInputElement | HTMLTextAreaElement | null} */
  #limitControl = null;

  /** @type {HTMLTextAreaElement | null} */
  #addresseeTextarea = null;

  /** @type {Map<SingleLineRecipientFieldKey, HTMLInputElement>} */
  #inputs = new Map();

  /** @type {Map<RecipientFieldKey, HTMLElement>} */
  #noticeAnchors = new Map();

  /** @type {HTMLSpanElement | null} */
  #counterEl = null;

  /** @type {HTMLParagraphElement | null} */
  #noticeEl = null;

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

  /** @returns {LetterSheet | null} */
  get sheet() {
    return this.#sheet;
  }

  /** @param {LetterSheet | null} value */
  set sheet(value) {
    this.#sheet = value;
    if (this.isConnected && this.#store) {
      this.#updateCounter(this.#store.getLetter());
    }
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#buildDom();
      this.#initialized = true;
    }
    this.#attachStore();

    if (!this.#fontsWatchStarted && document.fonts) {
      this.#fontsWatchStarted = true;
      void document.fonts.ready.then(() => {
        if (this.isConnected && this.#store) {
          this.#updateCounter(this.#store.getLetter());
        }
      });
    }
  }

  disconnectedCallback() {
    this.#detachStore();
  }

  #buildDom() {
    const groupLabelId = "recipient-address-group-label";
    this.setAttribute("role", "group");
    this.setAttribute("aria-labelledby", groupLabelId);

    const header = document.createElement("div");
    header.className = "form-subgroup__header";

    const title = document.createElement("span");
    title.id = groupLabelId;
    title.className = "form-subgroup__title";
    title.textContent = "Empfängeranschrift";

    const counter = createLineCounter("recipientAddress");
    header.append(title, counter);

    const { wrapper: addresseeField, textarea } = createTextareaField({
      id: "recipient-addressee",
      label: "Empfängerbezeichnung",
      rows: 3,
      placeholder: "z. B. Musterfirma GmbH\nFrau Dr. Erika Musterfrau",
      onInput: (el) => this.#handleAddresseeInput(el),
      onKeyDown: (event, el) => this.#handleAddresseeKeyDown(event, el),
      onBlur: (el) => this.#handleAddresseeBlur(el),
    });

    const streetField = this.#buildSingleLineField(
      "streetOrPoBox",
      "recipient-street",
      "Straße und Hausnummer / Postfach",
      "z. B. Hauptstraße 5",
    );

    const postalCityRow = document.createElement("div");
    postalCityRow.className = "form-row form-row--postal-city";
    postalCityRow.append(
      this.#buildSingleLineField(
        "postalCode",
        "recipient-postal-code",
        "Postleitzahl",
        "z. B. 80331",
      ),
      this.#buildSingleLineField(
        "city",
        "recipient-city",
        "Bestimmungsort",
        "z. B. München",
      ),
    );

    const notice = createInlineNotice("recipientAddress");

    this.#noticeAnchors.set("addresseeLines", addresseeField);
    this.#noticeAnchors.set("streetOrPoBox", streetField);
    this.#noticeAnchors.set("postalCode", postalCityRow);
    this.#noticeAnchors.set("city", postalCityRow);

    this.#addresseeTextarea = textarea;
    this.#counterEl = counter;
    this.#noticeEl = notice;
    this.replaceChildren(header, addresseeField, notice, streetField, postalCityRow);
  }

  /**
   * @param {SingleLineRecipientFieldKey} fieldKey
   * @param {string} id
   * @param {string} label
   * @param {string} placeholder
   * @returns {HTMLDivElement}
   */
  #buildSingleLineField(fieldKey, id, label, placeholder) {
    const { wrapper, input } = createTextField({
      id,
      label,
      placeholder,
      onInput: (el) => this.#handleSingleLineInput(fieldKey, el),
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
   * @param {KeyboardEvent} event
   * @param {HTMLTextAreaElement} textarea
   */
  #handleAddresseeKeyDown(event, textarea) {
    if (
      event.key !== "Enter" ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !this.#store
    ) {
      return;
    }

    const letter = this.#store.getLetter();
    const currentRecipient = letter.addressField.recipientAddressZone;
    if (currentRecipient.mode !== "domestic") {
      return;
    }

    const baseFontSizePt = letter.typography.baseFontSizePt;
    const maxLines = TYPOGRAPHY_RULES.recipientAddressZone.maxLines;
    const allowedLines = Math.max(
      maxLines,
      this.#countVisualLines(currentRecipient, baseFontSizePt),
    );

    if (
      wouldEnterExceedLineCap(
        textarea,
        (candidateRaw) =>
          this.#countVisualLines(
            this.#buildCandidate(
              currentRecipient,
              "addresseeLines",
              candidateRaw,
            ),
            baseFontSizePt,
          ),
        allowedLines,
      )
    ) {
      event.preventDefault();
      this.#showLimitFeedback(letter, "addresseeLines", textarea, false);
    }
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleAddresseeBlur(textarea) {
    const trimmed = normalizeLineEndings(textarea.value).replace(/\n+$/, "");
    if (trimmed !== textarea.value) {
      textarea.value = trimmed;
    }
    this.#lastValidAddresseeRaw = trimmed;
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleAddresseeInput(textarea) {
    const nextRaw = normalizeLineEndings(textarea.value);
    this.#applyFieldChange(
      "addresseeLines",
      textarea,
      this.#lastValidAddresseeRaw,
      nextRaw,
    );
  }

  /**
   * @param {SingleLineRecipientFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleSingleLineInput(fieldKey, input) {
    if (!this.#store) {
      return;
    }
    const currentRecipient =
      this.#store.getLetter().addressField.recipientAddressZone;
    if (currentRecipient.mode !== "domestic") {
      return;
    }
    const prevRaw = currentRecipient[fieldKey];
    const nextRaw = sanitizeSingleLine(input.value);
    this.#applyFieldChange(fieldKey, input, prevRaw, nextRaw);
  }

  /**
   * Validates a candidate recipient edit against the shared 6-visual-line cap,
   * committing when valid or capping/reverting with contextual feedback on overflow.
   *
   * @param {RecipientFieldKey} fieldKey
   * @param {HTMLInputElement | HTMLTextAreaElement} control
   * @param {string} prevRaw
   * @param {string} nextRaw
   */
  #applyFieldChange(fieldKey, control, prevRaw, nextRaw) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const currentRecipient = letter.addressField.recipientAddressZone;
    if (currentRecipient.mode !== "domestic") {
      return;
    }

    if (nextRaw === prevRaw) {
      if (control.value !== nextRaw) {
        control.value = nextRaw;
      }
      return;
    }

    const baseFontSizePt = letter.typography.baseFontSizePt;
    const maxLines = TYPOGRAPHY_RULES.recipientAddressZone.maxLines;
    const prevVisualLines = this.#countVisualLines(
      currentRecipient,
      baseFontSizePt,
    );
    // Defensive: never block deletions if external state ever exceeded 6 lines.
    const allowedLines = Math.max(maxLines, prevVisualLines);

    const candidate = this.#buildCandidate(currentRecipient, fieldKey, nextRaw);
    const nextVisualLines = this.#countVisualLines(candidate, baseFontSizePt);

    if (nextVisualLines <= allowedLines) {
      if (control.value !== nextRaw) {
        control.value = nextRaw;
      }
      if (fieldKey === "addresseeLines") {
        this.#lastValidAddresseeRaw = nextRaw;
      }
      this.#clearLimitFeedback();
      this.#commitRecipient(candidate);
      return;
    }

    const prevLen = Array.from(prevRaw).length;
    const nextLen = Array.from(nextRaw).length;
    const isBulkAppend =
      prevRaw === "" || (nextRaw.startsWith(prevRaw) && nextLen - prevLen > 1);

    let acceptedRaw = isBulkAppend
      ? findLongestFittingPrefix(
          nextRaw,
          prevLen,
          (prefix) =>
            this.#countVisualLines(
              this.#buildCandidate(currentRecipient, fieldKey, prefix),
              baseFontSizePt,
            ) <= allowedLines,
        )
      : prevRaw;

    if (fieldKey === "addresseeLines") {
      if (acceptedRaw !== prevRaw) {
        acceptedRaw = acceptedRaw.replace(/\n+$/, "");
      }
      this.#lastValidAddresseeRaw = acceptedRaw;
    }

    restoreControlValueWithCaret(control, prevRaw, nextRaw, acceptedRaw);
    this.#showLimitFeedback(letter, fieldKey, control, acceptedRaw !== prevRaw);

    const acceptedRecipient = this.#buildCandidate(
      currentRecipient,
      fieldKey,
      acceptedRaw,
    );
    this.#commitRecipient(acceptedRecipient);
  }

  /**
   * Positions the contextual notice directly below the overflowing field,
   * highlights the active input, triggers a micro-shake, and pulses DOM-008.
   *
   * @param {Letter} letter
   * @param {RecipientFieldKey} fieldKey
   * @param {HTMLInputElement | HTMLTextAreaElement} control
   * @param {boolean} wasTrimmed
   */
  #showLimitFeedback(letter, fieldKey, control, wasTrimmed) {
    if (this.#limitControl && this.#limitControl !== control) {
      setControlLimitState(this.#limitControl, false);
    }

    const anchor = this.#noticeAnchors.get(fieldKey);
    if (anchor && this.#noticeEl && anchor.nextElementSibling !== this.#noticeEl) {
      anchor.after(this.#noticeEl);
    }

    this.#limitControl = control;
    this.#notice = {
      tone: "danger",
      text: wasTrimmed ? TRIMMED_NOTICE_TEXT : REJECTED_NOTICE_TEXT,
    };

    updateInlineNotice(this.#noticeEl, this.#notice);
    setControlLimitState(control, true, this.#noticeEl?.id);
    triggerControlShake(control);
    this.#sheet?.pulseZoneLimit("recipientAddressZone");
    this.#updateCounter(letter);
  }

  #clearLimitFeedback() {
    this.#notice = null;
    if (this.#limitControl) {
      setControlLimitState(this.#limitControl, false);
      this.#limitControl = null;
    }
  }

  /**
   * @param {DomesticRecipientAddress} current
   * @param {RecipientFieldKey} fieldKey
   * @param {string} rawValue
   * @returns {DomesticRecipientAddress}
   */
  #buildCandidate(current, fieldKey, rawValue) {
    if (fieldKey === "addresseeLines") {
      return {
        ...current,
        addresseeLines: parsePlainTextLines(rawValue),
      };
    }
    return {
      ...current,
      [fieldKey]: rawValue,
    };
  }

  /** @param {DomesticRecipientAddress} nextRecipient */
  #commitRecipient(nextRecipient) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const currentRecipient = letter.addressField.recipientAddressZone;
    if (
      currentRecipient.mode === "domestic" &&
      domesticRecipientEquals(currentRecipient, nextRecipient)
    ) {
      updateInlineNotice(this.#noticeEl, this.#notice);
      this.#updateCounter(letter);
      return;
    }

    this.#store.updateLetter((current) => ({
      ...current,
      addressField: {
        ...current.addressField,
        recipientAddressZone: nextRecipient,
      },
    }));
  }

  /** @param {Letter} letter */
  #syncFromLetter(letter) {
    const recipient = letter.addressField.recipientAddressZone;
    if (recipient.mode !== "domestic") {
      return;
    }

    if (this.#addresseeTextarea) {
      const projectedStore = recipient.addresseeLines.flatMap(parsePlainTextLines);
      const projectedDom = parsePlainTextLines(this.#addresseeTextarea.value);
      if (!stringArraysEqual(projectedStore, projectedDom)) {
        const joined = projectedStore.join("\n");
        this.#addresseeTextarea.value = joined;
        this.#lastValidAddresseeRaw = joined;
      }
    }

    for (const [fieldKey, input] of this.#inputs) {
      const value = recipient[fieldKey];
      if (input.value !== value) {
        input.value = value;
      }
    }

    updateInlineNotice(this.#noticeEl, this.#notice);
    this.#updateCounter(letter);
  }

  /** @param {Letter} letter */
  #updateCounter(letter) {
    const recipient = letter.addressField.recipientAddressZone;
    if (recipient.mode !== "domestic") {
      return;
    }
    const maxLines = TYPOGRAPHY_RULES.recipientAddressZone.maxLines;
    const used = this.#countVisualLines(
      recipient,
      letter.typography.baseFontSizePt,
    );

    updateLineCounter(this.#counterEl, used, maxLines, {
      tone:
        this.#notice !== null
          ? "danger"
          : used >= maxLines
            ? "warning"
            : "neutral",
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
    if (!this.#sheet) {
      return projected.length;
    }
    return this.#sheet.countRecipientVisualLines(projected, baseFontSizePt);
  }
}

export function registerRecipientAddressFields() {
  if (!customElements.get("recipient-address-fields")) {
    customElements.define("recipient-address-fields", RecipientAddressFields);
  }
}
