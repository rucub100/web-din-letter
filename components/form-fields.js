// @ts-check

import {
  normalizeLineEndings,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import { el } from "./dom.js";

/** @typedef {'text' | 'tel' | 'email'} SingleLineInputType */
/** @typedef {{ value: string, label: string, ariaLabel?: string }} SegmentedOption */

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
 * Updates a form control's value only when it actually differs (avoids caret jumps).
 *
 * @param {HTMLInputElement | HTMLTextAreaElement | null} control
 * @param {string} value
 */
export function syncControlValue(control, value) {
  if (control && control.value !== value) {
    control.value = value;
  }
}

/**
 * Syncs the checked state across a radio-button map.
 *
 * @template {string} T
 * @param {ReadonlyMap<T, HTMLInputElement>} radios
 * @param {T} activeValue
 */
export function syncRadios(radios, activeValue) {
  for (const [value, radio] of radios) {
    radio.checked = value === activeValue;
  }
}

/**
 * Normalizes pasted clipboard text to plain text and dispatches a bubbling `input` event (REQ-013).
 *
 * @param {ClipboardEvent} event
 * @param {HTMLInputElement | HTMLTextAreaElement} control
 * @param {(raw: string) => string} transform
 */
function handlePlainTextPaste(event, control, transform) {
  const plainText = event.clipboardData?.getData("text/plain");
  if (plainText === undefined) return;

  event.preventDefault();
  const text = transform(plainText);
  if (supportsTextSelection(control)) {
    const start = control.selectionStart ?? control.value.length;
    const end = control.selectionEnd ?? control.value.length;
    control.setRangeText(text, start, end, "end");
  } else {
    control.value = `${control.value}${text}`;
  }
  control.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Wraps a form control with a `<label>` and optional header accessory.
 *
 * @param {string} id
 * @param {string} labelText
 * @param {HTMLElement} control
 * @param {{ srOnlyLabel?: boolean, headerEnd?: HTMLElement }} [options]
 * @returns {HTMLDivElement}
 */
function wrapField(id, labelText, control, options = {}) {
  const label = el("label", {
    className: options.srOnlyLabel ? "sr-only" : "form-field__label",
    attrs: { for: id },
    text: labelText,
  });
  const header = options.headerEnd
    ? el("div", { className: "form-field__header" }, label, options.headerEnd)
    : label;
  return el("div", { className: "form-field" }, header, control);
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
  /** @type {Record<string, EventListener>} */
  const on = {};
  if (!config.readOnly) {
    on["paste"] = (event) =>
      handlePlainTextPaste(
        /** @type {ClipboardEvent} */ (event),
        input,
        sanitizeSingleLine,
      );
  }
  if (config.onInput) {
    const onInput = config.onInput;
    on["input"] = () => onInput(input);
  }

  const input = el("input", {
    id: config.id,
    className: config.readOnly ? "form-input form-input--readonly" : "form-input",
    attrs: {
      type: config.type ?? "text",
      readonly: config.readOnly,
      placeholder: config.placeholder,
    },
    on,
  });

  const wrapper = wrapField(config.id, config.label, input, {
    ...(config.srOnlyLabel !== undefined ? { srOnlyLabel: config.srOnlyLabel } : {}),
  });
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
  /** @type {Record<string, EventListener>} */
  const on = {
    input: () => config.onInput(input),
    change: () => config.onInput(input),
  };
  if (config.onBlur) {
    const onBlur = config.onBlur;
    on["blur"] = () => onBlur(input);
  }

  const input = el("input", {
    id: config.id,
    className: "form-input",
    attrs: { type: "date" },
    on,
  });

  return { wrapper: wrapField(config.id, config.label, input), input };
}

/**
 * Builds a labeled plain-text `<textarea>` field with optional header accessory.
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
  /** @type {Record<string, EventListener>} */
  const on = {
    paste: (event) =>
      handlePlainTextPaste(
        /** @type {ClipboardEvent} */ (event),
        textarea,
        normalizeLineEndings,
      ),
    input: () => config.onInput(textarea),
  };
  if (config.onKeyDown) {
    const onKeyDown = config.onKeyDown;
    on["keydown"] = (event) =>
      onKeyDown(/** @type {KeyboardEvent} */ (event), textarea);
  }
  if (config.onBlur) {
    const onBlur = config.onBlur;
    on["blur"] = () => onBlur(textarea);
  }

  const textarea = el("textarea", {
    id: config.id,
    className: "form-textarea",
    attrs: {
      rows: config.rows ?? 4,
      placeholder: config.placeholder,
    },
    on,
  });

  const wrapper = wrapField(config.id, config.label, textarea, {
    ...(config.headerEnd !== undefined ? { headerEnd: config.headerEnd } : {}),
  });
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
  /** @type {Map<T, HTMLInputElement>} */
  const radios = new Map();

  const items = config.options.map((option, index) => {
    const id = `${config.idPrefix}-${index}`;
    const radio = el("input", {
      id,
      className: "segmented-control__input",
      value: option.value,
      attrs: { type: "radio", name: config.name },
      on: {
        change: () => {
          if (radio.checked) config.onChange(option.value);
        },
      },
    });
    const optionLabel = option.ariaLabel
      ? el(
          "label",
          { className: "segmented-control__option", attrs: { for: id } },
          el("span", { attrs: { "aria-hidden": "true" }, text: option.label }),
          el("span", { className: "sr-only", text: option.ariaLabel }),
        )
      : el("label", {
          className: "segmented-control__option",
          attrs: { for: id },
          text: option.label,
        });

    radios.set(option.value, radio);
    return el("span", { className: "segmented-control__item" }, radio, optionLabel);
  });

  const group = el(
    "div",
    {
      className: config.compact
        ? "segmented-control segmented-control--compact"
        : "segmented-control",
      attrs: { role: "radiogroup", "aria-labelledby": config.labelledBy },
    },
    ...items,
  );
  return { group, radios };
}
