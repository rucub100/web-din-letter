// @ts-check

import { el } from "./dom.js";
import { createIcon } from "./icons.js";

/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./icons.js').IconName} IconName */
/** @typedef {import('./ui-button.js').ButtonVariant} ButtonVariant */
/** @typedef {import('./ui-tabs.js').TabChangeDetail} TabChangeDetail */
/** @typedef {import('./ui-tabs.js').UiTabs} UiTabs */
/** @typedef {'address' | 'info' | 'text'} AuthoringTabId */
/** @typedef {{ tabId: AuthoringTabId, label: string }} StepLink */
/** @typedef {{ id: AuthoringTabId, tabLabel: string, prev: StepLink | null, next: StepLink | null }} AuthoringStep */

const SOURCE_REPO_URL = "https://github.com/rucub100/web-din-letter";

/** @type {readonly AuthoringStep[]} */
const AUTHORING_STEPS = Object.freeze([
  {
    id: "address",
    tabLabel: "Anschrift",
    prev: null,
    next: { tabId: "info", label: "Zum Informationsblock" },
  },
  {
    id: "info",
    tabLabel: "Info",
    prev: { tabId: "address", label: "Anschrift" },
    next: { tabId: "text", label: "Zum Text" },
  },
  {
    id: "text",
    tabLabel: "Text",
    prev: { tabId: "info", label: "Informationsblock" },
    next: null,
  },
]);

const STEP_BY_ID = new Map(AUTHORING_STEPS.map((step) => [step.id, step]));

/**
 * Light-DOM Web Component for the desktop authoring sidebar (DES-002, CON-005, NFR-003).
 */
export class AuthoringSidebar extends HTMLElement {
  /** @type {LetterStore | null} */
  store = null;

  /** @type {UiTabs | null} */
  #tabs = null;

  /** @type {HTMLDivElement | null} */
  #stepFooter = null;

  /** @type {boolean} */
  #initialized = false;

  /** @param {Event} event */
  #onTabChange = (event) => {
    const detail = /** @type {CustomEvent<TabChangeDetail>} */ (event).detail;
    this.#renderStepFooter(/** @type {AuthoringTabId} */ (detail.tabId));
  };

  /** @returns {AuthoringTabId} */
  get activeTab() {
    const current = this.#tabs?.activeTab;
    return current === "info" || current === "text" ? current : "address";
  }

  /**
   * @param {AuthoringTabId} tabId
   * @returns {HTMLElement | null}
   */
  getTabPanel(tabId) {
    return this.#tabs?.getPanel(tabId) ?? null;
  }

  /**
   * @param {AuthoringTabId} tabId
   * @param {{ focus?: boolean }} [options]
   */
  selectTab(tabId, options) {
    this.#tabs?.selectTab(tabId, options);
  }

  connectedCallback() {
    if (!this.#initialized) {
      const tabs = /** @type {UiTabs} */ (document.createElement("ui-tabs"));
      tabs.id = "authoring-tabs";
      tabs.className = "sidebar__tabs";
      tabs.setAttribute("label", "Briefbereiche");
      tabs.setTabs(
        AUTHORING_STEPS.map(({ id, tabLabel }) => ({ id, label: tabLabel })),
        "address",
      );

      this.#stepFooter = el("div", { className: "sidebar__step-nav" });
      this.#tabs = tabs;

      this.replaceChildren(
        el(
          "aside",
          { className: "sidebar", attrs: { "aria-label": "Brief-Editor" } },
          el(
            "header",
            { className: "sidebar__header" },
            el("h1", { className: "sidebar__title", text: "Web DIN Letter" }),
            el("p", { className: "sidebar__subtitle", text: "DIN 5008:2020 · Form B" }),
          ),
          tabs,
          el(
            "footer",
            { className: "sidebar__footer" },
            this.#stepFooter,
            el(
              "div",
              { className: "sidebar__legal" },
              el(
                "a",
                {
                  className: "sidebar__legal-link",
                  attrs: {
                    href: SOURCE_REPO_URL,
                    target: "_blank",
                    rel: "noopener noreferrer",
                  },
                },
                "Quellcode (AGPL-3.0)",
                createIcon("external-link", "sidebar__legal-icon"),
              ),
            ),
          ),
        ),
      );
      this.#initialized = true;
      this.#renderStepFooter("address");
    }
    this.#tabs?.addEventListener("tab-change", this.#onTabChange);
  }

  disconnectedCallback() {
    this.#tabs?.removeEventListener("tab-change", this.#onTabChange);
  }

  /** @param {AuthoringTabId} tabId */
  #renderStepFooter(tabId) {
    const step = STEP_BY_ID.get(tabId);
    if (!this.#stepFooter || !step) return;

    const leading = step.prev
      ? this.#createStepButton("ghost", step.prev.label, {
          iconStart: "chevron-left",
          onClick: () => this.#tabs?.selectTab(step.prev?.tabId ?? "address", { focus: true }),
        })
      : el("span", { className: "sidebar__step-spacer", attrs: { "aria-hidden": "true" } });

    const trailing = step.next
      ? this.#createStepButton("primary", step.next.label, {
          iconEnd: "chevron-right",
          onClick: () => this.#tabs?.selectTab(step.next?.tabId ?? "text", { focus: true }),
        })
      : this.#createStepButton("primary", "Drucken", {
          iconStart: "printer",
          onClick: () =>
            this.dispatchEvent(new CustomEvent("print-request", { bubbles: true })),
        });

    this.#stepFooter.replaceChildren(leading, trailing);
  }

  /**
   * @param {ButtonVariant} variant
   * @param {string} label
   * @param {{ iconStart?: IconName, iconEnd?: IconName, onClick: () => void }} opts
   * @returns {HTMLElement}
   */
  #createStepButton(variant, label, { iconStart, iconEnd, onClick }) {
    const button = document.createElement("ui-button");
    button.setAttribute("variant", variant);
    button.setAttribute("label", label);
    if (iconStart) button.setAttribute("icon-start", iconStart);
    if (iconEnd) button.setAttribute("icon-end", iconEnd);
    button.addEventListener("click", onClick);
    return button;
  }
}
