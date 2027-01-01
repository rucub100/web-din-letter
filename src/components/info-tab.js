// @ts-check

import { FORM_B_GEOMETRY } from "../letter/geometry.js";
import {
  isValidOptionalIsoDate,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  createDateField,
  createInlineNotice,
  createLineCounter,
  createTextField,
  resolveCappedTextEdit,
  restoreControlValueWithCaret,
  setControlLimitState,
  triggerControlShake,
  updateCapacityCounter,
  updateInlineNotice,
} from "./form-controls.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').StandardInformationBlock} StandardInformationBlock */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./form-controls.js').InlineNotice} InlineNotice */
/** @typedef {import('./form-controls.js').SingleLineInputType} SingleLineInputType */

/**
 * @typedef {'yourReference' | 'yourMessageDate' | 'ourReference' | 'ourMessageDate'} ReferenceFieldKey
 * @typedef {'name' | 'phone' | 'fax' | 'email'} ContactFieldKey
 * @typedef {ReferenceFieldKey | ContactFieldKey | 'date'} InfoFieldKey
 */

/**
 * @typedef {{
 *   readonly key: InfoFieldKey,
 *   readonly id: string,
 *   readonly label: string,
 *   readonly kind: 'text' | 'tel' | 'email' | 'date',
 *   readonly placeholder?: string,
 * }} InfoFieldDescriptor
 */

const REJECTED_TEXT_NOTICE =
  "Maximale Höhe von 85 mm im Informationsblock erreicht. Weitere Eingaben wurden nicht übernommen.";
const TRIMMED_TEXT_NOTICE =
  "Maximale Höhe von 85 mm im Informationsblock erreicht. Der eingefügte Text wurde gekürzt.";
const REJECTED_DATE_NOTICE =
  "Maximale Höhe von 85 mm im Informationsblock erreicht. Das Datum konnte nicht hinzugefügt werden.";
const NEAR_LIMIT_MARGIN_MM = 5;

/** @type {readonly [InfoFieldDescriptor, InfoFieldDescriptor][]} */
const REFERENCE_ROWS = Object.freeze([
  [
    {
      key: "yourReference",
      id: "info-your-reference",
      label: "Ihr Zeichen",
      kind: "text",
      placeholder: "z. B. AZ-2026-01",
    },
    {
      key: "ourReference",
      id: "info-our-reference",
      label: "Unser Zeichen",
      kind: "text",
      placeholder: "z. B. K-4711",
    },
  ],
  [
    {
      key: "yourMessageDate",
      id: "info-your-message-date",
      label: "Ihre Nachricht vom",
      kind: "date",
    },
    {
      key: "ourMessageDate",
      id: "info-our-message-date",
      label: "Unsere Nachricht vom",
      kind: "date",
    },
  ],
]);

/** @type {readonly InfoFieldDescriptor[]} */
const CONTACT_FIELDS = Object.freeze([
  {
    key: "name",
    id: "info-contact-name",
    label: "Name",
    kind: "text",
    placeholder: "z. B. Erika Mustermann",
  },
  {
    key: "phone",
    id: "info-contact-phone",
    label: "Telefon",
    kind: "tel",
    placeholder: "z. B. +49 30 123456",
  },
  {
    key: "fax",
    id: "info-contact-fax",
    label: "Telefax",
    kind: "tel",
    placeholder: "z. B. +49 30 123457",
  },
  {
    key: "email",
    id: "info-contact-email",
    label: "E-Mail",
    kind: "email",
    placeholder: "z. B. name@beispiel.de",
  },
]);

/** @type {InfoFieldDescriptor} */
const DATE_FIELD = Object.freeze({
  key: "date",
  id: "info-date",
  label: "Datum",
  kind: "date",
});

/**
 * Reads a field value from a `StandardInformationBlock` by canonical key.
 *
 * @param {StandardInformationBlock} block
 * @param {InfoFieldKey} key
 * @returns {string}
 */
function readInfoField(block, key) {
  if (key === "date") {
    return block.date;
  }
  if (
    key === "yourReference" ||
    key === "yourMessageDate" ||
    key === "ourReference" ||
    key === "ourMessageDate"
  ) {
    return block.referenceCodes[key];
  }
  return block.contactDetails[key];
}

/**
 * Returns a new immutable `StandardInformationBlock` with `key` updated to `value`.
 *
 * @param {StandardInformationBlock} block
 * @param {InfoFieldKey} key
 * @param {string} value
 * @returns {StandardInformationBlock}
 */
function withInfoField(block, key, value) {
  if (key === "date") {
    return { ...block, date: value };
  }
  if (
    key === "yourReference" ||
    key === "yourMessageDate" ||
    key === "ourReference" ||
    key === "ourMessageDate"
  ) {
    return {
      ...block,
      referenceCodes: { ...block.referenceCodes, [key]: value },
    };
  }
  return {
    ...block,
    contactDetails: { ...block.contactDetails, [key]: value },
  };
}

/**
 * Light-DOM authoring form component for the `Info` tab (`DOM-009` standard mode):
 * `Bezugszeichen` (`DOM-026`), `Kommunikationsangaben` (`DOM-027`), and `Datum`,
 * enforcing the DIN 5008 `85 mm` height cap with contextual German capacity feedback
 * (REQ-009, REQ-013, NFR-003, DES-002).
 */
export class InfoTab extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {boolean} */
  #fontsWatchStarted = false;

  /** @type {InlineNotice | null} */
  #notice = null;

  /** @type {HTMLInputElement | null} */
  #limitControl = null;

  /** @type {Map<InfoFieldKey, HTMLInputElement>} */
  #inputs = new Map();

  /** @type {Map<InfoFieldKey, HTMLElement>} */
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
    const stack = document.createElement("div");
    stack.className = "form-stack";

    const header = document.createElement("div");
    header.className = "form-tab-header";

    const heading = document.createElement("h2");
    heading.className = "form-tab-header__title";
    heading.textContent = "Informationsblock";

    const counter = createLineCounter("informationBlock");
    header.append(heading, counter);

    const referenceSection = this.#buildReferenceSection();
    const contactSection = this.#buildContactSection();
    const dateSection = this.#buildDateSection();
    const notice = createInlineNotice("informationBlock");

    dateSection.append(notice);
    stack.append(header, referenceSection, contactSection, dateSection);

    this.#counterEl = counter;
    this.#noticeEl = notice;
    this.replaceChildren(stack);
  }

  /** @returns {HTMLFieldSetElement} */
  #buildReferenceSection() {
    const section = document.createElement("fieldset");
    section.className = "form-section";

    const legend = document.createElement("legend");
    legend.className = "form-section__title";
    legend.textContent = "Bezugszeichen";
    section.append(legend);

    for (const [leftDesc, rightDesc] of REFERENCE_ROWS) {
      const row = document.createElement("div");
      row.className = "form-row form-row--two-col";
      const leftField = this.#buildField(leftDesc);
      const rightField = this.#buildField(rightDesc);
      row.append(leftField, rightField);
      this.#noticeAnchors.set(leftDesc.key, row);
      this.#noticeAnchors.set(rightDesc.key, row);
      section.append(row);
    }

    return section;
  }

  /** @returns {HTMLFieldSetElement} */
  #buildContactSection() {
    const section = document.createElement("fieldset");
    section.className = "form-section";

    const legend = document.createElement("legend");
    legend.className = "form-section__title";
    legend.textContent = "Kommunikationsangaben";
    section.append(legend);

    for (const descriptor of CONTACT_FIELDS) {
      const fieldWrapper = this.#buildField(descriptor);
      this.#noticeAnchors.set(descriptor.key, fieldWrapper);
      section.append(fieldWrapper);
    }

    return section;
  }

  /** @returns {HTMLDivElement} */
  #buildDateSection() {
    const section = document.createElement("div");
    section.className = "form-section";
    const fieldWrapper = this.#buildField(DATE_FIELD);
    this.#noticeAnchors.set(DATE_FIELD.key, fieldWrapper);
    section.append(fieldWrapper);
    return section;
  }

  /**
   * @param {InfoFieldDescriptor} descriptor
   * @returns {HTMLDivElement}
   */
  #buildField(descriptor) {
    if (descriptor.kind === "date") {
      const { wrapper, input } = createDateField({
        id: descriptor.id,
        label: descriptor.label,
        onInput: (el) => this.#handleDateInput(descriptor.key, el),
        onBlur: (el) => this.#handleDateBlur(descriptor.key, el),
      });
      this.#inputs.set(descriptor.key, input);
      return wrapper;
    }

    const { wrapper, input } = createTextField({
      id: descriptor.id,
      label: descriptor.label,
      type: /** @type {SingleLineInputType} */ (descriptor.kind),
      ...(descriptor.placeholder !== undefined
        ? { placeholder: descriptor.placeholder }
        : {}),
      onInput: (el) => this.#handleTextInput(descriptor.key, el),
    });
    this.#inputs.set(descriptor.key, input);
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
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleTextInput(fieldKey, input) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const current = letter.informationBlock;
    if (current.mode !== "standard") {
      return;
    }

    const prevRaw = readInfoField(current, fieldKey);
    const nextRaw = sanitizeSingleLine(input.value);
    if (nextRaw === prevRaw) {
      if (input.value !== nextRaw) {
        input.value = nextRaw;
      }
      return;
    }

    const allowedHeightMm = this.#getAllowedHeightMm(current);
    const candidate = withInfoField(current, fieldKey, nextRaw);
    if (this.#measureHeightMm(candidate) <= allowedHeightMm) {
      if (input.value !== nextRaw) {
        input.value = nextRaw;
      }
      this.#clearLimitFeedback();
      this.#commitInformationBlock(candidate);
      return;
    }

    const acceptedRaw = resolveCappedTextEdit(
      prevRaw,
      nextRaw,
      (prefix) =>
        this.#measureHeightMm(withInfoField(current, fieldKey, prefix)) <=
        allowedHeightMm,
    );

    restoreControlValueWithCaret(input, prevRaw, nextRaw, acceptedRaw);
    const wasTrimmed = acceptedRaw !== prevRaw;
    this.#showLimitFeedback(
      letter,
      fieldKey,
      input,
      wasTrimmed ? TRIMMED_TEXT_NOTICE : REJECTED_TEXT_NOTICE,
    );

    if (wasTrimmed) {
      this.#commitInformationBlock(withInfoField(current, fieldKey, acceptedRaw));
    }
  }

  /**
   * Commits valid ISO 8601 dates or empty strings immediately.
   * Does not short-circuit on `validity.badInput`: when a user clears segments by
   * keyboard (`15.11.2026` -> `TT.11.2026` -> `TT.MM.JJJJ`), Chromium fires `input`
   * only on the first segment transition (`value -> ""`, `badInput: true`) and never
   * again when the last segment clears (`value` stays `""`). Committing `""` here
   * keeps the model in sync while `#syncFromLetter` preserves focused partial typing.
   *
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleDateInput(fieldKey, input) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const current = letter.informationBlock;
    if (current.mode !== "standard") {
      return;
    }

    const prevDate = readInfoField(current, fieldKey);
    const nextDate = input.value;
    if (!isValidOptionalIsoDate(nextDate) || nextDate === prevDate) {
      return;
    }

    const allowedHeightMm = this.#getAllowedHeightMm(current);
    const candidate = withInfoField(current, fieldKey, nextDate);
    if (this.#measureHeightMm(candidate) <= allowedHeightMm) {
      this.#clearLimitFeedback();
      this.#commitInformationBlock(candidate);
      return;
    }

    input.value = prevDate;
    this.#showLimitFeedback(letter, fieldKey, input, REJECTED_DATE_NOTICE);
  }

  /**
   * Clears dangling partial/invalid segments (`badInput` or non-ISO text in
   * unsegmented date inputs) once the user leaves a native `<input type="date">`
   * so the control visually matches the empty model.
   *
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleDateBlur(fieldKey, input) {
    if (!input.validity.badInput && isValidOptionalIsoDate(input.value)) {
      return;
    }
    input.value = "";
    this.#handleDateInput(fieldKey, input);
  }

  /**
   * Defensive cap: never block deletions if external state ever exceeded `85 mm`.
   *
   * @param {StandardInformationBlock} current
   * @returns {number}
   */
  #getAllowedHeightMm(current) {
    const maxHeightMm = FORM_B_GEOMETRY.informationBlock.maxHeightMm;
    return Math.max(maxHeightMm, this.#measureHeightMm(current));
  }

  /**
   * @param {StandardInformationBlock} block
   * @returns {number}
   */
  #measureHeightMm(block) {
    if (!this.#sheet) {
      return 0;
    }
    return this.#sheet.measureInformationBlockLayout(block).heightMm;
  }

  /**
   * Positions the contextual notice directly beneath the overflowing field/row,
   * marks the control invalid, shakes it, and pulses DOM-009 on the A4 preview.
   *
   * @param {Letter} letter
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} control
   * @param {string} noticeText
   */
  #showLimitFeedback(letter, fieldKey, control, noticeText) {
    if (this.#limitControl && this.#limitControl !== control) {
      setControlLimitState(this.#limitControl, false);
    }

    const anchor = this.#noticeAnchors.get(fieldKey);
    if (anchor && this.#noticeEl && anchor.nextElementSibling !== this.#noticeEl) {
      anchor.after(this.#noticeEl);
    }

    this.#limitControl = control;
    this.#notice = { tone: "danger", text: noticeText };

    updateInlineNotice(this.#noticeEl, this.#notice);
    setControlLimitState(control, true, this.#noticeEl?.id);
    triggerControlShake(control);
    this.#sheet?.pulseZoneLimit("informationBlock");
    this.#updateCounter(letter);
  }

  #clearLimitFeedback() {
    this.#notice = null;
    if (this.#limitControl) {
      setControlLimitState(this.#limitControl, false);
      this.#limitControl = null;
    }
  }

  /** @param {StandardInformationBlock} nextBlock */
  #commitInformationBlock(nextBlock) {
    this.#store?.updateLetter((current) => ({
      ...current,
      informationBlock: nextBlock,
    }));
  }

  /** @param {Letter} letter */
  #syncFromLetter(letter) {
    const block = letter.informationBlock;
    if (block.mode !== "standard") {
      return;
    }

    for (const [fieldKey, input] of this.#inputs) {
      if (
        input.type === "date" &&
        document.activeElement === input &&
        input.validity.badInput
      ) {
        continue;
      }
      const value = readInfoField(block, fieldKey);
      if (input.value !== value) {
        input.value = value;
      }
    }

    updateInlineNotice(this.#noticeEl, this.#notice);
    this.#updateCounter(letter);
  }

  /** @param {Letter} letter */
  #updateCounter(letter) {
    const block = letter.informationBlock;
    if (block.mode !== "standard") {
      return;
    }

    const maxHeightMm = FORM_B_GEOMETRY.informationBlock.maxHeightMm;
    const heightMm = this.#measureHeightMm(block);
    const displayMm = Math.min(maxHeightMm, Math.round(heightMm));

    updateCapacityCounter(this.#counterEl, `${displayMm} / ${maxHeightMm} mm`, {
      tone:
        this.#notice !== null
          ? "danger"
          : heightMm >= maxHeightMm - NEAR_LIMIT_MARGIN_MM
            ? "warning"
            : "neutral",
      title: "Maximale Höhe des Informationsblocks: 85 mm (DIN 5008)",
    });
  }
}

export function registerInfoTab() {
  if (!customElements.get("info-tab")) {
    customElements.define("info-tab", InfoTab);
  }
}
