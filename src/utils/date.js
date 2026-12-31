// @ts-check

/**
 * Formats a Date as a local ISO 8601 calendar date (`YYYY-MM-DD`).
 * Uses local getters instead of `toISOString()` to avoid UTC day shifts.
 *
 * @param {Date} date
 * @returns {string}
 */
export function formatLocalIsoDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new RangeError("Invalid Date passed to formatLocalIsoDate");
  }
  const fullYear = date.getFullYear();
  if (fullYear < 0 || fullYear > 9999) {
    throw new RangeError(
      `Year out of ISO 8601 4-digit range (0000-9999): ${fullYear}`,
    );
  }
  const year = String(fullYear).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
