// @ts-check

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */

/**
 * Shared Light-DOM base class managing one-time DOM setup, `LetterStore`
 * subscription lifecycle, optional `LetterSheet` reference, and post-font-load
 * metric refresh (`document.fonts.ready`).
 */
export class LetterElement extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {boolean} */
  #fontsWatchStarted = false;

  /** @param {Event} event */
  #onStoreChange = (event) => {
    const customEvent = /** @type {CustomEvent<{ letter: Letter }>} */ (event);
    this.sync(customEvent.detail.letter);
  };

  /** Subclasses that depend on rendered font metrics override this to `true`. */
  get watchFonts() {
    return false;
  }

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    if (this.#store === value) return;
    this.#detachStore();
    this.#store = value;
    if (this.isConnected) this.#attachStore();
  }

  /** @returns {LetterSheet | null} */
  get sheet() {
    return this.#sheet;
  }

  /** @param {LetterSheet | null} value */
  set sheet(value) {
    this.#sheet = value;
    if (this.isConnected && this.#store) {
      this.onMetricsReady(this.#store.getLetter());
    }
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.buildDom();
      this.#initialized = true;
    }
    this.#attachStore();
    this.onConnect();

    if (this.watchFonts && !this.#fontsWatchStarted && document.fonts) {
      this.#fontsWatchStarted = true;
      void document.fonts.ready.then(() => {
        if (this.isConnected && this.#store) {
          this.onMetricsReady(this.#store.getLetter());
        }
      });
    }
  }

  disconnectedCallback() {
    this.#detachStore();
    this.onDisconnect();
  }

  /** One-time Light-DOM construction hook. */
  buildDom() {}

  /** Optional hook invoked on every `connectedCallback` after store attach. */
  onConnect() {}

  /** Optional cleanup hook invoked on `disconnectedCallback`. */
  onDisconnect() {}

  /**
   * Synchronizes DOM state from an immutable `Letter` snapshot.
   *
   * @param {Letter} _letter
   */
  sync(_letter) {}

  /**
   * Invoked when `sheet` is attached or bundled fonts finish loading.
   * Defaults to `sync(letter)`; subclasses may override for lighter updates.
   *
   * @param {Letter} letter
   */
  onMetricsReady(letter) {
    this.sync(letter);
  }

  #attachStore() {
    if (!this.#store) return;
    this.#store.addEventListener("change", this.#onStoreChange);
    this.sync(this.#store.getLetter());
  }

  #detachStore() {
    this.#store?.removeEventListener("change", this.#onStoreChange);
  }
}
