// @ts-check

/**
 * Recursively freezes an object or array graph in place.
 *
 * @template {object} T
 * @param {T} obj
 * @returns {T}
 */
export function deepFreeze(obj) {
  Object.freeze(obj);
  for (const value of Object.values(obj)) {
    if (
      value !== null &&
      typeof value === "object" &&
      !Object.isFrozen(value)
    ) {
      deepFreeze(value);
    }
  }
  return obj;
}
