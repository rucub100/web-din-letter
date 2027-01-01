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
 * Returns Playwright locators for the `Anschrift` tab (`<address-tab>`) fields.
 *
 * @param {import('@playwright/test').Page} page
 */
export function getAddressFields(page) {
  const tab = page.locator("address-tab");
  const senderGroup = tab.getByRole("group", { name: "Absenderangaben" });
  const recipientGroup = tab.getByRole("group", { name: "Empfängeranschrift" });
  return {
    tab,
    sender: {
      group: senderGroup,
      name: senderGroup.getByLabel("Name / Bezeichnung"),
      street: senderGroup.getByLabel("Straße und Hausnummer / Postfach"),
      postalCode: senderGroup.getByLabel("Postleitzahl"),
      city: senderGroup.getByLabel("Ort"),
    },
    returnAddress: {
      off: tab.getByRole("radio", { name: "Aus", exact: true }),
      auto: tab.getByRole("radio", { name: "Auto", exact: true }),
      custom: tab.getByRole("radio", { name: "Benutzerdefiniert", exact: true }),
      autoPreview: tab.getByLabel("Automatische Rücksendeangabe"),
      delimiterDot: tab.getByRole("radio", { name: "Mittelpunkt (·)" }),
      delimiterComma: tab.getByRole("radio", { name: "Komma (,)" }),
      customInput: tab.getByLabel("Benutzerdefinierte Rücksendeangabe"),
      notice: tab.locator('[data-notice="returnAddress"]'),
    },
    endorsements: {
      input: tab.getByLabel("Zusätze und Vermerke"),
      notice: tab.locator('[data-notice="endorsements"]'),
      counter: tab.locator('[data-counter="endorsements"]'),
    },
    recipient: {
      group: recipientGroup,
      addressee: recipientGroup.getByLabel("Empfängerbezeichnung"),
      street: recipientGroup.getByLabel("Straße und Hausnummer / Postfach"),
      postalCode: recipientGroup.getByLabel("Postleitzahl"),
      city: recipientGroup.getByLabel("Bestimmungsort"),
      notice: tab.locator('[data-notice="recipientAddress"]'),
      counter: tab.locator('[data-counter="recipientAddress"]'),
    },
  };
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
 * @typedef {{
 *   sender?: { name?: string, street?: string, postalCode?: string, city?: string },
 *   endorsements?: string,
 *   recipient?: { addressee?: string, street?: string, postalCode?: string, city?: string },
 *   info?: {
 *     yourRef?: string,
 *     ourRef?: string,
 *     yourMsgDate?: string,
 *     ourMsgDate?: string,
 *     name?: string,
 *     phone?: string,
 *     fax?: string,
 *     email?: string,
 *     date?: string,
 *   },
 *   text?: {
 *     subject?: string,
 *     subjectTopBlankLines?: 2 | 3,
 *     salutation?: string,
 *     body?: string,
 *     close?: string,
 *     signer?: string,
 *   },
 * }} LetterFixture
 */

/**
 * Deterministic German DIN 5008 sample letter with umlauts, `ß`, and ISO/IEC 10646
 * punctuation (`„…“`, `–`, `·`) for geometry, visual, and privacy verification.
 */
export const SAMPLE_LETTER_FIXTURE = Object.freeze({
  sender: Object.freeze({
    name: "Erika Mustermann",
    street: "Musterstraße 12",
    postalCode: "10115",
    city: "Berlin",
  }),
  endorsements: "Einschreiben\nPersönlich",
  recipient: Object.freeze({
    addressee: "Wohnungsbau GmbH\nAbteilung Mietverwaltung",
    street: "Ämterstraße 7",
    postalCode: "80331",
    city: "München",
  }),
  info: Object.freeze({
    date: "2026-12-29",
  }),
  text: Object.freeze({
    subject:
      "Fristgerechte Kündigung des Mietvertrags „Wohnung 3. OG links“ – Bitte um schriftliche Bestätigung",
    subjectTopBlankLines: /** @type {const} */ (2),
    salutation: "Sehr geehrte Damen und Herren,",
    body: [
      "hiermit kündige ich den bestehenden Mietvertrag „Standard-Tarif“ für die Wohnung in der Musterstraße 12 fristgerecht zum nächstmöglichen Termin – bitte bestätigen Sie mir das Beendigungsdatum schriftlich.",
      "Für die Übergabe der Schlüssel sowie die abschließende Abnahme schlage ich folgende Termine vor: Montag · Mittwoch · Freitag jeweils ab 14:00 Uhr. Über eine kurze Rückmeldung freue ich mich sehr.",
    ].join("\n\n"),
    close: "Mit freundlichen Grüßen",
    signer: "Erika Mustermann",
  }),
});

/**
 * Full 3-group `Informationsblock` fixture whose rendered height exceeds `y = 90 mm`
 * (pushing `Textfeld` dynamically downward per REQ-005 / REQ-009).
 */
export const TALL_INFO_FIXTURE = Object.freeze({
  yourRef: "MV-2026-4418 / Objekt Nord",
  ourRef: "EM-2026-1229-KDG",
  yourMsgDate: "2026-11-15",
  ourMsgDate: "2026-12-01",
  name: "Erika Mustermann (Mietpartei 3. OG)",
  phone: "+49 30 12345678",
  fax: "+49 30 12345679",
  email: "erika.mustermann@beispiel-domain.de",
  date: "2026-12-29",
});

/**
 * Populates a letter through the real authoring UI tabs (`Anschrift`, `Info`, `Text`).
 *
 * @param {import('@playwright/test').Page} page
 * @param {LetterFixture} fixture
 */
export async function fillLetter(page, fixture) {
  if (fixture.sender || fixture.endorsements !== undefined || fixture.recipient) {
    await page.getByRole("tab", { name: "Anschrift" }).click();
    const addr = getAddressFields(page);
    if (fixture.sender) {
      if (fixture.sender.name !== undefined) await addr.sender.name.fill(fixture.sender.name);
      if (fixture.sender.street !== undefined) await addr.sender.street.fill(fixture.sender.street);
      if (fixture.sender.postalCode !== undefined) {
        await addr.sender.postalCode.fill(fixture.sender.postalCode);
      }
      if (fixture.sender.city !== undefined) await addr.sender.city.fill(fixture.sender.city);
    }
    if (fixture.endorsements !== undefined) {
      await addr.endorsements.input.fill(fixture.endorsements);
    }
    if (fixture.recipient) {
      if (fixture.recipient.addressee !== undefined) {
        await addr.recipient.addressee.fill(fixture.recipient.addressee);
      }
      if (fixture.recipient.street !== undefined) {
        await addr.recipient.street.fill(fixture.recipient.street);
      }
      if (fixture.recipient.postalCode !== undefined) {
        await addr.recipient.postalCode.fill(fixture.recipient.postalCode);
      }
      if (fixture.recipient.city !== undefined) {
        await addr.recipient.city.fill(fixture.recipient.city);
      }
    }
  }

  if (fixture.info) {
    await page.getByRole("tab", { name: "Info" }).click();
    const info = getInfoFields(page);
    const infoEntries = /** @type {const} */ ([
      ["yourRef", info.yourRef],
      ["ourRef", info.ourRef],
      ["yourMsgDate", info.yourMsgDate],
      ["ourMsgDate", info.ourMsgDate],
      ["name", info.name],
      ["phone", info.phone],
      ["fax", info.fax],
      ["email", info.email],
      ["date", info.date],
    ]);
    for (const [key, locator] of infoEntries) {
      const value = fixture.info[key];
      if (value !== undefined) await locator.fill(value);
    }
  }

  if (fixture.text) {
    await page.getByRole("tab", { name: "Text" }).click();
    const text = getTextFields(page);
    if (fixture.text.subject !== undefined) await text.subject.fill(fixture.text.subject);
    if (fixture.text.subjectTopBlankLines === 2) await text.standardSpacing.click();
    if (fixture.text.subjectTopBlankLines === 3) await text.sensitiveSpacing.click();
    if (fixture.text.salutation !== undefined) await text.salutation.fill(fixture.text.salutation);
    if (fixture.text.body !== undefined) await text.body.fill(fixture.text.body);
    if (fixture.text.close !== undefined) await text.close.fill(fixture.text.close);
    if (fixture.text.signer !== undefined) await text.signer.fill(fixture.text.signer);
  }
}

/**
 * Extracts exact visual line wraps from all text nodes inside `selector`
 * for scale-invariance / zero-reflow checks across viewports (REQ-015, TC-008).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @returns {Promise<string[]>}
 */
export async function measureWrappedLines(page, selector) {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) throw new Error(`Missing element: ${sel}`);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    /** @type {Array<{ top: number, text: string }>} */
    const lineBuckets = [];

    let node = walker.nextNode();
    while (node) {
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i += 1) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getClientRects()[0];
        if (!rect || rect.height === 0) continue;
        const last = lineBuckets[lineBuckets.length - 1];
        if (!last || Math.abs(rect.top - last.top) > rect.height * 0.5) {
          lineBuckets.push({ top: rect.top, text: text[i] ?? "" });
        } else {
          last.text += text[i] ?? "";
        }
      }
      node = walker.nextNode();
    }
    return lineBuckets.map((entry) => entry.text.trim()).filter(Boolean);
  }, selector);
}

/**
 * Asserts zero WCAG 2.1 AA axe-core violations.
 * Supports passing a CSS selector string (include) or `{ include, exclude }`.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string | { include?: string, exclude?: string }} [scope]
 */
export async function expectWcagAA(page, scope) {
  const builder = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
  ]);
  if (typeof scope === "string") {
    builder.include(scope);
  } else if (scope) {
    if (scope.include) builder.include(scope.include);
    if (scope.exclude) builder.exclude(scope.exclude);
  }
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
