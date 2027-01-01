// @ts-check

import {
  normalizeLineEndings,
  sanitizeSingleLine,
} from "../letter/normalize.js";

/** @typedef {{ tone: 'warning' | 'danger', text: string }} InlineNotice */
/** @typedef {'neutral' | 'warning' | 'danger'} CounterTone */
/** @typedef {'text' | 'tel' | 'email'} SingleLineInputType */

/**
 * Input types supporting `selectionStart`, `setRangeText`, and `setSelectionRange`
 * per the HTML Living Standard (`email` and `date` throw `InvalidStateError`).
 */
const SELECTABLE_INPUT_TYPES = new Set([
  "text",
  "search",
  "tel",
  "url",
  "password",
]);

/**
 * @param {HTMLInputElement | HTMLTextAreaElement} control
 * @returns {boolean}
 */
export function supportsTextSelection(control) {
  return (
    control instanceof HTMLTextAreaElement ||
    SELECTABLE_INPUT_TYPES.has(control.type)
  );
}

/**
 * @typedef {Object} SegmentedOption
 * @property {string} value
 * @property {string} label
 * @property {string} [ariaLabel]
 */

/**
 * Normalizes pasted clipboard text for single-line `<input>` controls so
 * multi-line pastes collapse line breaks to single spaces (REQ-013).
 * Safely supports non-selectable input types such as `email`.
 *
 * @param {ClipboardEvent} event
 * @param {HTMLInputElement} input
 */
export function handleSingleLinePaste(event, input) {
  const plainText = event.clipboardData?.getData("text/plain");
  if (plainText === undefined) {
    return;
  }

  event.preventDefault();
  const sanitized = sanitizeSingleLine(plainText);
  if (supportsTextSelection(input)) {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.setRangeText(sanitized, start, end, "end");
  } else {
    input.value = `${input.value}${sanitized}`;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Normalizes pasted clipboard text for multi-line `<textarea>` controls to
 * plain UTF-8 text with normalized `\n` line endings (REQ-013).
 *
 * @param {ClipboardEvent} event
 * @param {HTMLTextAreaElement} textarea
 */
export function handleMultiLinePaste(event, textarea) {
  const plainText = event.clipboardData?.getData("text/plain");
  if (plainText === undefined) {
    return;
  }

  event.preventDefault();
  const normalized = normalizeLineEndings(plainText);
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? textarea.value.length;
  textarea.setRangeText(normalized, start, end, "end");
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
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
    if (predicate(chars.slice(0, mid).join(""))) {
      low = mid;
    } else {
      high = mid - 1;
    }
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
 * @param {readonly string[]} left
 * @param {readonly string[]} right
 * @returns {boolean}
 */
export function stringArraysEqual(left, right) {
  if (left.length !== right.length) {
    return false;
  }
  for (let i = 0; i < left.length; i += 1) {
    if (left[i] !== right[i]) {
      return false;
    }
  }
  return true;
}

/**
 * Builds a labeled single-line text, telephone, or email field with plain-text paste normalization.
 *
 * @param {{
 *   id: string,
 *   label: string,
 *   type?: SingleLineInputType,
 *   placeholder?: string,
 *   readOnly?: boolean,
 *   srOnlyLabel?: boolean,
 *   onInput?: (input: HTMLInputElement) => void,
 * }} config
 * @returns {{ wrapper: HTMLDivElement, input: HTMLInputElement }}
 */
export function createTextField(config) {
  const wrapper = document.createElement("div");
  wrapper.className = "form-field";

  const label = document.createElement("label");
  label.className = config.srOnlyLabel ? "sr-only" : "form-field__label";
  label.htmlFor = config.id;
  label.textContent = config.label;

  const input = document.createElement("input");
  input.id = config.id;
  input.type = config.type ?? "text";
  input.className = config.readOnly
    ? "form-input form-input--readonly"
    : "form-input";
  if (config.readOnly) {
    input.readOnly = true;
  }
  if (config.placeholder) {
    input.placeholder = config.placeholder;
  }
  if (!config.readOnly) {
    input.addEventListener("paste", (event) =>
      handleSingleLinePaste(event, input),
    );
  }
  if (config.onInput) {
    const onInput = config.onInput;
    input.addEventListener("input", () => onInput(input));
  }

  wrapper.append(label, input);
  return { wrapper, input };
}

/**
 * Builds a labeled native ISO 8601 `<input type="date">` field (REQ-009, DES-002).
 *
 * @param {{
 *   id: string,
 *   label: string,
 *   onInput: (input: HTMLInputElement) => void,
 *   onBlur?: (input: HTMLInputElement) => void,
 * }} config
 * @returns {{ wrapper: HTMLDivElement, input: HTMLInputElement }}
 */
export function createDateField(config) {
  const wrapper = document.createElement("div");
  wrapper.className = "form-field";

  const label = document.createElement("label");
  label.className = "form-field__label";
  label.htmlFor = config.id;
  label.textContent = config.label;

  const input = document.createElement("input");
  input.id = config.id;
  input.type = "date";
  input.className = "form-input";
  input.addEventListener("input", () => config.onInput(input));
  input.addEventListener("change", () => config.onInput(input));
  if (config.onBlur) {
    const onBlur = config.onBlur;
    input.addEventListener("blur", () => onBlur(input));
  }

  wrapper.append(label, input);
  return { wrapper, input };
}

/**
 * Builds a labeled plain-text `<textarea>` field with optional header accessory (e.g. line counter).
 *
 * @param {{
 *   id: string,
 *   label: string,
 *   rows?: number,
 *   placeholder?: string,
 *   headerEnd?: HTMLElement,
 *   onInput: (textarea: HTMLTextAreaElement) => void,
 *   onKeyDown?: (event: KeyboardEvent, textarea: HTMLTextAreaElement) => void,
 *   onBlur?: (textarea: HTMLTextAreaElement) => void,
 * }} config
 * @returns {{ wrapper: HTMLDivElement, textarea: HTMLTextAreaElement }}
 */
export function createTextareaField(config) {
  const wrapper = document.createElement("div");
  wrapper.className = "form-field";

  const label = document.createElement("label");
  label.className = "form-field__label";
  label.htmlFor = config.id;
  label.textContent = config.label;

  const textarea = document.createElement("textarea");
  textarea.id = config.id;
  textarea.className = "form-textarea";
  textarea.rows = config.rows ?? 4;
  if (config.placeholder) {
    textarea.placeholder = config.placeholder;
  }
  textarea.addEventListener("paste", (event) =>
    handleMultiLinePaste(event, textarea),
  );
  textarea.addEventListener("input", () => config.onInput(textarea));
  if (config.onKeyDown) {
    const onKeyDown = config.onKeyDown;
    textarea.addEventListener("keydown", (event) => onKeyDown(event, textarea));
  }
  if (config.onBlur) {
    const onBlur = config.onBlur;
    textarea.addEventListener("blur", () => onBlur(textarea));
  }

  if (config.headerEnd) {
    const header = document.createElement("div");
    header.className = "form-field__header";
    header.append(label, config.headerEnd);
    wrapper.append(header, textarea);
  } else {
    wrapper.append(label, textarea);
  }

  return { wrapper, textarea };
}

/**
 * Builds an accessible segmented radio group styled as a pill toggle.
 *
 * @template {string} T
 * @param {{
 *   name: string,
 *   idPrefix: string,
 *   labelledBy: string,
 *   options: readonly (SegmentedOption & { value: T })[],
 *   compact?: boolean,
 *   onChange: (value: T) => void,
 * }} config
 * @returns {{ group: HTMLDivElement, radios: Map<T, HTMLInputElement> }}
 */
export function createSegmentedControl(config) {
  const group = document.createElement("div");
  group.className = config.compact
    ? "segmented-control segmented-control--compact"
    : "segmented-control";
  group.setAttribute("role", "radiogroup");
  group.setAttribute("aria-labelledby", config.labelledBy);

  /** @type {Map<T, HTMLInputElement>} */
  const radios = new Map();

  for (let index = 0; index < config.options.length; index += 1) {
    const option = config.options[index];
    if (!option) {
      continue;
    }
    const item = document.createElement("span");
    item.className = "segmented-control__item";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = config.name;
    radio.id = `${config.idPrefix}-${index}`;
    radio.value = option.value;
    radio.className = "segmented-control__input";
    radio.addEventListener("change", () => {
      if (radio.checked) {
        config.onChange(option.value);
      }
    });

    const optionLabel = document.createElement("label");
    optionLabel.className = "segmented-control__option";
    optionLabel.htmlFor = radio.id;

    if (option.ariaLabel) {
      const visibleGlyph = document.createElement("span");
      visibleGlyph.setAttribute("aria-hidden", "true");
      visibleGlyph.textContent = option.label;

      const srLabel = document.createElement("span");
      srLabel.className = "sr-only";
      srLabel.textContent = option.ariaLabel;

      optionLabel.append(visibleGlyph, srLabel);
    } else {
      optionLabel.textContent = option.label;
    }

    radios.set(option.value, radio);
    item.append(radio, optionLabel);
    group.append(item);
  }

  return { group, radios };
}

/**
 * Creates a polite live-region paragraph for inline German capacity/warning notices.
 *
 * @param {string} noticeKey
 * @returns {HTMLParagraphElement}
 */
export function createInlineNotice(noticeKey) {
  const notice = document.createElement("p");
  notice.id = `notice-${noticeKey}`;
  notice.className = "form-notice";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
  notice.dataset["notice"] = noticeKey;
  return notice;
}

/**
 * Updates an inline notice element's text and semantic tone.
 *
 * @param {HTMLParagraphElement | null} element
 * @param {InlineNotice | null} notice
 */
export function updateInlineNotice(element, notice) {
  if (!element) {
    return;
  }
  if (!notice) {
    element.textContent = "";
    element.className = "form-notice";
    return;
  }
  element.textContent = notice.text;
  element.className = `form-notice form-notice--${notice.tone}`;
}

/**
 * Creates a compact live capacity indicator (e.g. `"2 / 6 Zeilen"`).
 *
 * @param {string} counterKey
 * @returns {HTMLSpanElement}
 */
export function createLineCounter(counterKey) {
  const counter = document.createElement("span");
  counter.className = "form-counter";
  counter.dataset["counter"] = counterKey;
  return counter;
}

/**
 * Updates a capacity counter badge's text, tone, and optional tooltip.
 *
 * @param {HTMLSpanElement | null} element
 * @param {string} text
 * @param {{ tone?: CounterTone, title?: string }} [options]
 */
export function updateCapacityCounter(element, text, options = {}) {
  if (!element) {
    return;
  }
  const tone = options.tone ?? "neutral";
  element.textContent = text;
  element.className =
    tone === "neutral" ? "form-counter" : `form-counter form-counter--${tone}`;
  if (options.title) {
    element.title = options.title;
  } else {
    element.removeAttribute("title");
  }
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
  updateCapacityCounter(element, `${used} / ${max} Zeilen`, {
    ...options,
    tone,
  });
}

/**
 * Restores a text control's value and caret position without jumping the cursor
 * to the end when a mid-string or single-keystroke edit is rejected.
 * Safely skips `setSelectionRange` on input types that do not support selection (e.g. `email`).
 *
 * @param {HTMLInputElement | HTMLTextAreaElement} control
 * @param {string} prevRaw
 * @param {string} nextRaw
 * @param {string} acceptedRaw
 */
export function restoreControlValueWithCaret(
  control,
  prevRaw,
  nextRaw,
  acceptedRaw,
) {
  const selectable = supportsTextSelection(control);
  const cursorAfter = selectable
    ? (control.selectionStart ?? nextRaw.length)
    : nextRaw.length;
  control.value = acceptedRaw;

  if (!selectable || document.activeElement !== control) {
    return;
  }

  let nextCaret = acceptedRaw.length;
  if (acceptedRaw === prevRaw) {
    const insertedLength = Math.max(0, nextRaw.length - prevRaw.length);
    nextCaret = Math.max(
      0,
      Math.min(prevRaw.length, cursorAfter - insertedLength),
    );
  }
  control.setSelectionRange(nextCaret, nextCaret);
}

/**
 * Marks or clears an input's capacity-limit error state and ARIA linkage.
 *
 * @param {HTMLInputElement | HTMLTextAreaElement | null} control
 * @param {boolean} isLimit
 * @param {string} [describedById]
 */
export function setControlLimitState(control, isLimit, describedById) {
  if (!control) {
    return;
  }
  control.classList.toggle("form-control--limit", isLimit);
  if (isLimit) {
    control.setAttribute("aria-invalid", "true");
    if (describedById) {
      control.setAttribute("aria-describedby", describedById);
    }
  } else {
    control.removeAttribute("aria-invalid");
    control.removeAttribute("aria-describedby");
    control.classList.remove("form-control--shake");
  }
}

/**
 * Triggers a brief peripheral-vision shake nudge on a control whose input was
 * blocked at capacity (reduced to near-zero under `prefers-reduced-motion`).
 *
 * @param {HTMLInputElement | HTMLTextAreaElement | null} control
 */
export function triggerControlShake(control) {
  if (!control) {
    return;
  }
  control.classList.remove("form-control--shake");
  // Force style recalc so consecutive blocked keystrokes re-trigger the animation.
  void control.offsetWidth;
  control.classList.add("form-control--shake");
  control.addEventListener(
    "animationend",
    () => control.classList.remove("form-control--shake"),
    { once: true },
  );
}

/**
 * Determines whether pressing `Enter` in a capped `<textarea>` would exceed
 * `allowedLines` (either by splitting a line past the cap or by opening an
 * unusable empty line when already at capacity).
 *
 * @param {HTMLTextAreaElement} textarea
 * @param {(candidateRaw: string) => number} countVisualLines
 * @param {number} allowedLines
 * @returns {boolean}
 */
export function wouldEnterExceedLineCap(
  textarea,
  countVisualLines,
  allowedLines,
) {
  const value = textarea.value;
  const start = textarea.selectionStart ?? value.length;
  const end = textarea.selectionEnd ?? value.length;
  const before = value.slice(0, start);
  const after = value.slice(end);

  const withNewLine = `${before}\n${after}`;
  if (countVisualLines(withNewLine) > allowedLines) {
    return true;
  }

  const beforeLineStart = before.lastIndexOf("\n") + 1;
  const afterLineEnd = after.indexOf("\n");
  const currentLineBefore = before.slice(beforeLineStart);
  const currentLineAfter =
    afterLineEnd === -1 ? after : after.slice(0, afterLineEnd);

  if (currentLineBefore.trim() === "" || currentLineAfter.trim() === "") {
    return countVisualLines(`${before}\nX${after}`) > allowedLines;
  }

  return false;
}
