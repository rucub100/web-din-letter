// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  normalizeLineEndings,
  parseEndorsementsText,
  projectEndorsements,
  projectReturnAddress,
} from "../letter/normalize.js";
import {
  applyCappedTextEdit,
  createLineCounter,
  isPlainEnterKey,
  LimitFeedbackController,
  setControlLimitState,
  stringArraysEqual,
  trimTrailingNewlines,
  updateLineCounter,
  wouldEnterExceedLineCap,
} from "./capacity-guard.js";
import { createTextareaField } from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */

/**
 * Atomic Light-DOM control for DOM-006 (`Zusätze und Vermerke`) enforcing
 * the 5-visual-line total capacity cap (4 when a return address renders; REQ-007).
 */
export class EndorsementsField extends LetterElement {
  /** @type {string} */
  #lastValidRaw = "";

  /** @type {HTMLTextAreaElement | null} */
  #textarea = null;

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
    const counter = createLineCounter("endorsements");
    const feedback = new LimitFeedbackController("endorsements", "endorsementZone");
    const { wrapper, textarea } = createTextareaField({
      id: "endorsements-input",
      label: "Zusätze und Vermerke",
      rows: 4,
      placeholder: "z. B. Einschreiben\nPersönlich",
      headerEnd: counter,
      onInput: (el) => this.#handleInput(el),
      onKeyDown: (event, el) => this.#handleKeyDown(event, el),
      onBlur: (el) => {
        this.#lastValidRaw = trimTrailingNewlines(el);
      },
    });
    wrapper.append(feedback.element);

    this.#textarea = textarea;
    this.#counterEl = counter;
    this.#feedback = feedback;
    this.replaceChildren(wrapper);
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    if (this.#textarea) {
      const projectedStore = projectEndorsements(
        letter.addressField.endorsementZone.endorsements,
      );
      if (!stringArraysEqual(projectedStore, parseEndorsementsText(this.#textarea.value))) {
        const joined = projectedStore.join("\n");
        this.#textarea.value = joined;
        this.#lastValidRaw = joined;
      }
    }

    this.#feedback?.render();
    setControlLimitState(
      this.#textarea,
      Boolean(this.#feedback?.active),
      this.#feedback?.element.id,
    );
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
  #handleKeyDown(event, textarea) {
    if (!isPlainEnterKey(event) || !this.store) return;

    const letter = this.store.getLetter();
    const { budget, allowedLines } = this.#getLineBudget(letter);
    const wouldOverflow = wouldEnterExceedLineCap(
      textarea,
      (raw) => this.#countVisualLines(parseEndorsementsText(raw)),
      allowedLines,
    );
    if (wouldOverflow) {
      event.preventDefault();
      this.#showLimitFeedback(letter, budget, false);
    }
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleInput(textarea) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const { budget, allowedLines } = this.#getLineBudget(letter);

    applyCappedTextEdit({
      control: textarea,
      prevRaw: this.#lastValidRaw,
      nextRaw: normalizeLineEndings(textarea.value),
      fits: (raw) => this.#countVisualLines(parseEndorsementsText(raw)) <= allowedLines,
      trimAccepted: (raw) => raw.replace(/\n+$/, ""),
      onAccept: (accepted) => {
        this.#lastValidRaw = accepted;
        this.#feedback?.clear();
        this.#commitEndorsements(parseEndorsementsText(accepted));
      },
      onReject: (accepted, wasTrimmed) => {
        this.#lastValidRaw = accepted;
        this.#showLimitFeedback(letter, budget, wasTrimmed);
        this.#commitEndorsements(parseEndorsementsText(accepted));
      },
    });
  }

  /**
   * @param {Letter} letter
   * @returns {{ maxTotalLines: number, budget: number, allowedLines: number }}
   */
  #getLineBudget(letter) {
    const maxTotalLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;
    const { returnAddress, endorsements } = letter.addressField.endorsementZone;
    const budget =
      projectReturnAddress(letter.sender, returnAddress) !== ""
        ? maxTotalLines - 1
        : maxTotalLines;
    const prevVisualLines = this.#countVisualLines(projectEndorsements(endorsements));
    // Never block deletion down from 5 lines when auto return address is temporarily suppressed.
    const allowedLines =
      prevVisualLines > budget ? Math.min(maxTotalLines, prevVisualLines) : budget;
    return { maxTotalLines, budget, allowedLines };
  }

  /**
   * @param {Letter} letter
   * @param {number} budget
   * @param {boolean} wasTrimmed
   */
  #showLimitFeedback(letter, budget, wasTrimmed) {
    const baseText =
      budget < TYPOGRAPHY_RULES.endorsementZone.maxLines
        ? "Maximal 5 Zeilen in der Zusatz- und Vermerkzone erreicht (4 Zeilen neben der Rücksendeangabe)."
        : "Maximal 5 Zeilen in der Zusatz- und Vermerkzone erreicht.";
    const suffix = wasTrimmed
      ? " Der eingefügte Text wurde gekürzt."
      : " Weitere Eingaben wurden nicht übernommen.";

    this.#feedback?.show(this.#textarea, `${baseText}${suffix}`, this.sheet);
    this.#updateCounter(letter);
  }

  /** @param {string[]} lines */
  #commitEndorsements(lines) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    if (stringArraysEqual(letter.addressField.endorsementZone.endorsements, lines)) {
      this.#feedback?.render();
      this.#updateCounter(letter);
      return;
    }

    this.store.updateLetter((current) => ({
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
  #updateCounter(letter) {
    const { maxTotalLines, budget } = this.#getLineBudget(letter);
    const used = this.#countVisualLines(letter.addressField.endorsementZone.endorsements);

    updateLineCounter(this.#counterEl, used, budget, {
      tone: this.#feedback?.active ? "danger" : used >= budget ? "warning" : "neutral",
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
    return this.sheet
      ? this.sheet.countEndorsementVisualLines(projected)
      : projected.length;
  }
}
