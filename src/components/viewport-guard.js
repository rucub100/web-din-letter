// @ts-check

import { el } from "./dom.js";
import { createIcon } from "./icons.js";

export const MIN_DESKTOP_WIDTH_PX = 1024;

/**
 * Light-DOM Web Component enforcing the `< 1024 px` blocking German notice
 * without unmounting or resetting the underlying workspace/store (REQ-011, DES-002).
 */
export class ViewportGuard extends HTMLElement {
  /** @type {MediaQueryList | null} */
  #mediaQuery = null;

  /** @type {boolean} */
  #initialized = false;

  /** @param {MediaQueryListEvent | MediaQueryList} event */
  #onViewportChange = (event) => this.#syncState(event.matches);

  connectedCallback() {
    if (!this.#initialized) {
      this.classList.add("viewport-guard");
      this.replaceChildren(
        el(
          "section",
          {
            className: "viewport-guard__card",
            attrs: { role: "alert", "aria-labelledby": "viewport-guard-title" },
          },
          createIcon("desktop-warning", "viewport-guard__icon"),
          el("h1", {
            id: "viewport-guard-title",
            className: "viewport-guard__title",
            text: "Desktop-Ansicht erforderlich",
          }),
          el("p", {
            className: "viewport-guard__message",
            text: "Dieser DIN-5008-Briefeditor benötigt eine Bildschirmbreite von mindestens 1024 px, um das A4-Layout normgerecht anzuzeigen.",
          }),
          el("p", {
            className: "viewport-guard__message",
            text: "Bitte vergrößern Sie Ihr Browserfenster oder nutzen Sie ein Desktop-Gerät.",
          }),
        ),
      );
      this.#initialized = true;
    }

    this.#mediaQuery = window.matchMedia(`(min-width: ${MIN_DESKTOP_WIDTH_PX}px)`);
    this.#mediaQuery.addEventListener("change", this.#onViewportChange);
    this.#syncState(this.#mediaQuery.matches);
  }

  disconnectedCallback() {
    this.#mediaQuery?.removeEventListener("change", this.#onViewportChange);
    this.#mediaQuery = null;
  }

  /** @returns {boolean} */
  get isBlocking() {
    return !this.hidden;
  }

  /** @param {boolean} isDesktopWidth */
  #syncState(isDesktopWidth) {
    const blocked = !isDesktopWidth;
    this.hidden = !blocked;
    this.toggleAttribute("data-active", blocked);

    const selector = this.getAttribute("target");
    const target = selector ? document.querySelector(selector) : null;
    if (target instanceof HTMLElement) {
      target.inert = blocked;
      if (blocked) target.setAttribute("aria-hidden", "true");
      else target.removeAttribute("aria-hidden");
    }
  }
}
