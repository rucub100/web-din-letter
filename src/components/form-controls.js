// @ts-check

import { sanitizeSingleLine } from "../letter/normalize.js";

/** @typedef {{ tone: 'warning' | 'danger', text: string }} InlineNotice */

/**
 * @typedef {Object} SegmentedOption
 * @property {string} value
 * @property {string} label
 * @property {string} [ariaLabel]
 */

/**
 * Normalizes pasted clipboard text for single-line `<input>` controls so
 * multi-line pastes collapse line breaks to single spaces (REQ-013).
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
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.setRangeText(sanitized, start, end, "end");
  input.dispatchEvent(new Event("input", { bubbles: true }));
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
 * Builds a labeled single-line text field with plain-text paste normalization.
 *
 * @param {{
 *   id: string,
 *   label: string,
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
  input.type = "text";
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
 * Builds a labeled plain-text `<textarea>` field.
 *
 * @param {{
 *   id: string,
 *   label: string,
 *   rows?: number,
 *   placeholder?: string,
 *   onInput: (textarea: HTMLTextAreaElement) => void,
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
  textarea.addEventListener("input", () => config.onInput(textarea));

  wrapper.append(label, textarea);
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
