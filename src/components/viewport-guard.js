// @ts-check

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
  #onViewportChange = (event) => {
    this.#syncState(event.matches);
  };

  connectedCallback() {
    if (!this.#initialized) {
      this.#render();
      this.#initialized = true;
    }

    this.#mediaQuery = window.matchMedia(
      `(min-width: ${MIN_DESKTOP_WIDTH_PX}px)`,
    );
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

  #render() {
    this.classList.add("viewport-guard");

    const card = document.createElement("section");
    card.className = "viewport-guard__card";
    card.setAttribute("role", "alert");
    card.setAttribute("aria-labelledby", "viewport-guard-title");

    const illustration = createIcon("desktop-warning", "viewport-guard__icon");

    const title = document.createElement("h1");
    title.id = "viewport-guard-title";
    title.className = "viewport-guard__title";
    title.textContent = "Desktop-Ansicht erforderlich";

    const message = document.createElement("p");
    message.className = "viewport-guard__message";
    message.textContent =
      "Dieser DIN-5008-Briefeditor benötigt eine Bildschirmbreite von mindestens 1024 px, um das A4-Layout normgerecht anzuzeigen.";

    const hint = document.createElement("p");
    hint.className = "viewport-guard__message";
    hint.textContent =
      "Bitte vergrößern Sie Ihr Browserfenster oder nutzen Sie ein Desktop-Gerät.";

    card.append(illustration, title, message, hint);
    this.replaceChildren(card);
  }

  /** @param {boolean} isDesktopWidth */
  #syncState(isDesktopWidth) {
    const blocked = !isDesktopWidth;
    this.hidden = !blocked;
    this.toggleAttribute("data-active", blocked);

    const targetSelector = this.getAttribute("target");
    const targetElement = targetSelector
      ? document.querySelector(targetSelector)
      : null;

    if (targetElement instanceof HTMLElement) {
      targetElement.inert = blocked;
      if (blocked) {
        targetElement.setAttribute("aria-hidden", "true");
      } else {
        targetElement.removeAttribute("aria-hidden");
      }
    }
  }
}

export function registerViewportGuard() {
  if (!customElements.get("viewport-guard")) {
    customElements.define("viewport-guard", ViewportGuard);
  }
}
