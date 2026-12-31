// @ts-check
// verifies: [REQ-001], [REQ-003], [REQ-004], [REQ-009], [REQ-013], [REQ-014], [DAT-001], [TC-001]

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createDefaultLetter,
  formatLocalIsoDate,
} from "../../src/letter/model.js";

describe("createDefaultLetter ([DAT-001], [TC-001])", () => {
  it("initializes a DIN 5008 Form B v1 letter with all normative defaults", () => {
    const letter = createDefaultLetter("2026-12-29");

    assert.deepEqual(letter, {
      schemaVersion: 1,
      documentTemplate: "formB",
      typography: {
        fontFamily: "ibm-plex-sans",
        baseFontSizePt: 11,
        lineHeightFactor: 1.3,
      },
      pageMarks: {
        foldMarks: true,
        punchMark: true,
      },
      pageNumbering: {
        format: "pageOfTotal",
      },
      sender: {
        name: "",
        additionalLines: [],
        streetOrPoBox: "",
        postalCode: "",
        city: "",
      },
      addressField: {
        endorsementZone: {
          returnAddress: { mode: "auto", delimiter: "·" },
          endorsements: [],
        },
        recipientAddressZone: {
          mode: "domestic",
          addresseeLines: [],
          district: "",
          streetOrPoBox: "",
          postalCode: "",
          city: "",
        },
      },
      informationBlock: {
        mode: "standard",
        referenceCodes: {
          yourReference: "",
          yourMessageDate: "",
          ourReference: "",
          ourMessageDate: "",
        },
        contactDetails: {
          name: "",
          phone: "",
          fax: "",
          email: "",
        },
        date: "2026-12-29",
      },
      textArea: {
        subject: "",
        subjectBold: true,
        subjectTopBlankLines: 2,
        salutation: "",
        letterBody: "",
        complimentaryClose: "Mit freundlichen Grüßen",
        signatureBlock: {
          companyName: "",
          handwrittenSignature: true,
          signatureSpaceLines: 3,
          prefixPosition: "inline",
          signers: [{ prefix: "", name: "", role: "" }],
        },
        enclosureNote: {
          boldHeading: true,
          items: [],
        },
        distributionNote: {
          boldHeading: true,
          items: [],
        },
      },
    });

    // Guard against visually similar dot homoglyphs (must be U+00B7 MIDDLE DOT)
    if (letter.addressField.endorsementZone.returnAddress.mode === "auto") {
      assert.equal(
        letter.addressField.endorsementZone.returnAddress.delimiter.codePointAt(0),
        0x00b7,
      );
    }
  });

  it("returns fresh independent object graphs so instances never share mutable state", () => {
    const a = createDefaultLetter("2026-12-29");
    const b = createDefaultLetter("2026-12-29");
    a.sender.name = "Changed";
    a.addressField.endorsementZone.endorsements.push("Einschreiben");
    a.textArea.signatureBlock.signers[0] = { prefix: "i. A.", name: "Max", role: "" };

    assert.equal(b.sender.name, "");
    assert.deepEqual(b.addressField.endorsementZone.endorsements, []);
    assert.deepEqual(b.textArea.signatureBlock.signers, [
      { prefix: "", name: "", role: "" },
    ]);
  });

  it("accepts empty todayIsoDate and rejects non-ISO or impossible dates", () => {
    const emptyDateLetter = createDefaultLetter("");
    assert.equal(emptyDateLetter.informationBlock.mode, "standard");
    if (emptyDateLetter.informationBlock.mode === "standard") {
      assert.equal(emptyDateLetter.informationBlock.date, "");
    }

    for (const bad of ["29.12.2026", "2026-02-29", "2026-02-30", "2026-13-01"]) {
      assert.throws(() => createDefaultLetter(bad), RangeError, bad);
    }
  });
});

describe("formatLocalIsoDate ([REQ-013], [DAT-001], [TC-001])", () => {
  it("formats local calendar dates without UTC day shifts and zero-pads components", () => {
    assert.equal(formatLocalIsoDate(new Date(2026, 11, 29, 23, 59, 59)), "2026-12-29");
    assert.equal(formatLocalIsoDate(new Date(2026, 0, 5, 0, 0, 0)), "2026-01-05");

    const earlyYear = new Date(0);
    earlyYear.setFullYear(42, 2, 7);
    assert.equal(formatLocalIsoDate(earlyYear), "0042-03-07");
  });

  it("rejects invalid dates and years outside 4-digit ISO range (0000-9999)", () => {
    assert.throws(() => formatLocalIsoDate(new Date(Number.NaN)), RangeError);
    assert.throws(
      () => formatLocalIsoDate(/** @type {any} */ ("2026-12-29")),
      RangeError,
    );

    const negativeYear = new Date(0);
    negativeYear.setFullYear(-1, 0, 1);
    assert.throws(() => formatLocalIsoDate(negativeYear), RangeError);

    const fiveDigitYear = new Date(0);
    fiveDigitYear.setFullYear(10000, 0, 1);
    assert.throws(() => formatLocalIsoDate(fiveDigitYear), RangeError);
  });
});
