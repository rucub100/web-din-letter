// @ts-check
// verifies: [REQ-016], [DAT-001], [CON-001], [TC-001]

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createDefaultLetter } from "../../src/letter/model.js";
import {
  composePrintFilename,
  formatPrintFilename,
  sanitizeSubjectSlug,
} from "../../src/letter/print-filename.js";

describe("Save-as-PDF filename sanitization & composition ([REQ-016], [TC-001])", () => {
  it("transliterates German characters (NFC, NFD, ẞ), strips diacritics, and handles multiline/non-Latin input", () => {
    assert.equal(sanitizeSubjectSlug("ÄÖÜäöüßẞ"), "aeoeueaeoeuessss");
    assert.equal(sanitizeSubjectSlug("Ku\u0308ndigung"), "kuendigung");
    assert.equal(
      sanitizeSubjectSlug("Café Résumé naïve — Überprüfung!"),
      "cafe_resume_naive_ueberpruefung",
    );
    assert.equal(
      sanitizeSubjectSlug("Kündigung\nMietvertrag  —  Rechnung 2026-01"),
      "kuendigung_mietvertrag_rechnung_2026_01",
    );
    assert.equal(sanitizeSubjectSlug("!!! --- ..."), "");
    assert.equal(sanitizeSubjectSlug("日本語"), "");
  });

  it("caps slugs at 60 characters and trims trailing underscores left by truncation", () => {
    assert.equal(sanitizeSubjectSlug("a".repeat(75)), "a".repeat(60));

    for (const boundaryInput of [
      `${"a".repeat(59)}_rest`,
      `${"a".repeat(59)}!!!rest`,
    ]) {
      const truncated = sanitizeSubjectSlug(boundaryInput);
      assert.equal(truncated, "a".repeat(59));
      assert.ok(!truncated.endsWith("_"));
    }
  });

  it("implements all 4 filename composition cases and ignores invalid dates", () => {
    assert.equal(
      composePrintFilename("2026-12-29", "Kündigung Mietvertrag (Nr. 4)!"),
      "2026-12-29_kuendigung_mietvertrag_nr_4",
    );
    assert.equal(composePrintFilename("2026-12-29", ""), "2026-12-29_brief");
    assert.equal(composePrintFilename("2026-12-29", "!!!"), "2026-12-29_brief");
    assert.equal(composePrintFilename("2026-12-29", "日本語"), "2026-12-29_brief");
    assert.equal(
      composePrintFilename("", "Kündigung Mietvertrag"),
      "kuendigung_mietvertrag",
    );
    assert.equal(composePrintFilename("", ""), "brief");
    assert.equal(composePrintFilename("2026-02-30", "Antrag"), "antrag");
    assert.equal(composePrintFilename("2026-02-30", ""), "brief");
  });

  it("extracts date and subject from Letter in both standard and custom informationBlock modes", () => {
    const standardLetter = createDefaultLetter("2026-12-29");
    standardLetter.textArea.subject = "Kündigung Mietvertrag (Nr. 4)!";
    assert.equal(
      formatPrintFilename(standardLetter),
      "2026-12-29_kuendigung_mietvertrag_nr_4",
    );

    const customLetter = createDefaultLetter("");
    customLetter.informationBlock = {
      mode: "custom",
      groups: [
        { entries: [{ label: "Datum", value: "29.12.2026" }] },
        { entries: [{ label: "Datum", value: "2026-12-29" }] },
      ],
    };
    customLetter.textArea.subject = "Antrag auf Auskunft";
    assert.equal(formatPrintFilename(customLetter), "2026-12-29_antrag_auf_auskunft");
  });
});
