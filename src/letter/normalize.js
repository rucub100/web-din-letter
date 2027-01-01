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
 *
 * @typedef {{
 *   handwrittenSignature: boolean,
 *   signatureSpaceLines: number,
 *   reserveSignatureSpace: boolean,
 *   signerName: string,
 * }} SignatureBlockProjection
 * @typedef {{
 *   subject: string,
 *   subjectBold: boolean,
 *   subjectTopBlankLines: SubjectTopBlankLines,
 *   salutation: string,
 *   bodyParagraphs: string[],
 *   complimentaryClose: string,
 *   signatureBlock: SignatureBlockProjection,
 * }} TextAreaProjection
 */

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Normalizes `\r\n`, `\r`, and Unicode line/paragraph separators (`\u2028`, `\u2029`) to `\n`.
 *
 * @param {string} text
 * @returns {string}
 */
export function normalizeLineEndings(text) {
  return text.replace(/\r\n?|[\u2028\u2029]/g, "\n");
}

/**
 * Removes line breaks for single-line fields while preserving interior UTF-8 characters.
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
 * Normalizes `letterBody` plain text: strips outer blank lines, collapses `\n{3,}` to `\n\n`,
 * and preserves single `\n` line breaks inside paragraphs.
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
 * Splits normalized `letterBody` into paragraphs (preserving single `\n` within paragraphs).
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

/** @param {string} value */
const cleanField = (value) => sanitizeSingleLine(value).trim();

/** @param {string} value */
const cleanIsoDate = (value) => {
  const cleaned = cleanField(value);
  return isValidIsoCalendarDate(cleaned) ? cleaned : "";
};

/**
 * @param {string} postalCode
 * @param {string} city
 */
const formatPostalCity = (postalCode, city) =>
  [cleanField(postalCode), cleanField(city)].filter(Boolean).join(" ");

/**
 * Projects DOM-007 (Rücksendeangabe) to a single rendered line, or `''` when omitted/empty.
 *
 * @param {Sender} sender
 * @param {ReturnAddress} returnAddress
 * @returns {string}
 */
export function projectReturnAddress(sender, returnAddress) {
  if (returnAddress.mode === "off") return "";
  if (returnAddress.mode === "custom") return cleanField(returnAddress.text);

  const parts = [
    cleanField(sender.name),
    cleanField(sender.streetOrPoBox),
    formatPostalCity(sender.postalCode, sender.city),
  ].filter(Boolean);
  return parts.join(returnAddress.delimiter === "," ? ", " : " · ");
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

/** Splits plain-text endorsement input into non-empty trimmed lines (DOM-006). */
export const parseEndorsementsText = parsePlainTextLines;

/**
 * Projects DOM-006 (Zusatz- und Vermerkzone) endorsement entries to non-empty trimmed lines.
 *
 * @param {readonly string[]} endorsements
 * @returns {string[]}
 */
export function projectEndorsements(endorsements) {
  return endorsements.flatMap(parsePlainTextLines);
}

/**
 * Projects DOM-008 (Anschriftzone) to non-empty ordered lines with blank lines removed.
 *
 * @param {RecipientAddressZone} recipientAddressZone
 * @returns {string[]}
 */
export function projectRecipientAddressLines(recipientAddressZone) {
  if (recipientAddressZone.mode === "international") {
    const lines = recipientAddressZone.lines.map(cleanField).filter(Boolean);
    const country = cleanField(recipientAddressZone.country).toUpperCase();
    if (country !== "") lines.push(country);
    return lines;
  }

  return [
    ...recipientAddressZone.addresseeLines,
    recipientAddressZone.district,
    recipientAddressZone.streetOrPoBox,
    formatPostalCity(recipientAddressZone.postalCode, recipientAddressZone.city),
  ]
    .map(cleanField)
    .filter(Boolean);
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
    return informationBlock.groups
      .map((group) => ({
        entries: group.entries
          .map(({ label, value }) => ({
            label: cleanField(label),
            value: cleanField(value),
          }))
          .filter((entry) => entry.label !== "" || entry.value !== ""),
      }))
      .filter((group) => group.entries.length > 0);
  }

  const { referenceCodes: refs, contactDetails: contact, date } = informationBlock;
  /** @type {InformationBlockEntry[][]} */
  const canonicalGroups = [
    [
      { label: "Ihr Zeichen", value: cleanField(refs.yourReference) },
      { label: "Ihre Nachricht vom", value: cleanIsoDate(refs.yourMessageDate) },
      { label: "Unser Zeichen", value: cleanField(refs.ourReference) },
      { label: "Unsere Nachricht vom", value: cleanIsoDate(refs.ourMessageDate) },
    ],
    [
      { label: "Name", value: cleanField(contact.name) },
      { label: "Telefon", value: cleanField(contact.phone) },
      { label: "Telefax", value: cleanField(contact.fax) },
      { label: "E-Mail", value: cleanField(contact.email) },
    ],
    [{ label: "Datum", value: cleanIsoDate(date) }],
  ];

  return canonicalGroups
    .map((entries) => ({ entries: entries.filter((entry) => entry.value !== "") }))
    .filter((group) => group.entries.length > 0);
}

/**
 * Formats a rendered DIN 5008 `Leitwort` ([DOM-030]) with a single trailing colon (`:`).
 *
 * @param {string} label
 * @returns {string}
 */
export function formatInformationBlockLabel(label) {
  const cleaned = cleanField(label);
  if (cleaned === "") return "";
  return cleaned.endsWith(":") ? cleaned : `${cleaned}:`;
}

/**
 * Extracts the valid ISO calendar date from DOM-009 for export/print filenames ([REQ-016]).
 *
 * @param {InformationBlock} informationBlock
 * @returns {string}
 */
export function getInformationBlockDate(informationBlock) {
  if (informationBlock.mode === "standard") return cleanIsoDate(informationBlock.date);

  for (const group of informationBlock.groups) {
    for (const entry of group.entries) {
      if (cleanField(entry.label).replace(/:$/, "") === "Datum") {
        const value = cleanIsoDate(entry.value);
        if (value !== "") return value;
      }
    }
  }
  return "";
}

/**
 * Projects DOM-023 (`Textfeld`) core M1 elements into normalized render-ready fields.
 *
 * @param {TextArea} textArea
 * @returns {TextAreaProjection}
 */
export function projectTextArea(textArea) {
  const complimentaryClose = cleanField(textArea.complimentaryClose);
  const handwrittenSignature = Boolean(textArea.signatureBlock.handwrittenSignature);
  const rawSignatureLines = Number.isFinite(textArea.signatureBlock.signatureSpaceLines)
    ? Math.trunc(textArea.signatureBlock.signatureSpaceLines)
    : 0;

  return {
    subject: cleanField(textArea.subject),
    subjectBold: Boolean(textArea.subjectBold),
    subjectTopBlankLines: textArea.subjectTopBlankLines === 3 ? 3 : 2,
    salutation: cleanField(textArea.salutation),
    bodyParagraphs: splitLetterBodyParagraphs(textArea.letterBody),
    complimentaryClose,
    signatureBlock: {
      handwrittenSignature,
      signatureSpaceLines: handwrittenSignature
        ? Math.max(TYPOGRAPHY_RULES.textAreaBlankLines.minSignatureSpace, rawSignatureLines)
        : 0,
      reserveSignatureSpace: handwrittenSignature && complimentaryClose !== "",
      signerName: cleanField(textArea.signatureBlock.signers[0]?.name ?? ""),
    },
  };
}
