// @ts-check
// verifies: [ARC-002], [DAT-001], [TC-001]

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createDefaultLetter } from "../../src/letter/model.js";
import { isValidIsoCalendarDate } from "../../src/letter/normalize.js";
import { createLetterStore } from "../../src/store.js";

describe("LetterStore ([ARC-002], [TC-001])", () => {
  it("initializes with a valid default local ISO date when no letter is supplied", () => {
    const store = createLetterStore();
    const letter = store.getLetter();

    assert.equal(letter.documentTemplate, "formB");
    assert.equal(letter.informationBlock.mode, "standard");
    if (letter.informationBlock.mode === "standard") {
      assert.equal(isValidIsoCalendarDate(letter.informationBlock.date), true);
    }
  });

  it("commits sequential setLetter/updateLetter changes and dispatches change events with the new snapshot", () => {
    const store = createLetterStore(createDefaultLetter("2026-12-29"));
    /** @type {string[]} */
    const observedSubjects = [];

    store.addEventListener("change", (event) => {
      const customEvent =
        /** @type {CustomEvent<{ letter: import('../../src/letter/model.js').Letter }>} */ (
          event
        );
      observedSubjects.push(customEvent.detail.letter.textArea.subject);
    });

    const next = createDefaultLetter("2026-12-30");
    next.textArea.subject = "Erster Betreff";
    assert.equal(store.setLetter(next), next);
    assert.equal(store.getLetter(), next);

    const updated = store.updateLetter((current) => ({
      ...current,
      textArea: {
        ...current.textArea,
        subject: `${current.textArea.subject} -> Zweiter`,
      },
    }));
    assert.equal(store.getLetter(), updated);
    assert.deepEqual(observedSubjects, [
      "Erster Betreff",
      "Erster Betreff -> Zweiter",
    ]);
  });

  it("suppresses change events when committing the exact same Letter reference", () => {
    const store = createLetterStore(createDefaultLetter("2026-12-29"));
    let changeCount = 0;
    store.addEventListener("change", () => {
      changeCount += 1;
    });

    store.setLetter(store.getLetter());
    store.updateLetter((current) => current);
    assert.equal(changeCount, 0);
  });

  it("rejects non-object values without corrupting state or dispatching change", () => {
    assert.throws(() => createLetterStore(/** @type {any} */ (null)), TypeError);
    assert.throws(() => createLetterStore(/** @type {any} */ ([])), TypeError);

    const initial = createDefaultLetter("2026-12-29");
    const store = createLetterStore(initial);
    let changeCount = 0;
    store.addEventListener("change", () => {
      changeCount += 1;
    });

    for (const invalid of [null, "bad", []]) {
      assert.throws(() => store.setLetter(/** @type {any} */ (invalid)), TypeError);
    }
    assert.equal(store.getLetter(), initial);
    assert.equal(changeCount, 0);
  });
});
