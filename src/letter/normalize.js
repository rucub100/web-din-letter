// @ts-check

import { TYPOGRAPHY_RULES } from "./geometry.js";

/**
 * @typedef {import('./model.js').Sender} Sender
 * @typedef {import('./model.js').ReturnAddress} ReturnAddress
 * @typedef {import('./model.js').RecipientAddressZone} RecipientAddressZone
 * @typedef {import('./model.js').InformationBlock} InformationBlock
 * @typedef {import('./model.js').InformationBlockEntry} InformationBlockEntry
 * @typedef {import('./model.js').InformationBlockGroup} InformationBlockGroup
 * @typedef {import('./model.js').SubjectTopBlankLines} SubjectTopBlankLines
 * @typedef {import('./model.js').TextArea} TextArea
 */

/**
 * @typedef {Object} SignatureBlockProjection
 * @property {boolean} handwrittenSignature
 * @property {number} signatureSpaceLines
 * @property {boolean} reserveSignatureSpace
 * @property {string} signerName
 */

/**
 * @typedef {Object} TextAreaProjection
 * @property {string} subject
 * @property {boolean} subjectBold
 * @property {SubjectTopBlankLines} subjectTopBlankLines
 * @property {string} salutation
 * @property {string[]} bodyParagraphs
 * @property {string} complimentaryClose
 * @property {SignatureBlockProjection} signatureBlock
 */

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Normalizes `\r\n`, `\r`, and Unicode line/paragraph separators (`\u2028`, `\u2029`) to `\n`,
 * preserving all other UTF-8 / ISO/IEC 10646 characters.
 *
 * @param {string} text
 * @returns {string}
 */
export function normalizeLineEndings(text) {
  return text.replace(/\r\n?|[\u2028\u2029]/g, "\n");
}

/**
 * Removes line breaks for single-line fields while preserving interior Unicode characters (including NBSP).
 *
 * @param {string} text
 * @returns {string}
 */
export function sanitizeSingleLine(text) {
  return normalizeLineEndings(text)
    .replace(/^\n+|\n+$/g, "")
    .replace(/[ \t]*(?:\n[ \t]*)+/g, " ");
}

/**
 * Normalizes `letterBody` plain text:
 * - normalizes line endings to `\n`
 * - ignores leading/trailing blank lines (including space/tab-only lines)
 * - collapses `\n{3,}` into a single blank line (`\n\n`)
 * - preserves single `\n` line breaks inside paragraphs
 *
 * @param {string} text
 * @returns {string}
 */
export function normalizeLetterBody(text) {
  return normalizeLineEndings(text)
    .replace(/^[ \t]+$/gm, "")
    .replace(/^\n+|\n+$/g, "")
    .replace(/\n{3,}/g, "\n\n");
}

/**
 * Splits normalized `letterBody` into paragraphs (preserving single `\n` within each paragraph).
 *
 * @param {string} text
 * @returns {string[]}
 */
export function splitLetterBodyParagraphs(text) {
  const normalized = normalizeLetterBody(text);
  return normalized === "" ? [] : normalized.split("\n\n");
}

/**
 * Validates a strict non-empty ISO 8601 calendar date (`YYYY-MM-DD`).
 * Rejects nonexistent dates (e.g. `2026-02-29`, `2026-02-30`, `2026-13-01`) and non-ISO formats.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function isValidIsoCalendarDate(value) {
  if (typeof value !== "string") return false;
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validates an optional ISO 8601 calendar date (`''` or valid `YYYY-MM-DD`).
 *
 * @param {string} value
 * @returns {boolean}
 */
export function isValidOptionalIsoDate(value) {
  return value === "" || isValidIsoCalendarDate(value);
}

/**
 * Sanitizes and trims a single-line field for zone projection.
 *
 * @param {string} value
 * @returns {string}
 */
function cleanField(value) {
  return sanitizeSingleLine(value).trim();
}

/**
 * Returns a cleaned valid ISO 8601 calendar date (`YYYY-MM-DD`), or `''` if absent/invalid.
 *
 * @param {string} value
 * @returns {string}
 */
function cleanIsoDate(value) {
  const cleaned = cleanField(value);
  return isValidIsoCalendarDate(cleaned) ? cleaned : "";
}

/**
 * @param {string} postalCode
 * @param {string} city
 * @returns {string}
 */
function formatPostalCity(postalCode, city) {
  return [cleanField(postalCode), cleanField(city)].filter(Boolean).join(" ");
}

/**
 * Projects DOM-007 (Rücksendeangabe) to a single rendered line, or `''` when omitted/empty.
 *
 * @param {Sender} sender
 * @param {ReturnAddress} returnAddress
 * @returns {string}
 */
export function projectReturnAddress(sender, returnAddress) {
  if (returnAddress.mode === "off") {
    return "";
  }

  if (returnAddress.mode === "custom") {
    return cleanField(returnAddress.text);
  }

  const postalCity = formatPostalCity(sender.postalCode, sender.city);
  const parts = [
    cleanField(sender.name),
    cleanField(sender.streetOrPoBox),
    postalCity,
  ].filter(Boolean);

  if (parts.length === 0) return "";
  const separator = returnAddress.delimiter === "," ? ", " : " · ";
  return parts.join(separator);
}

/**
 * Splits plain-text multi-line input into non-empty trimmed lines (UTF-8, REQ-013).
 *
 * @param {string} text
 * @returns {string[]}
 */
export function parsePlainTextLines(text) {
  return normalizeLineEndings(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Splits plain-text endorsement input into non-empty trimmed lines (DOM-006).
 *
 * @param {string} text
 * @returns {string[]}
 */
export function parseEndorsementsText(text) {
  return parsePlainTextLines(text);
}

/**
 * Projects DOM-006 (Zusatz- und Vermerkzone) endorsement entries to non-empty trimmed single lines.
 *
 * @param {readonly string[]} endorsements
 * @returns {string[]}
 */
export function projectEndorsements(endorsements) {
  /** @type {string[]} */
  const lines = [];
  for (const entry of endorsements) {
    for (const part of parseEndorsementsText(entry)) {
      lines.push(part);
    }
  }
  return lines;
}

/**
 * Projects DOM-008 (Anschriftzone) to non-empty ordered lines with blank/whitespace lines removed.
 *
 * @param {RecipientAddressZone} recipientAddressZone
 * @returns {string[]}
 */
export function projectRecipientAddressLines(recipientAddressZone) {
  if (recipientAddressZone.mode === "international") {
    const lines = recipientAddressZone.lines.map(cleanField).filter(Boolean);
    const country = cleanField(recipientAddressZone.country).toUpperCase();
    if (country !== "") {
      lines.push(country);
    }
    return lines;
  }

  const postalCity = formatPostalCity(
    recipientAddressZone.postalCode,
    recipientAddressZone.city,
  );

  const rawLines = [
    ...recipientAddressZone.addresseeLines,
    recipientAddressZone.district,
    recipientAddressZone.streetOrPoBox,
    postalCity,
  ];
  return rawLines.map(cleanField).filter(Boolean);
}

/**
 * Projects DOM-009 (Informationsblock) into populated groups in canonical DIN 5008 order,
 * omitting empty entries and empty groups.
 *
 * @param {InformationBlock} informationBlock
 * @returns {InformationBlockGroup[]}
 */
export function projectInformationBlock(informationBlock) {
  if (informationBlock.mode === "custom") {
    /** @type {InformationBlockGroup[]} */
    const groups = [];
    for (const group of informationBlock.groups) {
      const entries = group.entries
        .map((entry) => ({
          label: cleanField(entry.label),
          value: cleanField(entry.value),
        }))
        .filter((entry) => entry.label !== "" || entry.value !== "");

      if (entries.length > 0) {
        groups.push({ entries });
      }
    }
    return groups;
  }

  const { referenceCodes, contactDetails, date } = informationBlock;

  /** @type {InformationBlockEntry[][]} */
  const canonicalGroups = [
    [
      { label: "Ihr Zeichen", value: cleanField(referenceCodes.yourReference) },
      {
        label: "Ihre Nachricht vom",
        value: cleanIsoDate(referenceCodes.yourMessageDate),
      },
      {
        label: "Unser Zeichen",
        value: cleanField(referenceCodes.ourReference),
      },
      {
        label: "Unsere Nachricht vom",
        value: cleanIsoDate(referenceCodes.ourMessageDate),
      },
    ],
    [
      { label: "Name", value: cleanField(contactDetails.name) },
      { label: "Telefon", value: cleanField(contactDetails.phone) },
      { label: "Telefax", value: cleanField(contactDetails.fax) },
      { label: "E-Mail", value: cleanField(contactDetails.email) },
    ],
    [{ label: "Datum", value: cleanIsoDate(date) }],
  ];

  return canonicalGroups
    .map((entries) => ({
      entries: entries.filter((entry) => entry.value !== ""),
    }))
    .filter((group) => group.entries.length > 0);
}

/**
 * Formats a rendered DIN 5008 `Leitwort` ([DOM-030]) with a single trailing colon (`:`),
 * returning `''` for empty/whitespace labels and avoiding duplicate colons ([REQ-009], [DAT-001]).
 *
 * @param {string} label
 * @returns {string}
 */
export function formatInformationBlockLabel(label) {
  const cleaned = cleanField(label);
  if (cleaned === "") {
    return "";
  }
  return cleaned.endsWith(":") ? cleaned : `${cleaned}:`;
}

/**
 * Extracts the valid ISO calendar date from DOM-009 for export/print filenames ([REQ-016]),
 * or `''` if absent/invalid.
 *
 * @param {InformationBlock} informationBlock
 * @returns {string}
 */
export function getInformationBlockDate(informationBlock) {
  if (informationBlock.mode === "standard") {
    return cleanIsoDate(informationBlock.date);
  }

  for (const group of informationBlock.groups) {
    for (const entry of group.entries) {
      if (cleanField(entry.label).replace(/:$/, "") === "Datum") {
        const value = cleanIsoDate(entry.value);
        if (value !== "") {
          return value;
        }
      }
    }
  }
  return "";
}

/**
 * Projects DOM-023 (`Textfeld`) core M1 elements into normalized render-ready fields
 * (REQ-010, REQ-013, DAT-001, DAT-002).
 *
 * @param {TextArea} textArea
 * @returns {TextAreaProjection}
 */
export function projectTextArea(textArea) {
  const subject = cleanField(textArea.subject);
  const salutation = cleanField(textArea.salutation);
  const bodyParagraphs = splitLetterBodyParagraphs(textArea.letterBody);
  const complimentaryClose = cleanField(textArea.complimentaryClose);

  const handwrittenSignature = Boolean(
    textArea.signatureBlock.handwrittenSignature,
  );
  const rawSignatureLines = Number.isFinite(
    textArea.signatureBlock.signatureSpaceLines,
  )
    ? Math.trunc(textArea.signatureBlock.signatureSpaceLines)
    : 0;
  const signatureSpaceLines = handwrittenSignature
    ? Math.max(
        TYPOGRAPHY_RULES.textAreaBlankLines.minSignatureSpace,
        rawSignatureLines,
      )
    : 0;
  const signerName = cleanField(textArea.signatureBlock.signers[0]?.name ?? "");

  return {
    subject,
    subjectBold: Boolean(textArea.subjectBold),
    subjectTopBlankLines: textArea.subjectTopBlankLines === 3 ? 3 : 2,
    salutation,
    bodyParagraphs,
    complimentaryClose,
    signatureBlock: {
      handwrittenSignature,
      signatureSpaceLines,
      reserveSignatureSpace: handwrittenSignature && complimentaryClose !== "",
      signerName,
    },
  };
}
