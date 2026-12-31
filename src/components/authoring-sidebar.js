// @ts-check

import { createIcon } from "./icons.js";
import { UiButton } from "./ui-button.js";
import { UiTabs } from "./ui-tabs.js";

/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./ui-tabs.js').TabChangeDetail} TabChangeDetail */
/** @typedef {'address' | 'info' | 'text'} AuthoringTabId */

/**
 * @typedef {Object} StepLink
 * @property {AuthoringTabId} tabId
 * @property {string} label
 */

/**
 * @typedef {Object} AuthoringStep
 * @property {AuthoringTabId} id
 * @property {string} tabLabel
 * @property {StepLink | null} prev
 * @property {StepLink | null} next
 */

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

/** @type {ReadonlyMap<AuthoringTabId, AuthoringStep>} */
const STEP_BY_ID = new Map(AUTHORING_STEPS.map((step) => [step.id, step]));

/**
 * Light-DOM Web Component for the desktop authoring sidebar (DES-002, CON-005, NFR-003).
 * Composes `<ui-tabs>` and `<ui-button>` and exposes tab panel mount points for M1 forms.
 */
export class AuthoringSidebar extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {UiTabs | null} */
  #tabs = null;

  /** @type {HTMLDivElement | null} */
  #stepFooter = null;

  /** @type {boolean} */
  #initialized = false;

  /** @param {Event} event */
  #onTabChange = (event) => {
    const customEvent = /** @type {CustomEvent<TabChangeDetail>} */ (event);
    this.#renderStepFooter(/** @type {AuthoringTabId} */ (customEvent.detail.tabId));
  };

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    this.#store = value;
  }

  /** @returns {AuthoringTabId} */
  get activeTab() {
    const current = this.#tabs?.activeTab;
    return current === "info" || current === "text" ? current : "address";
  }

  /**
   * Returns the Light-DOM panel mount point for a given authoring tab.
   *
   * @param {AuthoringTabId} tabId
   * @returns {HTMLElement | null}
   */
  getTabPanel(tabId) {
    return this.#tabs?.getPanel(tabId) ?? null;
  }

  /**
   * Programmatically switches to an authoring tab.
   *
   * @param {AuthoringTabId} tabId
   * @param {{ focus?: boolean }} [options]
   */
  selectTab(tabId, options) {
    this.#tabs?.selectTab(tabId, options);
  }

  connectedCallback() {
    if (this.#initialized) {
      this.#tabs?.addEventListener("tab-change", this.#onTabChange);
      return;
    }

    const aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.setAttribute("aria-label", "Brief-Editor");

    const header = document.createElement("header");
    header.className = "sidebar__header";

    const title = document.createElement("h1");
    title.className = "sidebar__title";
    title.textContent = "Web DIN Letter";

    const subtitle = document.createElement("p");
    subtitle.className = "sidebar__subtitle";
    subtitle.textContent = "DIN 5008:2020 · Form B";

    header.append(title, subtitle);

    const tabs = /** @type {UiTabs} */ (document.createElement("ui-tabs"));
    tabs.id = "authoring-tabs";
    tabs.className = "sidebar__tabs";
    tabs.setAttribute("label", "Briefbereiche");
    tabs.setTabs(
      AUTHORING_STEPS.map(({ id, tabLabel }) => ({ id, label: tabLabel })),
      "address",
    );
    tabs.addEventListener("tab-change", this.#onTabChange);

    const footer = document.createElement("footer");
    footer.className = "sidebar__footer";

    const stepFooter = document.createElement("div");
    stepFooter.className = "sidebar__step-nav";

    const legal = document.createElement("div");
    legal.className = "sidebar__legal";

    const sourceLink = document.createElement("a");
    sourceLink.className = "sidebar__legal-link";
    sourceLink.href = SOURCE_REPO_URL;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.append(
      document.createTextNode("Quellcode (AGPL-3.0)"),
      createIcon("external-link", "sidebar__legal-icon"),
    );
    legal.append(sourceLink);

    footer.append(stepFooter, legal);
    aside.append(header, tabs, footer);

    this.#tabs = tabs;
    this.#stepFooter = stepFooter;
    this.replaceChildren(aside);
    this.#initialized = true;

    this.#renderStepFooter("address");
  }

  disconnectedCallback() {
    this.#tabs?.removeEventListener("tab-change", this.#onTabChange);
  }

  /** @param {AuthoringTabId} tabId */
  #renderStepFooter(tabId) {
    if (!this.#stepFooter) {
      return;
    }

    const step = STEP_BY_ID.get(tabId);
    if (!step) {
      return;
    }

    /** @type {HTMLElement[]} */
    const controls = [];

    if (step.prev) {
      const prevTabId = step.prev.tabId;
      const prevButton = this.#createButton({
        variant: "ghost",
        label: step.prev.label,
        iconStart: "chevron-left",
        onClick: () => this.#tabs?.selectTab(prevTabId, { focus: true }),
      });
      controls.push(prevButton);
    } else {
      const spacer = document.createElement("span");
      spacer.className = "sidebar__step-spacer";
      spacer.setAttribute("aria-hidden", "true");
      controls.push(spacer);
    }

    if (step.next) {
      const nextTabId = step.next.tabId;
      const nextButton = this.#createButton({
        variant: "primary",
        label: step.next.label,
        iconEnd: "chevron-right",
        onClick: () => this.#tabs?.selectTab(nextTabId, { focus: true }),
      });
      controls.push(nextButton);
    } else {
      const printButton = this.#createButton({
        variant: "primary",
        label: "Drucken",
        iconStart: "printer",
        onClick: () => {
          this.dispatchEvent(new CustomEvent("print-request", { bubbles: true }));
        },
      });
      controls.push(printButton);
    }

    this.#stepFooter.replaceChildren(...controls);
  }

  /**
   * @param {{
   *   variant: import('./ui-button.js').ButtonVariant,
   *   label: string,
   *   iconStart?: import('./icons.js').IconName,
   *   iconEnd?: import('./icons.js').IconName,
   *   onClick: () => void,
   * }} config
   * @returns {UiButton}
   */
  #createButton(config) {
    const button = /** @type {UiButton} */ (document.createElement("ui-button"));
    button.setAttribute("variant", config.variant);
    button.setAttribute("label", config.label);
    if (config.iconStart) {
      button.setAttribute("icon-start", config.iconStart);
    }
    if (config.iconEnd) {
      button.setAttribute("icon-end", config.iconEnd);
    }
    button.addEventListener("click", config.onClick);
    return button;
  }
}

export function registerAuthoringSidebar() {
  if (!customElements.get("authoring-sidebar")) {
    customElements.define("authoring-sidebar", AuthoringSidebar);
  }
}
