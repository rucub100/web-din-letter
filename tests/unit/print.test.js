// @ts-check
// verifies: [REQ-016], [UC-002], [TC-010]

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createDefaultLetter } from "../../src/letter/model.js";
import { bindPrintController } from "../../src/print.js";
import { createLetterStore } from "../../src/store.js";

/**
 * Creates a minimal in-memory window/document/requestTarget harness for testing
 * `bindPrintController` without a browser DOM.
 *
 * @param {string} initialTitle
 */
function createPrintHarness(initialTitle = "Web DIN Letter — DIN-5008-Brief") {
  const winTarget = new EventTarget();
  const requestTarget = new EventTarget();
  const doc = { title: initialTitle };
  let printCalls = 0;

  /** @type {import('../../src/print.js').PrintWindow} */
  const win = {
    addEventListener: (type, listener) => winTarget.addEventListener(type, listener),
    removeEventListener: (type, listener) => winTarget.removeEventListener(type, listener),
    print: () => {
      printCalls += 1;
      winTarget.dispatchEvent(new Event("beforeprint"));
      winTarget.dispatchEvent(new Event("afterprint"));
    },
  };

  return {
    win,
    winTarget,
    doc,
    requestTarget,
    getPrintCalls: () => printCalls,
  };
}

describe("Print controller ([REQ-016], [UC-002])", () => {
  it("swaps document.title on beforeprint and restores original title on afterprint across all 4 filename cases", () => {
    const store = createLetterStore(createDefaultLetter("2026-12-29"));
    const harness = createPrintHarness("Web DIN Letter — DIN-5008-Brief");
    const dispose = bindPrintController({
      getLetter: () => store.getLetter(),
      win: harness.win,
      doc: harness.doc,
      requestTarget: harness.requestTarget,
    });

    const cases = [
      { date: "2026-12-29", subject: "Kündigung Mietvertrag", expected: "2026-12-29_kuendigung_mietvertrag" },
      { date: "2026-12-29", subject: "", expected: "2026-12-29_brief" },
      { date: "", subject: "Kündigung Mietvertrag", expected: "kuendigung_mietvertrag" },
      { date: "", subject: "", expected: "brief" },
    ];

    for (const { date, subject, expected } of cases) {
      store.updateLetter((letter) => ({
        ...letter,
        informationBlock:
          letter.informationBlock.mode === "standard"
            ? { ...letter.informationBlock, date }
            : letter.informationBlock,
        textArea: { ...letter.textArea, subject },
      }));

      const snapshotBefore = store.getLetter();

      harness.winTarget.dispatchEvent(new Event("beforeprint"));
      assert.equal(harness.doc.title, expected);

      harness.winTarget.dispatchEvent(new Event("afterprint"));
      assert.equal(harness.doc.title, "Web DIN Letter — DIN-5008-Brief");
      assert.strictEqual(store.getLetter(), snapshotBefore);
    }

    dispose();
  });

  it("handles print-request events, duplicate beforeprint, stray afterprint, and clean disposal", () => {
    const initial = createDefaultLetter("2026-12-29");
    initial.textArea.subject = "Kündigung Mietvertrag";
    const store = createLetterStore(initial);
    const harness = createPrintHarness("Originaltitel");

    /** @type {string[]} */
    const titlesDuringPrint = [];
    const dispose = bindPrintController({
      getLetter: () => store.getLetter(),
      win: harness.win,
      doc: harness.doc,
      requestTarget: harness.requestTarget,
    });

    // Stray afterprint before any beforeprint leaves title untouched
    harness.winTarget.dispatchEvent(new Event("afterprint"));
    assert.equal(harness.doc.title, "Originaltitel");

    // Duplicate beforeprint must preserve original title rather than overwriting with filename
    harness.winTarget.dispatchEvent(new Event("beforeprint"));
    assert.equal(harness.doc.title, "2026-12-29_kuendigung_mietvertrag");
    harness.winTarget.dispatchEvent(new Event("beforeprint"));
    harness.winTarget.dispatchEvent(new Event("afterprint"));
    assert.equal(harness.doc.title, "Originaltitel");

    // print-request triggers win.print(), observing swapped title in between
    harness.winTarget.addEventListener("beforeprint", () => {
      titlesDuringPrint.push(harness.doc.title);
    });
    harness.requestTarget.dispatchEvent(new Event("print-request"));
    assert.equal(harness.getPrintCalls(), 1);
    assert.deepEqual(titlesDuringPrint, ["2026-12-29_kuendigung_mietvertrag"]);
    assert.equal(harness.doc.title, "Originaltitel");

    // Disposal mid-print restores title and detaches listeners
    harness.winTarget.dispatchEvent(new Event("beforeprint"));
    assert.equal(harness.doc.title, "2026-12-29_kuendigung_mietvertrag");
    dispose();
    assert.equal(harness.doc.title, "Originaltitel");

    harness.requestTarget.dispatchEvent(new Event("print-request"));
    assert.equal(harness.getPrintCalls(), 1);
  });
});
