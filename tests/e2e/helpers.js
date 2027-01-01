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
 * Verifies all fixed Form B zones (`Briefkopf`, `Anschriftfeld`, `Zusatz-/Vermerkzone`,
 * `Anschriftzone`) match `FORM_B_GEOMETRY` within `±tolerance` mm.
 *
 * @param {import('@playwright/test').Page} page
 * @param {number} [tolerance]
 */
export async function expectFormBFixedZonesWithinMm(page, tolerance = TOLERANCE_MM) {
  const fixedZones = /** @type {const} */ ([
    ["letterhead", FORM_B_GEOMETRY.letterhead],
    ["addressField", FORM_B_GEOMETRY.addressField],
    ["endorsementZone", FORM_B_GEOMETRY.endorsementZone],
    ["recipientAddressZone", FORM_B_GEOMETRY.recipientAddressZone],
  ]);
  for (const [zoneName, expected] of fixedZones) {
    expectRectWithinMm(
      await measureInSheetMm(page, `[data-zone="${zoneName}"]`),
      expected,
      tolerance,
    );
  }
}

/**
 * Verifies Form B vector `Falzmarken` (105 mm, 210 mm) and `Lochmarke` (148.5 mm)
 * match `FORM_B_GEOMETRY` within `±tolerance` mm.
 *
 * @param {import('@playwright/test').Page} page
 * @param {number} [tolerance]
 */
export async function expectFormBMarksWithinMm(page, tolerance = TOLERANCE_MM) {
  const marks = /** @type {const} */ ([
    ["fold-upper", FORM_B_GEOMETRY.foldMarks.upper],
    ["punch", FORM_B_GEOMETRY.punchMark],
    ["fold-lower", FORM_B_GEOMETRY.foldMarks.lower],
  ]);
  for (const [markName, expected] of marks) {
    const box = await measureInSheetMm(page, `[data-mark="${markName}"]`);
    expectWithinMm(box.xMm, expected.xMm, tolerance);
    expectWithinMm(box.yCenterMm, expected.yMm, tolerance);
    expectWithinMm(box.widthMm, expected.lengthMm, tolerance);
  }
}

/**
 * Returns Playwright locators for the `Info` tab (`<info-tab>`) fields and capacity notice.
 *
 * @param {import('@playwright/test').Page} page
 */
export function getInfoFields(page) {
  const tab = page.locator("info-tab");
  return {
    tab,
    yourRef: tab.getByLabel("Ihr Zeichen"),
    ourRef: tab.getByLabel("Unser Zeichen"),
    yourMsgDate: tab.getByLabel("Ihre Nachricht vom"),
    ourMsgDate: tab.getByLabel("Unsere Nachricht vom"),
    name: tab.getByLabel("Name", { exact: true }),
    phone: tab.getByLabel("Telefon"),
    fax: tab.getByLabel("Telefax"),
    email: tab.getByLabel("E-Mail"),
    date: tab.getByLabel("Datum"),
    notice: tab.locator('[data-notice="informationBlock"]'),
  };
}

/**
 * Returns Playwright locators for the `Text` tab (`<text-tab>`) fields, counter, and notice.
 *
 * @param {import('@playwright/test').Page} page
 */
export function getTextFields(page) {
  const tab = page.locator("text-tab");
  return {
    tab,
    subject: tab.getByLabel("Betreff", { exact: true }),
    standardSpacing: tab.getByRole("radio", { name: /Standard \(2/ }),
    sensitiveSpacing: tab.getByRole("radio", { name: /Vertraulich \(3/ }),
    salutation: tab.getByLabel("Anrede"),
    body: tab.getByLabel("Brieftext"),
    close: tab.getByLabel("Grußformel"),
    signer: tab.getByLabel("Angaben zum Unterzeichnenden"),
    notice: tab.locator('[data-notice="textArea"]'),
    counter: tab.locator('[data-counter="textArea"]'),
  };
}

/**
 * Generates `count` deterministic numbered lines for filling `Brieftext`.
 *
 * @param {number} count
 * @returns {string}
 */
export function makeNumberedLines(count) {
  return Array.from(
    { length: count },
    (_, idx) => `Zeile ${idx + 1}: Mustertext für DIN 5008.`,
  ).join("\n");
}

/**
 * Stubs `window.print()` so triggering print never opens a blocking native dialog
 * (notably in headless Firefox) while exercising `beforeprint`/`afterprint` listeners.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function installPrintSpy(page) {
  await page.evaluate(() => {
    const host = /** @type {any} */ (window);
    host.__printCalls = [];
    window.print = () => {
      window.dispatchEvent(new Event("beforeprint"));
      const titleDuringPrint = document.title;
      window.dispatchEvent(new Event("afterprint"));
      host.__printCalls.push({
        titleDuringPrint,
        titleAfterPrint: document.title,
      });
    };
  });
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
