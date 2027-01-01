// @ts-check

import {
  getInformationBlockDate,
  isValidIsoCalendarDate,
} from "./normalize.js";

/** @typedef {import('./model.js').Letter} Letter */

export const MAX_SUBJECT_SLUG_LENGTH = 60;
export const FALLBACK_PRINT_FILENAME = "brief";

/** @type {Readonly<Record<string, string>>} */
const GERMAN_TRANSLITERATIONS = Object.freeze({
  ä: "ae",
  ö: "oe",
  ü: "ue",
  ß: "ss",
  Ä: "ae",
  Ö: "oe",
  Ü: "ue",
  ẞ: "ss",
});

const GERMAN_CHAR_RE = /[äöüßÄÖÜẞ]/g;

/**
 * Converts a letter subject (`Betreff`, [DOM-010]) into a filename-safe ASCII slug ([REQ-016]):
 * - transliterates German `ä/ö/ü/ß` (and `Ä/Ö/Ü/ẞ`) to `ae/oe/ue/ss`
 * - strips remaining Unicode diacritics via NFKD normalization
 * - lowercases and replaces runs of non-`[a-z0-9]` characters with `'_'`
 * - trims leading/trailing `'_'`, caps at 60 characters, and trims any trailing `'_'` after truncation
 *
 * @param {string} subject
 * @returns {string}
 */
export function sanitizeSubjectSlug(subject) {
  if (typeof subject !== "string" || subject === "") {
    return "";
  }

  return subject
    .normalize("NFC")
    .replace(GERMAN_CHAR_RE, (char) => GERMAN_TRANSLITERATIONS[char] ?? char)
    .normalize("NFKD")
    .replace(/\p{Mn}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, MAX_SUBJECT_SLUG_LENGTH)
    .replace(/_+$/g, "");
}

/**
 * Composes a Save-as-PDF filename from an optional ISO calendar date and subject ([REQ-016]):
 * - valid date + non-empty slug -> `<YYYY-MM-DD>_<slug>`
 * - valid date + empty slug     -> `<YYYY-MM-DD>_brief`
 * - empty/invalid date + slug   -> `<slug>`
 * - empty/invalid date + empty  -> `brief`
 *
 * @param {string} isoDate
 * @param {string} subject
 * @returns {string}
 */
export function composePrintFilename(isoDate, subject) {
  const validDate = isValidIsoCalendarDate(isoDate) ? isoDate : "";
  const slug = sanitizeSubjectSlug(subject);

  if (validDate !== "") {
    return slug !== ""
      ? `${validDate}_${slug}`
      : `${validDate}_${FALLBACK_PRINT_FILENAME}`;
  }
  return slug !== "" ? slug : FALLBACK_PRINT_FILENAME;
}

/**
 * Formats the suggested Save-as-PDF filename for a `Letter` ([REQ-016], [DAT-001]).
 *
 * @param {Letter} letter
 * @returns {string}
 */
export function formatPrintFilename(letter) {
  const date = getInformationBlockDate(letter.informationBlock);
  return composePrintFilename(date, letter.textArea.subject);
}
