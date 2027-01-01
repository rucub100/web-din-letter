// @ts-check

import { formatPrintFilename } from "./letter/print-filename.js";

/**
 * @typedef {import('./letter/model.js').Letter} Letter
 * @typedef {{
 *   addEventListener(type: string, listener: EventListenerOrEventListenerObject): void,
 *   removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void,
 *   print(): void,
 * }} PrintWindow
 * @typedef {{ title: string }} TitleDocument
 * @typedef {{
 *   addEventListener(type: string, listener: EventListenerOrEventListenerObject): void,
 *   removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void,
 * }} PrintRequestTarget
 * @typedef {{
 *   getLetter: () => Letter,
 *   win?: PrintWindow,
 *   doc?: TitleDocument,
 *   requestTarget?: PrintRequestTarget | null,
 * }} PrintControllerOptions
 */

/**
 * Coordinates browser print invocation and Save-as-PDF filename suggestion (REQ-016, ARC-002):
 * - Swaps `document.title` to `formatPrintFilename(getLetter())` on `beforeprint`
 * - Restores the captured original `document.title` on `afterprint` (print or cancel)
 * - Delegates UI `print-request` events (e.g. `Drucken` button) to `window.print()`
 *
 * Never mutates the active `Letter` state.
 *
 * @param {PrintControllerOptions} options
 * @returns {() => void} Disposer detaching all listeners
 */
export function bindPrintController({
  getLetter,
  win = window,
  doc = document,
  requestTarget = document,
}) {
  /** @type {string | null} */
  let originalTitle = null;

  const onBeforePrint = () => {
    if (originalTitle === null) {
      originalTitle = doc.title;
    }
    doc.title = formatPrintFilename(getLetter());
  };

  const onAfterPrint = () => {
    if (originalTitle === null) return;
    doc.title = originalTitle;
    originalTitle = null;
  };

  const onPrintRequest = () => {
    win.print();
  };

  win.addEventListener("beforeprint", onBeforePrint);
  win.addEventListener("afterprint", onAfterPrint);
  requestTarget?.addEventListener("print-request", onPrintRequest);

  return () => {
    win.removeEventListener("beforeprint", onBeforePrint);
    win.removeEventListener("afterprint", onAfterPrint);
    requestTarget?.removeEventListener("print-request", onPrintRequest);
    onAfterPrint();
  };
}
