// @ts-check

import { el } from "./dom.js";

/** @typedef {{ id: string, label: string }} TabDefinition */
/** @typedef {{ tabId: string, previousTabId: string | null }} TabChangeDetail */

let nextInstanceId = 1;

/**
 * Reusable Light-DOM WAI-ARIA Tabs component (`role="tablist"`, `role="tab"`, `role="tabpanel"`)
 * implementing the WAI-ARIA APG automatic-activation keyboard pattern.
 */
export class UiTabs extends HTMLElement {
  /** @type {string} */
  #idPrefix = "";

  /** @type {HTMLDivElement | null} */
  #tablist = null;

  /** @type {HTMLDivElement | null} */
  #panelsContainer = null;

  /** @type {TabDefinition[]} */
  #tabs = [];

  /** @type {Map<string, HTMLButtonElement>} */
  #tabButtons = new Map();

  /** @type {Map<string, HTMLElement>} */
  #panels = new Map();

  /** @type {string | null} */
  #activeTabId = null;

  /** @type {boolean} */
  #initialized = false;

  /** @param {KeyboardEvent} event */
  #onTablistKeydown = (event) => {
    const count = this.#tabs.length;
    if (count === 0) return;

    const current = Math.max(0, this.#tabs.findIndex((t) => t.id === this.#activeTabId));
    /** @type {Record<string, number>} */
    const targets = {
      ArrowRight: (current + 1) % count,
      ArrowLeft: (current - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const nextTab = targets[event.key] !== undefined ? this.#tabs[targets[event.key] ?? 0] : null;
    if (!nextTab) return;

    event.preventDefault();
    this.selectTab(nextTab.id, { focus: true });
  };

  /** @param {MouseEvent} event */
  #onTablistClick = (event) => {
    const button =
      event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
    const tabId = button instanceof HTMLButtonElement ? button.dataset["tabId"] : null;
    if (tabId) this.selectTab(tabId);
  };

  connectedCallback() {
    if (!this.#initialized) {
      this.#idPrefix = this.id || `ui-tabs-${nextInstanceId++}`;
      this.classList.add("ui-tabs");
      this.#tablist = el("div", {
        className: "ui-tabs__list",
        attrs: { role: "tablist", "aria-label": this.getAttribute("label") ?? undefined },
      });
      this.#panelsContainer = el("div", { className: "ui-tabs__panels" });
      this.replaceChildren(this.#tablist, this.#panelsContainer);
      this.#initialized = true;
      if (this.#tabs.length > 0) this.#rebuildTabs();
    }
    this.#tablist?.addEventListener("keydown", this.#onTablistKeydown);
    this.#tablist?.addEventListener("click", this.#onTablistClick);
  }

  disconnectedCallback() {
    this.#tablist?.removeEventListener("keydown", this.#onTablistKeydown);
    this.#tablist?.removeEventListener("click", this.#onTablistClick);
  }

  /** @returns {string | null} */
  get activeTab() {
    return this.#activeTabId;
  }

  /**
   * @param {readonly TabDefinition[]} tabs
   * @param {string} [initialTabId]
   */
  setTabs(tabs, initialTabId) {
    this.#tabs = tabs.map(({ id, label }) => ({ id, label }));
    if (initialTabId) this.#activeTabId = initialTabId;
    if (this.#initialized) this.#rebuildTabs();
  }

  /**
   * @param {string} tabId
   * @returns {HTMLElement | null}
   */
  getPanel(tabId) {
    return this.#panels.get(tabId) ?? null;
  }

  /**
   * @param {string} tabId
   * @param {{ focus?: boolean, silent?: boolean }} [options]
   */
  selectTab(tabId, options = {}) {
    if (!this.#tabButtons.has(tabId)) return;

    const previousTabId = this.#activeTabId;
    const changed = previousTabId !== tabId;
    this.#activeTabId = tabId;

    for (const [id, button] of this.#tabButtons) {
      const selected = id === tabId;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      button.classList.toggle("ui-tabs__tab--active", selected);
    }
    for (const [id, panel] of this.#panels) {
      panel.hidden = id !== tabId;
    }

    if (this.getAttribute("active-tab") !== tabId) {
      this.setAttribute("active-tab", tabId);
    }
    if (this.#panelsContainer && changed) this.#panelsContainer.scrollTop = 0;
    if (options.focus) this.#tabButtons.get(tabId)?.focus();
    if (changed && !options.silent) {
      this.dispatchEvent(
        new CustomEvent("tab-change", {
          bubbles: true,
          detail: { tabId, previousTabId },
        }),
      );
    }
  }

  #rebuildTabs() {
    if (!this.#tablist || !this.#panelsContainer) return;
    this.#tabButtons.clear();
    this.#panels.clear();

    const buttons = [];
    const panels = [];
    for (const tab of this.#tabs) {
      const tabId = `${this.#idPrefix}-tab-${tab.id}`;
      const panelId = `${this.#idPrefix}-panel-${tab.id}`;
      const button = el("button", {
        id: tabId,
        className: "ui-tabs__tab",
        text: tab.label,
        dataset: { tabId: tab.id },
        attrs: {
          type: "button",
          role: "tab",
          "aria-controls": panelId,
          "aria-selected": "false",
          tabindex: -1,
        },
      });
      const panel = el("section", {
        id: panelId,
        className: "ui-tabs__panel",
        hidden: true,
        dataset: { tabSlot: tab.id },
        attrs: { role: "tabpanel", "aria-labelledby": tabId },
      });
      this.#tabButtons.set(tab.id, button);
      this.#panels.set(tab.id, panel);
      buttons.push(button);
      panels.push(panel);
    }

    this.#tablist.replaceChildren(...buttons);
    this.#panelsContainer.replaceChildren(...panels);

    const requested = this.getAttribute("active-tab") ?? this.#activeTabId;
    const initialId =
      requested && this.#tabButtons.has(requested)
        ? requested
        : (this.#tabs[0]?.id ?? null);
    if (initialId) this.selectTab(initialId, { silent: true });
  }
}
