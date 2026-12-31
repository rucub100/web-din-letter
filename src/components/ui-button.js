// @ts-check

import { createIcon, isIconName } from "./icons.js";

/** @typedef {'primary' | 'secondary' | 'ghost'} ButtonVariant */
/** @typedef {'sm' | 'md'} ButtonSize */
/** @typedef {'button' | 'submit' | 'reset'} ButtonType */

const VALID_VARIANTS = new Set(["primary", "secondary", "ghost"]);
const VALID_SIZES = new Set(["sm", "md"]);
const VALID_TYPES = new Set(["button", "submit", "reset"]);

/**
 * Reusable Light-DOM button primitive wrapping a native `<button>` for full
 * cross-browser accessibility (including WebKit/Safari) and centralized styling.
 */
export class UiButton extends HTMLElement {
  static observedAttributes = [
    "variant",
    "size",
    "type",
    "label",
    "icon-start",
    "icon-end",
    "disabled",
  ];

  /** @type {HTMLButtonElement | null} */
  #button = null;

  /** @type {string} */
  #fallbackLabel = "";

  connectedCallback() {
    if (!this.#button) {
      this.#fallbackLabel = this.textContent?.trim() ?? "";
      this.textContent = "";
      this.#button = document.createElement("button");
      this.append(this.#button);
    }
    this.#render();
  }

  attributeChangedCallback() {
    if (this.#button) {
      this.#render();
    }
  }

  /** @returns {ButtonVariant} */
  get variant() {
    const attr = this.getAttribute("variant");
    return attr && VALID_VARIANTS.has(attr)
      ? /** @type {ButtonVariant} */ (attr)
      : "secondary";
  }

  /** @param {ButtonVariant} value */
  set variant(value) {
    this.setAttribute("variant", value);
  }

  /** @returns {ButtonSize} */
  get size() {
    const attr = this.getAttribute("size");
    return attr && VALID_SIZES.has(attr)
      ? /** @type {ButtonSize} */ (attr)
      : "md";
  }

  /** @param {ButtonSize} value */
  set size(value) {
    this.setAttribute("size", value);
  }

  /** @returns {ButtonType} */
  get type() {
    const attr = this.getAttribute("type");
    return attr && VALID_TYPES.has(attr)
      ? /** @type {ButtonType} */ (attr)
      : "button";
  }

  /** @param {ButtonType} value */
  set type(value) {
    this.setAttribute("type", value);
  }

  /** @returns {string} */
  get label() {
    return this.getAttribute("label") ?? this.#fallbackLabel;
  }

  /** @param {string} value */
  set label(value) {
    this.setAttribute("label", value);
  }

  /** @returns {boolean} */
  get disabled() {
    return this.hasAttribute("disabled");
  }

  /** @param {boolean} value */
  set disabled(value) {
    this.toggleAttribute("disabled", value);
  }

  /**
   * Delegates focus to the underlying native `<button>`.
   *
   * @override
   * @param {FocusOptions} [options]
   */
  focus(options) {
    this.#button?.focus(options);
  }

  #render() {
    if (!this.#button) {
      return;
    }

    const button = this.#button;
    button.type = this.type;
    button.disabled = this.disabled;
    button.className = `ui-btn ui-btn--${this.variant} ui-btn--${this.size}`;
    button.replaceChildren();

    const startIcon = this.getAttribute("icon-start");
    if (isIconName(startIcon)) {
      button.append(createIcon(startIcon, "ui-btn__icon"));
    }

    const labelText = this.label;
    if (labelText) {
      const span = document.createElement("span");
      span.className = "ui-btn__label";
      span.textContent = labelText;
      button.append(span);
    }

    const endIcon = this.getAttribute("icon-end");
    if (isIconName(endIcon)) {
      button.append(createIcon(endIcon, "ui-btn__icon"));
    }
  }
}

export function registerUiButton() {
  if (!customElements.get("ui-button")) {
    customElements.define("ui-button", UiButton);
  }
}
