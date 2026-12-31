// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  normalizeLineEndings,
  parseEndorsementsText,
  projectEndorsements,
  projectReturnAddress,
} from "../letter/normalize.js";
import {
  createInlineNotice,
  createTextareaField,
  findLongestFittingPrefix,
  stringArraysEqual,
  updateInlineNotice,
} from "./form-controls.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./form-controls.js').InlineNotice} InlineNotice */

/**
 * Atomic Light-DOM control for DOM-006 (`Zusätze und Vermerke`) enforcing
 * the 5-visual-line total capacity cap (4 when a return address renders; REQ-007).
 */
export class EndorsementsField extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {string} */
  #lastValidRaw = "";

  /** @type {InlineNotice | null} */
  #notice = null;

  /** @type {HTMLTextAreaElement | null} */
  #textarea = null;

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
    const { wrapper, textarea } = createTextareaField({
      id: "endorsements-input",
      label: "Zusätze und Vermerke",
      rows: 4,
      placeholder: "z. B. Einschreiben\nPersönlich",
      onInput: (el) => this.#handleInput(el),
    });
    const notice = createInlineNotice("endorsements");
    wrapper.append(notice);

    this.#textarea = textarea;
    this.#noticeEl = notice;
    this.replaceChildren(wrapper);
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

  /** @param {HTMLTextAreaElement} textarea */
  #handleInput(textarea) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const prevRaw = this.#lastValidRaw;
    const nextRaw = normalizeLineEndings(textarea.value);
    if (nextRaw === prevRaw) {
      return;
    }

    const prevLines = projectEndorsements(
      letter.addressField.endorsementZone.endorsements,
    );
    const prevVisualLines = this.#countVisualLines(prevLines);

    const maxTotalLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;
    const activeReturnAddress = projectReturnAddress(
      letter.sender,
      letter.addressField.endorsementZone.returnAddress,
    );
    const budget = activeReturnAddress !== "" ? maxTotalLines - 1 : maxTotalLines;
    // Never block deletion down from 5 lines when auto return address is temporarily suppressed.
    const allowedLines =
      prevVisualLines > budget
        ? Math.min(maxTotalLines, prevVisualLines)
        : budget;

    const nextLines = parseEndorsementsText(nextRaw);
    const nextVisualLines = this.#countVisualLines(nextLines);

    if (nextVisualLines <= allowedLines) {
      this.#lastValidRaw = nextRaw;
      this.#notice = null;
      this.#commitEndorsements(nextLines);
      return;
    }

    const isAppendOrEmpty = prevRaw === "" || nextRaw.startsWith(prevRaw);
    const acceptedRaw = isAppendOrEmpty
      ? findLongestFittingPrefix(
          nextRaw,
          Array.from(prevRaw).length,
          (prefix) =>
            this.#countVisualLines(parseEndorsementsText(prefix)) <=
            allowedLines,
        ).replace(/\n+$/, "")
      : prevRaw;

    textarea.value = acceptedRaw;
    this.#lastValidRaw = acceptedRaw;
    this.#notice = {
      tone: "danger",
      text:
        budget < maxTotalLines
          ? "Maximal 5 Zeilen in der Zusatz- und Vermerkzone erreicht (4 Zeilen neben der Rücksendeangabe). Weitere Eingaben wurden nicht übernommen."
          : "Maximal 5 Zeilen in der Zusatz- und Vermerkzone erreicht. Weitere Eingaben wurden nicht übernommen.",
    };

    this.#commitEndorsements(parseEndorsementsText(acceptedRaw));
  }

  /** @param {string[]} lines */
  #commitEndorsements(lines) {
    if (!this.#store) {
      return;
    }

    const currentLines =
      this.#store.getLetter().addressField.endorsementZone.endorsements;
    if (stringArraysEqual(currentLines, lines)) {
      updateInlineNotice(this.#noticeEl, this.#notice);
      return;
    }

    this.#store.updateLetter((current) => ({
      ...current,
      addressField: {
        ...current.addressField,
        endorsementZone: {
          ...current.addressField.endorsementZone,
          endorsements: lines,
        },
      },
    }));
  }

  /** @param {Letter} letter */
  #syncFromLetter(letter) {
    if (this.#textarea) {
      const projectedStore = projectEndorsements(
        letter.addressField.endorsementZone.endorsements,
      );
      const projectedDom = parseEndorsementsText(this.#textarea.value);
      if (!stringArraysEqual(projectedStore, projectedDom)) {
        const joined = projectedStore.join("\n");
        this.#textarea.value = joined;
        this.#lastValidRaw = joined;
      }
    }

    updateInlineNotice(this.#noticeEl, this.#notice);
  }

  /**
   * @param {readonly string[]} lines
   * @returns {number}
   */
  #countVisualLines(lines) {
    const projected = projectEndorsements(lines);
    if (!this.#sheet) {
      return projected.length;
    }
    return this.#sheet.countEndorsementVisualLines(projected);
  }
}

export function registerEndorsementsField() {
  if (!customElements.get("endorsements-field")) {
    customElements.define("endorsements-field", EndorsementsField);
  }
}
