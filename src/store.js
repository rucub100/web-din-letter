// @ts-check

import { createDefaultLetter } from "./letter/model.js";
import { formatLocalIsoDate } from "./utils/date.js";

/**
 * @typedef {import('./letter/model.js').Letter} Letter
 * @typedef {(current: Letter) => Letter} LetterUpdater
 */

/**
 * @param {Letter} letter
 */
function assertLetterObject(letter) {
  if (!letter || typeof letter !== "object" || Array.isArray(letter)) {
    throw new TypeError("Letter state must be an object");
  }
}

/**
 * Minimal native EventTarget store holding the active Letter state (ARC-002).
 * Dispatches a `'change'` CustomEvent with `{ detail: { letter } }` on updates.
 *
 * Immutability contract: callers MUST treat returned `Letter` snapshots as
 * read-only and always commit a new object reference via `setLetter`/`updateLetter`.
 * Mutating the current snapshot in place suppresses `'change'` notifications.
 */
export class LetterStore extends EventTarget {
  /** @type {Letter} */
  #letter;

  /**
   * @param {Letter} [initialLetter]
   */
  constructor(
    initialLetter = createDefaultLetter(formatLocalIsoDate(new Date())),
  ) {
    super();
    assertLetterObject(initialLetter);
    this.#letter = initialLetter;
  }

  /**
   * Returns the current immutable Letter snapshot.
   *
   * @returns {Letter}
   */
  getLetter() {
    return this.#letter;
  }

  /**
   * Replaces the active Letter and dispatches `'change'` if the reference changed.
   *
   * @param {Letter} nextLetter
   * @returns {Letter}
   */
  setLetter(nextLetter) {
    assertLetterObject(nextLetter);
    if (Object.is(nextLetter, this.#letter)) {
      return this.#letter;
    }
    this.#letter = nextLetter;
    this.dispatchEvent(
      new CustomEvent("change", { detail: { letter: this.#letter } }),
    );
    return this.#letter;
  }

  /**
   * Computes and commits a new Letter snapshot from the current one.
   * The updater must return a new reference rather than mutating `current` in place.
   *
   * @param {LetterUpdater} updater
   * @returns {Letter}
   */
  updateLetter(updater) {
    return this.setLetter(updater(this.#letter));
  }
}

/**
 * Creates an isolated LetterStore instance (avoids import-time clock side effects).
 *
 * @param {Letter} [initialLetter]
 * @returns {LetterStore}
 */
export function createLetterStore(initialLetter) {
  return new LetterStore(initialLetter);
}
