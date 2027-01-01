// @ts-check

import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { FORM_B_GEOMETRY } from "../../src/letter/geometry.js";

export const TOLERANCE_MM = FORM_B_GEOMETRY.page.toleranceMm;

/**
 * @typedef {{
 *   xMm: number,
 *   yMm: number,
 *   yCenterMm: number,
 *   rightMm: number,
 *   bottomMm: number,
 *   widthMm: number,
 *   heightMm: number,
 * }} SheetBoxMm
 */

/**
 * Opens the app at a standard desktop viewport, waits for bundled fonts, and optionally switches tab.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} [tabName]
 */
export async function openDesktopApp(page, tabName) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  if (tabName) {
    await page.getByRole("tab", { name: tabName }).click();
  }
}

/**
 * Measures all elements matching `selector` in canonical sheet-relative millimeters (`210 x 297 mm`).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @returns {Promise<SheetBoxMm[]>}
 */
export async function measureAllInSheetMm(page, selector) {
  return page.evaluate((sel) => {
    const sheet = document.querySelector(".letter-sheet__page");
    if (!sheet) throw new Error("Missing .letter-sheet__page");
    const sheetRect = sheet.getBoundingClientRect();
    const pxPerMmX = sheetRect.width / 210;
    const pxPerMmY = sheetRect.height / 297;
    return Array.from(document.querySelectorAll(sel)).map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        xMm: (rect.left - sheetRect.left) / pxPerMmX,
        yMm: (rect.top - sheetRect.top) / pxPerMmY,
        yCenterMm: ((rect.top + rect.bottom) / 2 - sheetRect.top) / pxPerMmY,
        rightMm: (rect.right - sheetRect.left) / pxPerMmX,
        bottomMm: (rect.bottom - sheetRect.top) / pxPerMmY,
        widthMm: rect.width / pxPerMmX,
        heightMm: rect.height / pxPerMmY,
      };
    });
  }, selector);
}

/**
 * Measures the first element matching `selector` in sheet-relative millimeters.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @returns {Promise<SheetBoxMm>}
 */
export async function measureInSheetMm(page, selector) {
  const [box] = await measureAllInSheetMm(page, selector);
  if (!box) throw new Error(`Missing selector: ${selector}`);
  return box;
}

/**
 * @param {number} actual
 * @param {number} expected
 * @param {number} [tolerance]
 */
export function expectWithinMm(actual, expected, tolerance = TOLERANCE_MM) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

/**
 * @param {SheetBoxMm} actual
 * @param {{ readonly xMm: number, readonly yMm: number, readonly widthMm: number, readonly heightMm: number }} expected
 * @param {number} [tolerance]
 */
export function expectRectWithinMm(actual, expected, tolerance = TOLERANCE_MM) {
  expectWithinMm(actual.xMm, expected.xMm, tolerance);
  expectWithinMm(actual.yMm, expected.yMm, tolerance);
  expectWithinMm(actual.widthMm, expected.widthMm, tolerance);
  expectWithinMm(actual.heightMm, expected.heightMm, tolerance);
}

/**
 * Dispatches a synthetic clipboard paste containing both rich HTML and plain text
 * across Chromium, Firefox, and WebKit (REQ-013).
 *
 * @param {import('@playwright/test').Locator} locator
 * @param {string} plainText
 * @param {string} htmlText
 */
export async function dispatchRichPaste(locator, plainText, htmlText) {
  await locator.focus();
  await locator.evaluate(
    (el, payload) => {
      const data = new DataTransfer();
      data.setData("text/plain", payload.plainText);
      data.setData("text/html", payload.htmlText);
      const pasteEvent = new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      });
      if (!pasteEvent.clipboardData?.getData("text/plain")) {
        Object.defineProperty(pasteEvent, "clipboardData", { value: data });
      }
      el.dispatchEvent(pasteEvent);
    },
    { plainText, htmlText },
  );
}

/**
 * Reads computed font size (pt), line height (pt & mm), weight, and alignment.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
export async function readTypography(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`Missing element: ${sel}`);
    const style = getComputedStyle(el);
    const pxToPt = (/** @type {string} */ v) => (Number.parseFloat(v) * 72) / 96;
    const pxToMm = (/** @type {string} */ v) => (Number.parseFloat(v) * 25.4) / 96;
    return {
      textAlign: style.textAlign,
      fontSizePt: pxToPt(style.fontSize),
      lineHeightPt: pxToPt(style.lineHeight),
      lineHeightMm: pxToMm(style.lineHeight),
      fontWeight: Number.parseInt(style.fontWeight, 10),
    };
  }, selector);
}

/**
 * Asserts zero WCAG 2.1 AA axe-core violations (optionally scoped to `includeSelector`).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} [includeSelector]
 */
export async function expectWcagAA(page, includeSelector) {
  const builder = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
  ]);
  if (includeSelector) builder.include(includeSelector);
  const results = await builder.analyze();
  expect(results.violations).toEqual([]);
}

/**
 * Asserts that `[data-notice="<noticeKey>"]` sits immediately after the ancestor
 * matching `closestSelector` of `#<controlId>`.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} noticeKey
 * @param {string} controlId
 * @param {string} closestSelector
 */
export async function expectNoticeAfter(page, noticeKey, controlId, closestSelector) {
  const follows = await page.evaluate(
    ({ key, id, closest }) => {
      const notice = document.querySelector(`[data-notice="${key}"]`);
      const anchor = document.getElementById(id)?.closest(closest);
      return Boolean(notice && anchor && anchor.nextElementSibling === notice);
    },
    { key: noticeKey, id: controlId, closest: closestSelector },
  );
  expect(follows).toBe(true);
}

/**
 * Presses `Tab` from a tab button into the active panel, skipping Firefox's
 * keyboard stop on scrollable `.ui-tabs__panels`.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function tabIntoPanel(page) {
  await page.keyboard.press("Tab");
  const focusedPanels = await page.evaluate(() =>
    Boolean(document.activeElement?.classList.contains("ui-tabs__panels")),
  );
  if (focusedPanels) {
    await page.keyboard.press("Tab");
  }
}
