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
  createLineCounter,
  createTextareaField,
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
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./form-controls.js').InlineNotice} InlineNotice */

/**
 * Atomic Light-DOM control for DOM-006 (`Zusätze und Vermerke`) enforcing
 * the 5-visual-line total capacity cap (4 when a return address renders; REQ-007),
 * with proactive visual-line counter, Enter-at-cap prevention, caret preservation,
 * and immediate peripheral-vision feedback.
 */
export class EndorsementsField extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {boolean} */
  #fontsWatchStarted = false;

  /** @type {string} */
  #lastValidRaw = "";

  /** @type {InlineNotice | null} */
  #notice = null;

  /** @type {HTMLTextAreaElement | null} */
  #textarea = null;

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
    const counter = createLineCounter("endorsements");
    const { wrapper, textarea } = createTextareaField({
      id: "endorsements-input",
      label: "Zusätze und Vermerke",
      rows: 4,
      placeholder: "z. B. Einschreiben\nPersönlich",
      headerEnd: counter,
      onInput: (el) => this.#handleInput(el),
      onKeyDown: (event, el) => this.#handleKeyDown(event, el),
      onBlur: (el) => this.#handleBlur(el),
    });
    const notice = createInlineNotice("endorsements");
    wrapper.append(notice);

    this.#textarea = textarea;
    this.#counterEl = counter;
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

  /**
   * @param {KeyboardEvent} event
   * @param {HTMLTextAreaElement} textarea
   */
  #handleKeyDown(event, textarea) {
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
    const { budget, allowedLines } = this.#getLineBudget(letter);

    if (
      wouldEnterExceedLineCap(
        textarea,
        (candidateRaw) =>
          this.#countVisualLines(parseEndorsementsText(candidateRaw)),
        allowedLines,
      )
    ) {
      event.preventDefault();
      this.#showLimitFeedback(letter, budget, false);
    }
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleBlur(textarea) {
    const trimmed = normalizeLineEndings(textarea.value).replace(/\n+$/, "");
    if (trimmed !== textarea.value) {
      textarea.value = trimmed;
    }
    this.#lastValidRaw = trimmed;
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

    const { budget, allowedLines } = this.#getLineBudget(letter);
    const nextLines = parseEndorsementsText(nextRaw);
    const nextVisualLines = this.#countVisualLines(nextLines);

    if (nextVisualLines <= allowedLines) {
      this.#lastValidRaw = nextRaw;
      this.#clearLimitFeedback();
      this.#commitEndorsements(nextLines);
      return;
    }

    const prevLen = Array.from(prevRaw).length;
    const nextLen = Array.from(nextRaw).length;
    const isBulkAppend =
      prevRaw === "" || (nextRaw.startsWith(prevRaw) && nextLen - prevLen > 1);

    const acceptedRaw = isBulkAppend
      ? findLongestFittingPrefix(
          nextRaw,
          prevLen,
          (prefix) =>
            this.#countVisualLines(parseEndorsementsText(prefix)) <=
            allowedLines,
        ).replace(/\n+$/, "")
      : prevRaw;

    restoreControlValueWithCaret(textarea, prevRaw, nextRaw, acceptedRaw);
    this.#lastValidRaw = acceptedRaw;
    this.#showLimitFeedback(letter, budget, acceptedRaw !== prevRaw);
    this.#commitEndorsements(parseEndorsementsText(acceptedRaw));
  }

  /**
   * @param {Letter} letter
   * @returns {{ maxTotalLines: number, budget: number, allowedLines: number }}
   */
  #getLineBudget(letter) {
    const maxTotalLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;
    const activeReturnAddress = projectReturnAddress(
      letter.sender,
      letter.addressField.endorsementZone.returnAddress,
    );
    const budget = activeReturnAddress !== "" ? maxTotalLines - 1 : maxTotalLines;
    const prevLines = projectEndorsements(
      letter.addressField.endorsementZone.endorsements,
    );
    const prevVisualLines = this.#countVisualLines(prevLines);
    // Never block deletion down from 5 lines when auto return address is temporarily suppressed.
    const allowedLines =
      prevVisualLines > budget
        ? Math.min(maxTotalLines, prevVisualLines)
        : budget;

    return { maxTotalLines, budget, allowedLines };
  }

  /**
   * @param {Letter} letter
   * @param {number} budget
   * @param {boolean} wasTrimmed
   */
  #showLimitFeedback(letter, budget, wasTrimmed) {
    const maxTotalLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;
    const baseText =
      budget < maxTotalLines
        ? "Maximal 5 Zeilen in der Zusatz- und Vermerkzone erreicht (4 Zeilen neben der Rücksendeangabe)."
        : "Maximal 5 Zeilen in der Zusatz- und Vermerkzone erreicht.";
    const suffix = wasTrimmed
      ? " Der eingefügte Text wurde gekürzt."
      : " Weitere Eingaben wurden nicht übernommen.";

    this.#notice = {
      tone: "danger",
      text: `${baseText}${suffix}`,
    };

    updateInlineNotice(this.#noticeEl, this.#notice);
    setControlLimitState(this.#textarea, true, this.#noticeEl?.id);
    triggerControlShake(this.#textarea);
    this.#sheet?.pulseZoneLimit("endorsementZone");
    this.#updateCounter(letter);
  }

  #clearLimitFeedback() {
    this.#notice = null;
    setControlLimitState(this.#textarea, false);
  }

  /** @param {string[]} lines */
  #commitEndorsements(lines) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const currentLines = letter.addressField.endorsementZone.endorsements;
    if (stringArraysEqual(currentLines, lines)) {
      updateInlineNotice(this.#noticeEl, this.#notice);
      this.#updateCounter(letter);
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
    setControlLimitState(
      this.#textarea,
      this.#notice !== null,
      this.#noticeEl?.id,
    );
    this.#updateCounter(letter);
  }

  /** @param {Letter} letter */
  #updateCounter(letter) {
    const maxTotalLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;
    const activeReturnAddress = projectReturnAddress(
      letter.sender,
      letter.addressField.endorsementZone.returnAddress,
    );
    const budget = activeReturnAddress !== "" ? maxTotalLines - 1 : maxTotalLines;
    const used = this.#countVisualLines(
      letter.addressField.endorsementZone.endorsements,
    );

    updateLineCounter(this.#counterEl, used, budget, {
      tone:
        this.#notice !== null
          ? "danger"
          : used >= budget
            ? "warning"
            : "neutral",
      title:
        budget < maxTotalLines
          ? "Maximal 5 Zeilen in der Zusatz- und Vermerkzone (davon 1 Zeile für die Rücksendeangabe)"
          : "Maximal 5 Zeilen in der Zusatz- und Vermerkzone",
    });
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
