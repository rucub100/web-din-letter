// @ts-check

import { normalizeLineEndings } from "../letter/normalize.js";
import { el } from "./dom.js";
import { supportsTextSelection, syncControlValue } from "./form-fields.js";

/** @typedef {{ tone: 'warning' | 'danger', text: string }} InlineNotice */
/** @typedef {'neutral' | 'warning' | 'danger'} CounterTone */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./letter-sheet.js').SheetZoneName} SheetZoneName */

/**
 * @param {readonly string[]} left
 * @param {readonly string[]} right
 * @returns {boolean}
 */
export function stringArraysEqual(left, right) {
  return (
    left.length === right.length &&
    left.every((item, index) => item === right[index])
  );
}

/**
 * Finds the longest Unicode-safe prefix of `candidate` (at least `minCodePoints`)
 * satisfying `predicate`.
 *
 * @param {string} candidate
 * @param {number} minCodePoints
 * @param {(prefix: string) => boolean} predicate
 * @returns {string}
 */
export function findLongestFittingPrefix(candidate, minCodePoints, predicate) {
  const chars = Array.from(candidate);
  let low = Math.max(0, Math.min(minCodePoints, chars.length));
  let high = chars.length;

  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (predicate(chars.slice(0, mid).join(""))) low = mid;
    else high = mid - 1;
  }

  return chars.slice(0, low).join("");
}

/**
 * Resolves an overflowing text edit: binary-searches the longest fitting prefix
 * on bulk appends/pastes, or reverts to `prevRaw` on single-character / mid-string edits.
 *
 * @param {string} prevRaw
 * @param {string} nextRaw
 * @param {(candidate: string) => boolean} fitsPredicate
 * @returns {string}
 */
export function resolveCappedTextEdit(prevRaw, nextRaw, fitsPredicate) {
  const prevLen = Array.from(prevRaw).length;
  const nextLen = Array.from(nextRaw).length;
  const isBulkAppend =
    prevRaw === "" || (nextRaw.startsWith(prevRaw) && nextLen - prevLen > 1);
  return isBulkAppend
    ? findLongestFittingPrefix(nextRaw, prevLen, fitsPredicate)
    : prevRaw;
}

/**
 * Restores a text control's value and caret position when an edit is capped or rejected.
 *
 * @param {HTMLInputElement | HTMLTextAreaElement} control
 * @param {string} prevRaw
 * @param {string} nextRaw
 * @param {string} acceptedRaw
 */
export function restoreControlValueWithCaret(control, prevRaw, nextRaw, acceptedRaw) {
  const selectable = supportsTextSelection(control);
  const cursorAfter = selectable
    ? (control.selectionStart ?? nextRaw.length)
    : nextRaw.length;
  control.value = acceptedRaw;

  if (!selectable || document.activeElement !== control) return;

  let nextCaret = acceptedRaw.length;
  if (acceptedRaw === prevRaw) {
    const insertedLength = Math.max(0, nextRaw.length - prevRaw.length);
    nextCaret = Math.max(0, Math.min(prevRaw.length, cursorAfter - insertedLength));
  }
  control.setSelectionRange(nextCaret, nextCaret);
}

/**
 * Runs a standard capped text edit transaction: accepts if within capacity,
 * otherwise caps bulk appends or reverts single-character edits while preserving caret.
 *
 * @param {{
 *   control: HTMLInputElement | HTMLTextAreaElement,
 *   prevRaw: string,
 *   nextRaw: string,
 *   fits: (candidate: string) => boolean,
 *   trimAccepted?: (accepted: string) => string,
 *   onAccept: (accepted: string) => void,
 *   onReject: (accepted: string, wasTrimmed: boolean) => void,
 * }} config
 */
export function applyCappedTextEdit(config) {
  const { control, prevRaw, nextRaw, fits, trimAccepted, onAccept, onReject } = config;
  if (nextRaw === prevRaw) {
    syncControlValue(control, nextRaw);
    return;
  }
  if (fits(nextRaw)) {
    syncControlValue(control, nextRaw);
    onAccept(nextRaw);
    return;
  }

  let accepted = resolveCappedTextEdit(prevRaw, nextRaw, fits);
  if (trimAccepted && accepted !== prevRaw) {
    accepted = trimAccepted(accepted);
  }
  restoreControlValueWithCaret(control, prevRaw, nextRaw, accepted);
  onReject(accepted, accepted !== prevRaw);
}

/**
 * @param {KeyboardEvent} event
 * @returns {boolean}
 */
export function isPlainEnterKey(event) {
  return (
    event.key === "Enter" && !event.ctrlKey && !event.metaKey && !event.altKey
  );
}

/**
 * Strips dangling trailing newlines on blur from a capped `<textarea>`.
 *
 * @param {HTMLTextAreaElement} textarea
 * @returns {string}
 */
export function trimTrailingNewlines(textarea) {
  const trimmed = normalizeLineEndings(textarea.value).replace(/\n+$/, "");
  syncControlValue(textarea, trimmed);
  return trimmed;
}

/**
 * Determines whether pressing `Enter` in a capped `<textarea>` would exceed
 * `allowedLines` (either by splitting a line past the cap or opening an unusable empty line).
 *
 * @param {HTMLTextAreaElement} textarea
 * @param {(candidateRaw: string) => number} countVisualLines
 * @param {number} allowedLines
 * @returns {boolean}
 */
export function wouldEnterExceedLineCap(textarea, countVisualLines, allowedLines) {
  const value = textarea.value;
  const start = textarea.selectionStart ?? value.length;
  const end = textarea.selectionEnd ?? value.length;
  const before = value.slice(0, start);
  const after = value.slice(end);

  if (countVisualLines(`${before}\n${after}`) > allowedLines) return true;

  const currentLineBefore = before.slice(before.lastIndexOf("\n") + 1);
  const afterLineEnd = after.indexOf("\n");
  const currentLineAfter = afterLineEnd === -1 ? after : after.slice(0, afterLineEnd);

  return (
    (currentLineBefore.trim() === "" || currentLineAfter.trim() === "") &&
    countVisualLines(`${before}\nX${after}`) > allowedLines
  );
}

/**
 * Marks or clears an input's capacity-limit error state and ARIA linkage.
 *
 * @param {HTMLInputElement | HTMLTextAreaElement | null} control
 * @param {boolean} isLimit
 * @param {string} [describedById]
 */
export function setControlLimitState(control, isLimit, describedById) {
  if (!control) return;
  control.classList.toggle("form-control--limit", isLimit);
  if (isLimit) {
    control.setAttribute("aria-invalid", "true");
    if (describedById) control.setAttribute("aria-describedby", describedById);
  } else {
    control.removeAttribute("aria-invalid");
    control.removeAttribute("aria-describedby");
    control.classList.remove("form-control--shake");
  }
}

/**
 * Triggers a brief peripheral-vision shake nudge on a blocked control.
 *
 * @param {HTMLInputElement | HTMLTextAreaElement | null} control
 */
export function triggerControlShake(control) {
  if (!control) return;
  control.classList.remove("form-control--shake");
  void control.offsetWidth;
  control.classList.add("form-control--shake");
  control.addEventListener(
    "animationend",
    () => control.classList.remove("form-control--shake"),
    { once: true },
  );
}

/**
 * Creates a polite live-region paragraph for inline German capacity notices.
 *
 * @param {string} noticeKey
 * @returns {HTMLParagraphElement}
 */
export function createInlineNotice(noticeKey) {
  return el("p", {
    id: `notice-${noticeKey}`,
    className: "form-notice",
    dataset: { notice: noticeKey },
    attrs: { role: "status", "aria-live": "polite" },
  });
}

/**
 * Updates an inline notice element's text and semantic tone.
 *
 * @param {HTMLParagraphElement | null} element
 * @param {InlineNotice | null} notice
 */
export function updateInlineNotice(element, notice) {
  if (!element) return;
  element.textContent = notice ? notice.text : "";
  element.className = notice ? `form-notice form-notice--${notice.tone}` : "form-notice";
}

/**
 * Creates a compact live capacity indicator (e.g. `"2 / 6 Zeilen"`).
 *
 * @param {string} counterKey
 * @returns {HTMLSpanElement}
 */
export function createLineCounter(counterKey) {
  return el("span", { className: "form-counter", dataset: { counter: counterKey } });
}

/**
 * Updates a capacity counter badge's text, tone, and optional tooltip.
 *
 * @param {HTMLSpanElement | null} element
 * @param {string} text
 * @param {{ tone?: CounterTone, title?: string }} [options]
 */
export function updateCapacityCounter(element, text, options = {}) {
  if (!element) return;
  const tone = options.tone ?? "neutral";
  element.textContent = text;
  element.className =
    tone === "neutral" ? "form-counter" : `form-counter form-counter--${tone}`;
  if (options.title) element.title = options.title;
  else element.removeAttribute("title");
}

/**
 * Updates a line counter element's text, tone, and optional tooltip.
 *
 * @param {HTMLSpanElement | null} element
 * @param {number} used
 * @param {number} max
 * @param {{ tone?: CounterTone, title?: string }} [options]
 */
export function updateLineCounter(element, used, max, options = {}) {
  const tone = options.tone ?? (used >= max ? "warning" : "neutral");
  updateCapacityCounter(element, `${used} / ${max} Zeilen`, { ...options, tone });
}

/**
 * Coordinates contextual inline limit notices, `aria-invalid` linkage, shake
 * nudges, and preview-zone pulsing across single- or multi-field capped groups.
 */
export class LimitFeedbackController {
  /** @type {HTMLParagraphElement} */
  element;

  /** @type {SheetZoneName} */
  #zoneName;

  /** @type {InlineNotice | null} */
  #notice = null;

  /** @type {HTMLInputElement | HTMLTextAreaElement | null} */
  #control = null;

  /** @type {Map<string, HTMLElement>} */
  #anchors = new Map();

  /**
   * @param {string} noticeKey
   * @param {SheetZoneName} zoneName
   */
  constructor(noticeKey, zoneName) {
    this.element = createInlineNotice(noticeKey);
    this.#zoneName = zoneName;
  }

  /** @returns {boolean} */
  get active() {
    return this.#notice !== null;
  }

  /** @returns {InlineNotice | null} */
  get notice() {
    return this.#notice;
  }

  /**
   * Registers the element directly above where the notice should move for `key`.
   *
   * @param {string} key
   * @param {HTMLElement} anchor
   */
  setAnchor(key, anchor) {
    this.#anchors.set(key, anchor);
  }

  /**
   * Displays a danger limit notice, moves it beneath `anchorKey` (if registered),
   * marks `control` invalid, shakes it, and pulses the corresponding A4 zone.
   *
   * @param {HTMLInputElement | HTMLTextAreaElement | null} control
   * @param {string} text
   * @param {LetterSheet | null} sheet
   * @param {string} [anchorKey]
   * @param {SheetZoneName} [zoneNameOverride]
   */
  show(control, text, sheet, anchorKey, zoneNameOverride) {
    if (this.#control && this.#control !== control) {
      setControlLimitState(this.#control, false);
    }
    if (anchorKey) {
      const anchor = this.#anchors.get(anchorKey);
      if (anchor && anchor.nextElementSibling !== this.element) {
        anchor.after(this.element);
      }
    }
    this.#control = control;
    this.#notice = { tone: "danger", text };
    updateInlineNotice(this.element, this.#notice);
    setControlLimitState(control, true, this.element.id);
    triggerControlShake(control);
    sheet?.pulseZoneLimit(zoneNameOverride ?? this.#zoneName);
  }

  /**
   * Sets a transient notice without targeting a specific text input (e.g. blocked radio switch).
   *
   * @param {InlineNotice | null} notice
   */
  setNotice(notice) {
    this.#notice = notice;
    if (!notice && this.#control) {
      setControlLimitState(this.#control, false);
      this.#control = null;
    }
  }

  clear() {
    this.setNotice(null);
  }

  /** @param {InlineNotice | null} [overrideNotice] */
  render(overrideNotice) {
    updateInlineNotice(
      this.element,
      overrideNotice !== undefined ? overrideNotice : this.#notice,
    );
  }
}
