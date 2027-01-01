// @ts-check

import { el } from "./dom.js";
import { createIcon, isIconName } from "./icons.js";

/** @typedef {'primary' | 'secondary' | 'ghost'} ButtonVariant */

const VALID_VARIANTS = new Set(["primary", "secondary", "ghost"]);

/**
 * Reusable Light-DOM button primitive wrapping a native `<button>`.
 */
export class UiButton extends HTMLElement {
  static observedAttributes = ["variant", "label", "icon-start", "icon-end", "disabled"];

  /** @type {HTMLButtonElement | null} */
  #button = null;

  connectedCallback() {
    if (!this.#button) {
      this.#button = el("button", { attrs: { type: "button" } });
      this.replaceChildren(this.#button);
    }
    this.#render();
  }

  attributeChangedCallback() {
    if (this.#button) this.#render();
  }

  /**
   * @override
   * @param {FocusOptions} [options]
   */
  focus(options) {
    this.#button?.focus(options);
  }

  #render() {
    if (!this.#button) return;
    const rawVariant = this.getAttribute("variant");
    const variant = rawVariant && VALID_VARIANTS.has(rawVariant) ? rawVariant : "secondary";
    const startIcon = this.getAttribute("icon-start");
    const endIcon = this.getAttribute("icon-end");
    const label = this.getAttribute("label") ?? "";

    this.#button.disabled = this.hasAttribute("disabled");
    this.#button.className = `ui-btn ui-btn--${variant} ui-btn--md`;
    this.#button.replaceChildren(
      ...(isIconName(startIcon) ? [createIcon(startIcon, "ui-btn__icon")] : []),
      ...(label ? [el("span", { className: "ui-btn__label", text: label })] : []),
      ...(isIconName(endIcon) ? [createIcon(endIcon, "ui-btn__icon")] : []),
    );
  }
}
