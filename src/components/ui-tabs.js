// @ts-check

/**
 * @typedef {Object} TabDefinition
 * @property {string} id
 * @property {string} label
 */

/**
 * @typedef {Object} TabChangeDetail
 * @property {string} tabId
 * @property {string | null} previousTabId
 */

let nextInstanceId = 1;

/**
 * Reusable Light-DOM WAI-ARIA Tabs component (`role="tablist"`, `role="tab"`, `role="tabpanel"`).
 * Supports both declarative `[data-tab-panel][data-tab-label]` children and programmatic `setTabs()`.
 * Keyboard navigation follows the WAI-ARIA APG automatic-activation pattern
 * (`ArrowLeft`, `ArrowRight`, `Home`, `End`, roving `tabindex`).
 */
export class UiTabs extends HTMLElement {
  static observedAttributes = ["label", "active-tab"];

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
    if (this.#tabs.length === 0) {
      return;
    }

    const currentIndex = this.#tabs.findIndex(
      (tab) => tab.id === this.#activeTabId,
    );
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;

    /** @type {number | null} */
    let targetIndex = null;
    switch (event.key) {
      case "ArrowRight":
        targetIndex = (safeIndex + 1) % this.#tabs.length;
        break;
      case "ArrowLeft":
        targetIndex = (safeIndex - 1 + this.#tabs.length) % this.#tabs.length;
        break;
      case "Home":
        targetIndex = 0;
        break;
      case "End":
        targetIndex = this.#tabs.length - 1;
        break;
      default:
        return;
    }

    const nextTab = this.#tabs[targetIndex];
    if (!nextTab) {
      return;
    }

    event.preventDefault();
    this.selectTab(nextTab.id, { focus: true });
  };

  /** @param {MouseEvent} event */
  #onTablistClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const tabButton = target.closest('[role="tab"]');
    if (!(tabButton instanceof HTMLButtonElement)) {
      return;
    }
    const tabId = tabButton.dataset["tabId"];
    if (tabId) {
      this.selectTab(tabId);
    }
  };

  connectedCallback() {
    if (this.#initialized) {
      this.#tablist?.addEventListener("keydown", this.#onTablistKeydown);
      this.#tablist?.addEventListener("click", this.#onTablistClick);
      return;
    }

    this.#idPrefix = this.id || `ui-tabs-${nextInstanceId++}`;
    this.classList.add("ui-tabs");

    /** @type {Array<{ id: string, label: string, existingPanel: HTMLElement }>} */
    const declarativePanels = [];
    for (const child of Array.from(this.children)) {
      if (child instanceof HTMLElement && child.dataset["tabPanel"]) {
        declarativePanels.push({
          id: child.dataset["tabPanel"],
          label: child.dataset["tabLabel"] ?? child.dataset["tabPanel"],
          existingPanel: child,
        });
      }
    }

    const tablist = document.createElement("div");
    tablist.className = "ui-tabs__list";
    tablist.setAttribute("role", "tablist");
    const ariaLabel = this.getAttribute("label");
    if (ariaLabel) {
      tablist.setAttribute("aria-label", ariaLabel);
    }
    tablist.addEventListener("keydown", this.#onTablistKeydown);
    tablist.addEventListener("click", this.#onTablistClick);

    const panelsContainer = document.createElement("div");
    panelsContainer.className = "ui-tabs__panels";

    this.#tablist = tablist;
    this.#panelsContainer = panelsContainer;
    this.replaceChildren(tablist, panelsContainer);
    this.#initialized = true;

    if (this.#tabs.length > 0) {
      this.#rebuildTabs(this.#tabs, new Map());
    } else if (declarativePanels.length > 0) {
      const existingMap = new Map(
        declarativePanels.map((item) => [item.id, item.existingPanel]),
      );
      this.#rebuildTabs(
        declarativePanels.map(({ id, label }) => ({ id, label })),
        existingMap,
      );
    }
  }

  disconnectedCallback() {
    this.#tablist?.removeEventListener("keydown", this.#onTablistKeydown);
    this.#tablist?.removeEventListener("click", this.#onTablistClick);
  }

  /**
   * @param {string} name
   * @param {string | null} _oldValue
   * @param {string | null} newValue
   */
  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#initialized) {
      return;
    }
    if (name === "label" && this.#tablist) {
      if (newValue) {
        this.#tablist.setAttribute("aria-label", newValue);
      } else {
        this.#tablist.removeAttribute("aria-label");
      }
    }
    if (name === "active-tab" && newValue && newValue !== this.#activeTabId) {
      this.selectTab(newValue);
    }
  }

  /** @returns {string | null} */
  get activeTab() {
    return this.#activeTabId;
  }

  /**
   * Programmatically defines the tabs managed by this component.
   *
   * @param {readonly TabDefinition[]} tabs
   * @param {string} [initialTabId]
   */
  setTabs(tabs, initialTabId) {
    this.#tabs = tabs.map((tab) => ({ id: tab.id, label: tab.label }));
    if (initialTabId) {
      this.#activeTabId = initialTabId;
    }
    if (this.#initialized) {
      this.#rebuildTabs(this.#tabs, new Map());
    }
  }

  /**
   * Returns the `<section role="tabpanel">` element for a given tab ID.
   *
   * @param {string} tabId
   * @returns {HTMLElement | null}
   */
  getPanel(tabId) {
    return this.#panels.get(tabId) ?? null;
  }

  /**
   * Activates the tab matching `tabId` and updates ARIA state.
   *
   * @param {string} tabId
   * @param {{ focus?: boolean, silent?: boolean }} [options]
   */
  selectTab(tabId, options = {}) {
    if (!this.#tabButtons.has(tabId)) {
      return;
    }

    const previousTabId = this.#activeTabId;
    const changed = previousTabId !== tabId;
    this.#activeTabId = tabId;

    for (const [id, button] of this.#tabButtons) {
      const isSelected = id === tabId;
      button.setAttribute("aria-selected", String(isSelected));
      button.tabIndex = isSelected ? 0 : -1;
      button.classList.toggle("ui-tabs__tab--active", isSelected);
    }

    for (const [id, panel] of this.#panels) {
      panel.hidden = id !== tabId;
    }

    if (this.getAttribute("active-tab") !== tabId) {
      this.setAttribute("active-tab", tabId);
    }

    if (this.#panelsContainer && changed) {
      this.#panelsContainer.scrollTop = 0;
    }

    if (options.focus) {
      this.#tabButtons.get(tabId)?.focus();
    }

    if (changed && !options.silent) {
      /** @type {CustomEvent<TabChangeDetail>} */
      const event = new CustomEvent("tab-change", {
        bubbles: true,
        detail: { tabId, previousTabId },
      });
      this.dispatchEvent(event);
    }
  }

  /**
   * @param {readonly TabDefinition[]} tabs
   * @param {Map<string, HTMLElement>} existingPanels
   */
  #rebuildTabs(tabs, existingPanels) {
    if (!this.#tablist || !this.#panelsContainer) {
      return;
    }

    this.#tabs = tabs.map((tab) => ({ id: tab.id, label: tab.label }));
    this.#tabButtons.clear();
    this.#panels.clear();
    this.#tablist.replaceChildren();
    this.#panelsContainer.replaceChildren();

    for (const tab of this.#tabs) {
      const tabElementId = `${this.#idPrefix}-tab-${tab.id}`;
      const panelElementId = `${this.#idPrefix}-panel-${tab.id}`;

      const button = document.createElement("button");
      button.type = "button";
      button.id = tabElementId;
      button.className = "ui-tabs__tab";
      button.textContent = tab.label;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", panelElementId);
      button.setAttribute("aria-selected", "false");
      button.tabIndex = -1;
      button.dataset["tabId"] = tab.id;

      const panel = existingPanels.get(tab.id) ?? document.createElement("section");
      panel.id = panelElementId;
      panel.classList.add("ui-tabs__panel");
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tabElementId);
      panel.dataset["tabSlot"] = tab.id;
      panel.hidden = true;

      this.#tabButtons.set(tab.id, button);
      this.#panels.set(tab.id, panel);
      this.#tablist.append(button);
      this.#panelsContainer.append(panel);
    }

    const requested = this.getAttribute("active-tab") ?? this.#activeTabId;
    const initialId =
      requested && this.#tabButtons.has(requested)
        ? requested
        : (this.#tabs[0]?.id ?? null);

    if (initialId) {
      this.selectTab(initialId, { silent: true });
    }
  }
}

export function registerUiTabs() {
  if (!customElements.get("ui-tabs")) {
    customElements.define("ui-tabs", UiTabs);
  }
}
