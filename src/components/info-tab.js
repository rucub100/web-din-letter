// @ts-check

import {
  FORM_B_GEOMETRY,
  getTextAreaBottomLimitMm,
} from "../letter/geometry.js";
import {
  isValidOptionalIsoDate,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  applyCappedTextEdit,
  createLineCounter,
  LimitFeedbackController,
  updateCapacityCounter,
} from "./capacity-guard.js";
import { el } from "./dom.js";
import {
  createDateField,
  createTextField,
  syncControlValue,
} from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').StandardInformationBlock} StandardInformationBlock */
/** @typedef {import('./form-fields.js').SingleLineInputType} SingleLineInputType */
/** @typedef {'yourReference' | 'yourMessageDate' | 'ourReference' | 'ourMessageDate'} ReferenceFieldKey */
/** @typedef {'name' | 'phone' | 'fax' | 'email'} ContactFieldKey */
/** @typedef {ReferenceFieldKey | ContactFieldKey | 'date'} InfoFieldKey */
/** @typedef {{ readonly key: InfoFieldKey, readonly id: string, readonly label: string, readonly kind: SingleLineInputType | 'date', readonly placeholder?: string }} InfoFieldDescriptor */

/** @typedef {'infoHeight' | 'pageHeight'} InfoLimitReason */

const REJECTED_TEXT_NOTICE =
  "Maximale Höhe von 85 mm im Informationsblock erreicht. Weitere Eingaben wurden nicht übernommen.";
const TRIMMED_TEXT_NOTICE =
  "Maximale Höhe von 85 mm im Informationsblock erreicht. Der eingefügte Text wurde gekürzt.";
const REJECTED_DATE_NOTICE =
  "Maximale Höhe von 85 mm im Informationsblock erreicht. Das Datum konnte nicht hinzugefügt werden.";
const REJECTED_PAGE_TEXT_NOTICE =
  "Maximale Seitenhöhe (1 Seite, y ≤ 277 mm) erreicht. Eine Erweiterung des Informationsblocks würde den Brieftext über das Seitenende hinaus verschieben. Bitte kürzen Sie zunächst den Text.";
const TRIMMED_PAGE_TEXT_NOTICE =
  "Maximale Seitenhöhe (1 Seite, y ≤ 277 mm) erreicht. Der eingefügte Text im Informationsblock wurde gekürzt, damit der Brieftext auf eine Seite passt.";
const REJECTED_PAGE_DATE_NOTICE =
  "Maximale Seitenhöhe (1 Seite, y ≤ 277 mm) erreicht. Das Datum konnte nicht hinzugefügt werden, da der Brieftext sonst über das Seitenende hinaus verschoben würde.";
const NEAR_LIMIT_MARGIN_MM = 5;
const RECOVERY_EPSILON_MM = 0.1;

const REFERENCE_KEYS = new Set([
  "yourReference",
  "yourMessageDate",
  "ourReference",
  "ourMessageDate",
]);

/** @type {readonly (readonly [InfoFieldDescriptor, InfoFieldDescriptor])[]} */
const REFERENCE_ROWS = Object.freeze([
  [
    { key: "yourReference", id: "info-your-reference", label: "Ihr Zeichen", kind: "text", placeholder: "z. B. AZ-2026-01" },
    { key: "ourReference", id: "info-our-reference", label: "Unser Zeichen", kind: "text", placeholder: "z. B. K-4711" },
  ],
  [
    { key: "yourMessageDate", id: "info-your-message-date", label: "Ihre Nachricht vom", kind: "date" },
    { key: "ourMessageDate", id: "info-our-message-date", label: "Unsere Nachricht vom", kind: "date" },
  ],
]);

/** @type {readonly InfoFieldDescriptor[]} */
const CONTACT_FIELDS = Object.freeze([
  { key: "name", id: "info-contact-name", label: "Name", kind: "text", placeholder: "z. B. Erika Mustermann" },
  { key: "phone", id: "info-contact-phone", label: "Telefon", kind: "tel", placeholder: "z. B. +49 30 123456" },
  { key: "fax", id: "info-contact-fax", label: "Telefax", kind: "tel", placeholder: "z. B. +49 30 123457" },
  { key: "email", id: "info-contact-email", label: "E-Mail", kind: "email", placeholder: "z. B. name@beispiel.de" },
]);

/** @type {InfoFieldDescriptor} */
const DATE_FIELD = Object.freeze({
  key: "date",
  id: "info-date",
  label: "Datum",
  kind: "date",
});

/**
 * @param {StandardInformationBlock} block
 * @param {InfoFieldKey} key
 * @returns {string}
 */
function readInfoField(block, key) {
  if (key === "date") return block.date;
  if (REFERENCE_KEYS.has(key)) {
    return block.referenceCodes[/** @type {ReferenceFieldKey} */ (key)];
  }
  return block.contactDetails[/** @type {ContactFieldKey} */ (key)];
}

/**
 * @param {StandardInformationBlock} block
 * @param {InfoFieldKey} key
 * @param {string} value
 * @returns {StandardInformationBlock}
 */
function withInfoField(block, key, value) {
  if (key === "date") return { ...block, date: value };
  if (REFERENCE_KEYS.has(key)) {
    return { ...block, referenceCodes: { ...block.referenceCodes, [key]: value } };
  }
  return { ...block, contactDetails: { ...block.contactDetails, [key]: value } };
}

/**
 * Light-DOM authoring form component for the `Info` tab (`DOM-009` standard mode),
 * enforcing the DIN 5008 `85 mm` height cap with contextual capacity feedback
 * (REQ-009, REQ-013, NFR-003, DES-002).
 */
export class InfoTab extends LetterElement {
  /** @type {Map<InfoFieldKey, HTMLInputElement>} */
  #inputs = new Map();

  /** @type {HTMLSpanElement | null} */
  #counterEl = null;

  /** @type {LimitFeedbackController | null} */
  #feedback = null;

  /** @type {InfoLimitReason | null} */
  #noticeReason = null;

  /** @type {number | null} */
  #noticePageBottomMm = null;

  /** @override */
  get watchFonts() {
    return true;
  }

  /** @override */
  buildDom() {
    const counter = createLineCounter("informationBlock");
    const feedback = new LimitFeedbackController("informationBlock", "informationBlock");
    this.#counterEl = counter;
    this.#feedback = feedback;

    const referenceSection = el(
      "fieldset",
      { className: "form-section" },
      el("legend", { className: "form-section__title", text: "Bezugszeichen" }),
      ...REFERENCE_ROWS.map(([left, right]) => {
        const row = el(
          "div",
          { className: "form-row form-row--two-col" },
          this.#buildField(left),
          this.#buildField(right),
        );
        feedback.setAnchor(left.key, row);
        feedback.setAnchor(right.key, row);
        return row;
      }),
    );

    const contactSection = el(
      "fieldset",
      { className: "form-section" },
      el("legend", { className: "form-section__title", text: "Kommunikationsangaben" }),
      ...CONTACT_FIELDS.map((desc) => {
        const field = this.#buildField(desc);
        feedback.setAnchor(desc.key, field);
        return field;
      }),
    );

    const dateField = this.#buildField(DATE_FIELD);
    feedback.setAnchor(DATE_FIELD.key, dateField);

    this.replaceChildren(
      el(
        "div",
        { className: "form-stack" },
        el(
          "div",
          { className: "form-tab-header" },
          el("h2", { className: "form-tab-header__title", text: "Informationsblock" }),
          counter,
        ),
        referenceSection,
        contactSection,
        el("div", { className: "form-section" }, dateField, feedback.element),
      ),
    );
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    const block = letter.informationBlock;
    if (block.mode !== "standard") return;

    for (const [key, input] of this.#inputs) {
      if (
        input.type === "date" &&
        document.activeElement === input &&
        input.validity.badInput
      ) {
        continue;
      }
      syncControlValue(input, readInfoField(block, key));
    }

    if (
      this.#noticeReason === "pageHeight" &&
      this.#noticePageBottomMm !== null &&
      this.sheet
    ) {
      const currentBottomMm = this.#measurePageBottomMm(letter);
      if (currentBottomMm < this.#noticePageBottomMm - RECOVERY_EPSILON_MM) {
        this.#clearFeedback();
      }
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
   * @param {InfoFieldDescriptor} descriptor
   * @returns {HTMLDivElement}
   */
  #buildField(descriptor) {
    const { wrapper, input } =
      descriptor.kind === "date"
        ? createDateField({
            id: descriptor.id,
            label: descriptor.label,
            onInput: (control) => this.#handleDateInput(descriptor.key, control),
            onBlur: (control) => this.#handleDateBlur(descriptor.key, control),
          })
        : createTextField({
            id: descriptor.id,
            label: descriptor.label,
            type: descriptor.kind,
            ...(descriptor.placeholder !== undefined
              ? { placeholder: descriptor.placeholder }
              : {}),
            onInput: (control) => this.#handleTextInput(descriptor.key, control),
          });
    this.#inputs.set(descriptor.key, input);
    return wrapper;
  }

  /**
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleTextInput(fieldKey, input) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const current = letter.informationBlock;
    if (current.mode !== "standard") return;

    const allowedInfoHeightMm = this.#getAllowedHeightMm(current);
    const allowedPageBottomMm = this.#getAllowedPageBottomMm(letter);
    const nextRaw = sanitizeSingleLine(input.value);

    /** @param {StandardInformationBlock} candidate */
    const fitsInfoHeight = (candidate) =>
      this.#measureHeightMm(candidate) <= allowedInfoHeightMm;
    /** @param {StandardInformationBlock} candidate */
    const fitsSinglePage = (candidate) =>
      this.#measurePageBottomMm({ ...letter, informationBlock: candidate }) <=
      allowedPageBottomMm;

    applyCappedTextEdit({
      control: input,
      prevRaw: readInfoField(current, fieldKey),
      nextRaw,
      fits: (raw) => {
        const candidate = withInfoField(current, fieldKey, raw);
        return fitsInfoHeight(candidate) && fitsSinglePage(candidate);
      },
      onAccept: (accepted) => {
        this.#clearFeedback();
        this.#commitInformationBlock(withInfoField(current, fieldKey, accepted));
      },
      onReject: (accepted, wasTrimmed) => {
        const chars = Array.from(nextRaw);
        const acceptedLen = Array.from(accepted).length;
        const failingRaw =
          wasTrimmed && acceptedLen < chars.length
            ? chars.slice(0, acceptedLen + 1).join("")
            : nextRaw;
        const reason = !fitsInfoHeight(withInfoField(current, fieldKey, failingRaw))
          ? "infoHeight"
          : "pageHeight";
        const effectiveLetter = wasTrimmed
          ? { ...letter, informationBlock: withInfoField(current, fieldKey, accepted) }
          : letter;

        this.#showLimitFeedback(
          effectiveLetter,
          input,
          fieldKey,
          reason,
          reason === "infoHeight"
            ? wasTrimmed
              ? TRIMMED_TEXT_NOTICE
              : REJECTED_TEXT_NOTICE
            : wasTrimmed
              ? TRIMMED_PAGE_TEXT_NOTICE
              : REJECTED_PAGE_TEXT_NOTICE,
        );
        if (wasTrimmed) {
          this.#commitInformationBlock(withInfoField(current, fieldKey, accepted));
        }
      },
    });
  }

  /**
   * Commits valid ISO 8601 dates or `""` immediately (including segmented date clearing).
   *
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleDateInput(fieldKey, input) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const current = letter.informationBlock;
    if (current.mode !== "standard") return;

    const prevDate = readInfoField(current, fieldKey);
    const nextDate = input.value;
    if (!isValidOptionalIsoDate(nextDate) || nextDate === prevDate) return;

    const candidate = withInfoField(current, fieldKey, nextDate);
    const fitsInfoHeight =
      this.#measureHeightMm(candidate) <= this.#getAllowedHeightMm(current);
    const fitsSinglePage =
      this.#measurePageBottomMm({ ...letter, informationBlock: candidate }) <=
      this.#getAllowedPageBottomMm(letter);

    if (fitsInfoHeight && fitsSinglePage) {
      this.#clearFeedback();
      this.#commitInformationBlock(candidate);
      return;
    }

    input.value = prevDate;
    const reason = !fitsInfoHeight ? "infoHeight" : "pageHeight";
    this.#showLimitFeedback(
      letter,
      input,
      fieldKey,
      reason,
      reason === "infoHeight" ? REJECTED_DATE_NOTICE : REJECTED_PAGE_DATE_NOTICE,
    );
  }

  /**
   * Clears dangling partial/invalid segments once the user leaves `<input type="date">`.
   *
   * @param {InfoFieldKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleDateBlur(fieldKey, input) {
    if (!input.validity.badInput && isValidOptionalIsoDate(input.value)) return;
    input.value = "";
    this.#handleDateInput(fieldKey, input);
  }

  /**
   * @param {Letter} letter
   * @param {HTMLInputElement} input
   * @param {InfoFieldKey} fieldKey
   * @param {InfoLimitReason} reason
   * @param {string} noticeText
   */
  #showLimitFeedback(letter, input, fieldKey, reason, noticeText) {
    this.#noticeReason = reason;
    this.#noticePageBottomMm =
      reason === "pageHeight" ? this.#measurePageBottomMm(letter) : null;
    this.#feedback?.show(
      input,
      noticeText,
      this.sheet,
      fieldKey,
      reason === "pageHeight" ? "textArea" : "informationBlock",
    );
    this.#updateCounter(letter);
  }

  #clearFeedback() {
    this.#noticeReason = null;
    this.#noticePageBottomMm = null;
    this.#feedback?.clear();
  }

  /**
   * @param {StandardInformationBlock} current
   * @returns {number}
   */
  #getAllowedHeightMm(current) {
    return Math.max(
      FORM_B_GEOMETRY.informationBlock.maxHeightMm,
      this.#measureHeightMm(current),
    );
  }

  /**
   * @param {Letter} letter
   * @returns {number}
   */
  #getAllowedPageBottomMm(letter) {
    const maxBottomMm = getTextAreaBottomLimitMm(FORM_B_GEOMETRY);
    return Math.max(maxBottomMm, this.#measurePageBottomMm(letter));
  }

  /**
   * @param {StandardInformationBlock} block
   * @returns {number}
   */
  #measureHeightMm(block) {
    return this.sheet ? this.sheet.measureInformationBlockLayout(block).heightMm : 0;
  }

  /**
   * @param {Letter} letter
   * @returns {number}
   */
  #measurePageBottomMm(letter) {
    return this.sheet ? this.sheet.measureSinglePageFit(letter).bottomMm : 0;
  }

  /** @param {StandardInformationBlock} nextBlock */
  #commitInformationBlock(nextBlock) {
    this.store?.updateLetter((current) => ({ ...current, informationBlock: nextBlock }));
  }

  /** @param {Letter} letter */
  #updateCounter(letter) {
    const block = letter.informationBlock;
    if (block.mode !== "standard") return;

    const maxHeightMm = FORM_B_GEOMETRY.informationBlock.maxHeightMm;
    const heightMm = this.#measureHeightMm(block);
    const displayMm = Math.min(maxHeightMm, Math.round(heightMm));

    updateCapacityCounter(this.#counterEl, `${displayMm} / ${maxHeightMm} mm`, {
      tone:
        this.#noticeReason === "infoHeight"
          ? "danger"
          : heightMm >= maxHeightMm - NEAR_LIMIT_MARGIN_MM
            ? "warning"
            : "neutral",
      title: "Maximale Höhe des Informationsblocks: 85 mm (DIN 5008)",
    });
  }
}
