// @ts-check
// verifies: [REQ-007], [REQ-008], [REQ-009], [REQ-013], [CON-001], [DAT-001], [TC-001]

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatInformationBlockLabel,
  getInformationBlockDate,
  isValidIsoCalendarDate,
  isValidOptionalIsoDate,
  normalizeLetterBody,
  normalizeLineEndings,
  parseEndorsementsText,
  parsePlainTextLines,
  projectEndorsements,
  projectInformationBlock,
  projectRecipientAddressLines,
  projectReturnAddress,
  projectTextArea,
  sanitizeSingleLine,
  splitLetterBodyParagraphs,
} from "../../src/letter/normalize.js";

describe("plain-text normalization ([REQ-013], [CON-001], [TC-001])", () => {
  it("normalizes CRLF, CR, and Unicode line/paragraph separators while preserving UTF-8", () => {
    const input =
      "Äöü ß „Zitat“ – €\r\nZeile 2\rZeile 3\u2028Zeile 4\u2029Zeile 5 · \u00A0";
    assert.equal(
      normalizeLineEndings(input),
      "Äöü ß „Zitat“ – €\nZeile 2\nZeile 3\nZeile 4\nZeile 5 · \u00A0",
    );
  });

  it("collapses single-line breaks (including space-only blank lines) while preserving UTF-8 and live trailing space", () => {
    assert.equal(sanitizeSingleLine("Zeile 1\r\nZeile 2"), "Zeile 1 Zeile 2");
    assert.equal(sanitizeSingleLine("\n\nBetreff\n\n"), "Betreff");
    assert.equal(sanitizeSingleLine("a\n \nb"), "a b");
    assert.equal(sanitizeSingleLine("a\n\t \n  b"), "a b");
    assert.equal(sanitizeSingleLine("a\u2028b"), "a b");
    assert.equal(sanitizeSingleLine("Max "), "Max ");
    assert.equal(sanitizeSingleLine("10\u00A0€ – „Test“"), "10\u00A0€ – „Test“");
  });

  it("normalizes letterBody by collapsing excess blank lines and keeping single line breaks", () => {
    const raw =
      "\r\n  \r\nAbsatz 1 Zeile 1\r\nAbsatz 1 Zeile 2\r\n\r\n\r\n\t \r\nAbsatz 2 „Äöüß“\n\n\n\nAbsatz 3\n  \n";
    assert.equal(
      normalizeLetterBody(raw),
      "Absatz 1 Zeile 1\nAbsatz 1 Zeile 2\n\nAbsatz 2 „Äöüß“\n\nAbsatz 3",
    );
    assert.deepEqual(splitLetterBodyParagraphs(raw), [
      "Absatz 1 Zeile 1\nAbsatz 1 Zeile 2",
      "Absatz 2 „Äöüß“",
      "Absatz 3",
    ]);
    assert.deepEqual(splitLetterBodyParagraphs("  \n\t\n  "), []);
  });
});

describe("ISO 8601 calendar-date validation ([REQ-009], [DAT-001], [TC-001])", () => {
  it("accepts valid calendar dates including leap years and early 4-digit years", () => {
    for (const valid of [
      "2026-12-29",
      "2024-02-29",
      "2000-02-29",
      "0050-01-01",
      "1999-01-31",
    ]) {
      assert.equal(isValidIsoCalendarDate(valid), true, valid);
      assert.equal(isValidOptionalIsoDate(valid), true, valid);
    }
    assert.equal(isValidIsoCalendarDate(""), false);
    assert.equal(isValidOptionalIsoDate(""), true);
  });

  it("rejects impossible calendar dates and non-ISO formats", () => {
    for (const invalid of [
      "2026-02-29",
      "1900-02-29",
      "2026-02-30",
      "2026-04-31",
      "2026-13-01",
      "2026-00-10",
      "2026-01-00",
      "29.12.2026",
      "2026/12/29",
      "2026-1-5",
      " 2026-12-29 ",
      "2026-12-29T00:00:00Z",
    ]) {
      assert.equal(isValidIsoCalendarDate(invalid), false, invalid);
      assert.equal(isValidOptionalIsoDate(invalid), false, invalid);
    }
  });
});

describe("zone projections ([REQ-007], [REQ-008], [REQ-009], [DAT-001], [TC-001])", () => {
  const sampleSender = {
    name: "Max Mustermann",
    additionalLines: ["Abteilung X"],
    streetOrPoBox: "Musterstraße 12",
    postalCode: "10115",
    city: "Berlin",
  };

  it("projects Rücksendeangabe (DOM-007) across off, auto (· / ,), partial/empty sender, and custom", () => {
    assert.equal(projectReturnAddress(sampleSender, { mode: "off" }), "");
    assert.equal(
      projectReturnAddress(sampleSender, { mode: "auto", delimiter: "·" }),
      "Max Mustermann · Musterstraße 12 · 10115 Berlin",
    );
    assert.equal(
      projectReturnAddress(sampleSender, { mode: "auto", delimiter: "," }),
      "Max Mustermann, Musterstraße 12, 10115 Berlin",
    );
    assert.equal(
      projectReturnAddress(
        { name: "Erika", additionalLines: [], streetOrPoBox: "", postalCode: "", city: "Hamburg" },
        { mode: "auto", delimiter: "·" },
      ),
      "Erika · Hamburg",
    );
    assert.equal(
      projectReturnAddress(
        { name: "", additionalLines: [], streetOrPoBox: "", postalCode: "", city: "" },
        { mode: "auto", delimiter: "·" },
      ),
      "",
    );
    assert.equal(
      projectReturnAddress(sampleSender, { mode: "custom", text: "  Eigene\nRücksendezeile  " }),
      "Eigene Rücksendezeile",
    );
    assert.equal(
      projectReturnAddress(sampleSender, { mode: "custom", text: "  \n  " }),
      "",
    );
  });

  it("projects Zusatz- und Vermerkzone endorsements (DOM-006) without blank lines", () => {
    assert.deepEqual(
      parsePlainTextLines("  Zeile 1 \r\n\r\n  Zeile 2\u2028Zeile 3\n  "),
      ["Zeile 1", "Zeile 2", "Zeile 3"],
    );
    assert.deepEqual(
      parseEndorsementsText("  Einschreiben \r\n\r\n  Persönlich\u2028Nicht nachsenden\n  "),
      ["Einschreiben", "Persönlich", "Nicht nachsenden"],
    );
    assert.deepEqual(parseEndorsementsText("  \n\t\n "), []);
    assert.deepEqual(
      projectEndorsements([" Einschreiben ", "   ", "Eigenhändig\nRückschein"]),
      ["Einschreiben", "Eigenhändig", "Rückschein"],
    );
  });

  it("projects domestic and international Anschriftzone (DOM-008) in order without blank lines", () => {
    assert.deepEqual(
      projectRecipientAddressLines({
        mode: "domestic",
        addresseeLines: ["Musterfirma GmbH", "   ", "Frau Dr. Erika Musterfrau"],
        district: "Mitte",
        streetOrPoBox: "Hauptstraße 5",
        postalCode: "80331",
        city: "München",
      }),
      [
        "Musterfirma GmbH",
        "Frau Dr. Erika Musterfrau",
        "Mitte",
        "Hauptstraße 5",
        "80331 München",
      ],
    );

    // Partial postal/city omits stray spaces; completely empty emits []
    assert.deepEqual(
      projectRecipientAddressLines({
        mode: "domestic",
        addresseeLines: ["Erika"],
        district: "",
        streetOrPoBox: "",
        postalCode: "",
        city: "Hamburg",
      }),
      ["Erika", "Hamburg"],
    );
    assert.deepEqual(
      projectRecipientAddressLines({
        mode: "domestic",
        addresseeLines: ["", "  "],
        district: "",
        streetOrPoBox: "",
        postalCode: "",
        city: "",
      }),
      [],
    );

    // International uppercases country (including ß -> SS) and omits empty country
    assert.deepEqual(
      projectRecipientAddressLines({
        mode: "international",
        lines: ["ACME Ltd.", "", "10 Downing Street", "LONDON SW1A 2AA"],
        country: " Großbritannien ",
      }),
      ["ACME Ltd.", "10 Downing Street", "LONDON SW1A 2AA", "GROSSBRITANNIEN"],
    );
    assert.deepEqual(
      projectRecipientAddressLines({
        mode: "international",
        lines: ["ACME Ltd."],
        country: "   ",
      }),
      ["ACME Ltd."],
    );
  });

  it("projects standard Informationsblock (DOM-009) in canonical order with German Leitwörter", () => {
    const groups = projectInformationBlock({
      mode: "standard",
      referenceCodes: {
        yourReference: "YZ-1",
        yourMessageDate: "2026-12-01",
        ourReference: "UZ-2",
        ourMessageDate: "2026-12-10",
      },
      contactDetails: {
        name: "Max Mustermann",
        phone: "+49 30 123456",
        fax: "+49 30 123457",
        email: "max@example.org",
      },
      date: "2026-12-29",
    });

    assert.deepEqual(groups, [
      {
        entries: [
          { label: "Ihr Zeichen", value: "YZ-1" },
          { label: "Ihre Nachricht vom", value: "2026-12-01" },
          { label: "Unser Zeichen", value: "UZ-2" },
          { label: "Unsere Nachricht vom", value: "2026-12-10" },
        ],
      },
      {
        entries: [
          { label: "Name", value: "Max Mustermann" },
          { label: "Telefon", value: "+49 30 123456" },
          { label: "Telefax", value: "+49 30 123457" },
          { label: "E-Mail", value: "max@example.org" },
        ],
      },
      {
        entries: [{ label: "Datum", value: "2026-12-29" }],
      },
    ]);
  });

  it("collapses empty/middle groups and omits invalid ISO dates in standard Informationsblock", () => {
    // Middle group (contactDetails) omitted cleanly; invalid dates dropped
    const collapsed = projectInformationBlock({
      mode: "standard",
      referenceCodes: {
        yourReference: "AZ-9",
        yourMessageDate: "2026-02-30",
        ourReference: "",
        ourMessageDate: "29.12.2026",
      },
      contactDetails: { name: "", phone: "", fax: "", email: "" },
      date: "2026-12-29",
    });
    assert.deepEqual(collapsed, [
      { entries: [{ label: "Ihr Zeichen", value: "AZ-9" }] },
      { entries: [{ label: "Datum", value: "2026-12-29" }] },
    ]);

    // Fully empty or invalid-only block collapses to []
    assert.deepEqual(
      projectInformationBlock({
        mode: "standard",
        referenceCodes: {
          yourReference: "  ",
          yourMessageDate: "2026-02-30",
          ourReference: "",
          ourMessageDate: "",
        },
        contactDetails: { name: "", phone: "", fax: "", email: "" },
        date: "2026-13-01",
      }),
      [],
    );
  });

  it("projects custom Informationsblock and resolves print date across standard and custom modes", () => {
    /** @type {import('../../src/letter/model.js').InformationBlock} */
    const customBlock = {
      mode: "custom",
      groups: [
        { entries: [{ label: "  ", value: "  " }] },
        {
          entries: [
            { label: "Datum", value: "29.12.2026" },
            { label: "Kundennummer", value: "4711" },
          ],
        },
        { entries: [{ label: "Datum", value: "2026-12-29" }] },
      ],
    };

    assert.deepEqual(projectInformationBlock(customBlock), [
      {
        entries: [
          { label: "Datum", value: "29.12.2026" },
          { label: "Kundennummer", value: "4711" },
        ],
      },
      { entries: [{ label: "Datum", value: "2026-12-29" }] },
    ]);
    assert.equal(getInformationBlockDate(customBlock), "2026-12-29");
    assert.equal(
      getInformationBlockDate({
        mode: "custom",
        groups: [{ entries: [{ label: "Datum:", value: "2026-12-29" }] }],
      }),
      "2026-12-29",
    );
    assert.equal(
      getInformationBlockDate({
        mode: "custom",
        groups: [{ entries: [{ label: "Datum", value: "29.12.2026" }] }],
      }),
      "",
    );

    assert.equal(formatInformationBlockLabel("Name"), "Name:");
    assert.equal(formatInformationBlockLabel("  Ihr Zeichen:  "), "Ihr Zeichen:");
    assert.equal(formatInformationBlockLabel("   "), "");

    assert.equal(
      getInformationBlockDate({
        mode: "standard",
        referenceCodes: {
          yourReference: "",
          yourMessageDate: "",
          ourReference: "",
          ourMessageDate: "",
        },
        contactDetails: { name: "", phone: "", fax: "", email: "" },
        date: "2026-02-30",
      }),
      "",
    );
  });

  it("projects Textfeld (DOM-023) core elements, collapses body blank lines, and reserves signature space", () => {
    const full = projectTextArea({
      subject: "  Kündigung\r\nMietvertrag  ",
      subjectBold: true,
      subjectTopBlankLines: 3,
      salutation: " Sehr geehrte Damen und Herren,\n ",
      letterBody:
        "\n\nAbsatz 1 Zeile 1\r\nAbsatz 1 Zeile 2\n\n\n\t \nAbsatz 2 „Äöüß“\n\n",
      complimentaryClose: " Mit freundlichen Grüßen ",
      signatureBlock: {
        companyName: "",
        handwrittenSignature: true,
        signatureSpaceLines: 3,
        prefixPosition: "inline",
        signers: [{ prefix: "", name: " Max\nMustermann ", role: "" }],
      },
      enclosureNote: { boldHeading: true, items: [] },
      distributionNote: { boldHeading: true, items: [] },
    });

    assert.deepEqual(full, {
      subject: "Kündigung Mietvertrag",
      subjectBold: true,
      subjectTopBlankLines: 3,
      salutation: "Sehr geehrte Damen und Herren,",
      bodyParagraphs: [
        "Absatz 1 Zeile 1\nAbsatz 1 Zeile 2",
        "Absatz 2 „Äöüß“",
      ],
      complimentaryClose: "Mit freundlichen Grüßen",
      signatureBlock: {
        handwrittenSignature: true,
        signatureSpaceLines: 3,
        reserveSignatureSpace: true,
        signerName: "Max Mustermann",
      },
    });

    // Empty signer name with non-empty Grußformel still reserves >= 3 signature lines
    const emptySigner = projectTextArea({
      subject: "  ",
      subjectBold: true,
      subjectTopBlankLines: 2,
      salutation: "",
      letterBody: "   \n\n  ",
      complimentaryClose: "Mit freundlichen Grüßen",
      signatureBlock: {
        companyName: "",
        handwrittenSignature: true,
        signatureSpaceLines: 1,
        prefixPosition: "inline",
        signers: [{ prefix: "", name: "  ", role: "" }],
      },
      enclosureNote: { boldHeading: true, items: [] },
      distributionNote: { boldHeading: true, items: [] },
    });

    assert.equal(emptySigner.subject, "");
    assert.deepEqual(emptySigner.bodyParagraphs, []);
    assert.equal(emptySigner.signatureBlock.signerName, "");
    assert.equal(emptySigner.signatureBlock.signatureSpaceLines, 3);
    assert.equal(emptySigner.signatureBlock.reserveSignatureSpace, true);

    // Empty Grußformel does not reserve dangling signature space below it
    const emptyClose = projectTextArea({
      subject: "",
      subjectBold: false,
      subjectTopBlankLines: 2,
      salutation: "",
      letterBody: "Text",
      complimentaryClose: "   ",
      signatureBlock: {
        companyName: "",
        handwrittenSignature: true,
        signatureSpaceLines: 3,
        prefixPosition: "inline",
        signers: [],
      },
      enclosureNote: { boldHeading: true, items: [] },
      distributionNote: { boldHeading: true, items: [] },
    });
    assert.equal(emptyClose.complimentaryClose, "");
    assert.equal(emptyClose.signatureBlock.reserveSignatureSpace, false);
    assert.equal(emptyClose.signatureBlock.signerName, "");
  });
});
