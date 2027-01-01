// @ts-check
// verifies: [REQ-005], [REQ-009], [REQ-013], [TC-002], [TC-005]

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaTopMm,
  MM_PER_PT,
  TYPOGRAPHY_RULES,
} from "../../src/letter/geometry.js";

const TOLERANCE_MM = FORM_B_GEOMETRY.page.toleranceMm;
const INFO_ZONE = FORM_B_GEOMETRY.informationBlock;
const LINE_HEIGHT_MM = TYPOGRAPHY_RULES.informationBlock.lineHeightPt * MM_PER_PT;

/**
 * Measures an element's bounding box in canonical sheet-relative millimeters (`210 x 297 mm`).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
async function measureInSheetMm(page, selector) {
  return page.evaluate((sel) => {
    const sheet = document.querySelector(".letter-sheet__page");
    const target = document.querySelector(sel);
    if (!sheet || !target) {
      throw new Error(`Missing sheet or selector: ${sel}`);
    }
    const sheetRect = sheet.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const pxPerMmX = sheetRect.width / 210;
    const pxPerMmY = sheetRect.height / 297;
    return {
      xMm: (rect.left - sheetRect.left) / pxPerMmX,
      yMm: (rect.top - sheetRect.top) / pxPerMmY,
      rightMm: (rect.right - sheetRect.left) / pxPerMmX,
      bottomMm: (rect.bottom - sheetRect.top) / pxPerMmY,
      widthMm: rect.width / pxPerMmX,
      heightMm: rect.height / pxPerMmY,
    };
  }, selector);
}

/**
 * @param {number} actual
 * @param {number} expected
 * @param {number} [tolerance]
 */
function expectWithinMm(actual, expected, tolerance = TOLERANCE_MM) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

/**
 * Dispatches a synthetic clipboard paste containing both rich HTML and plain text
 * to verify plain-text normalization (REQ-013) across Chromium, Firefox, and WebKit.
 *
 * @param {import('@playwright/test').Locator} locator
 * @param {string} plainText
 * @param {string} htmlText
 */
async function dispatchRichPaste(locator, plainText, htmlText) {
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
      // Firefox ignores custom clipboardData in synthetic ClipboardEvent constructors
      if (!pasteEvent.clipboardData?.getData("text/plain")) {
        Object.defineProperty(pasteEvent, "clipboardData", { value: data });
      }
      el.dispatchEvent(pasteEvent);
    },
    { plainText, htmlText },
  );
}

test.describe("Information block grouping, Leitwörter alignment, ISO dates, shrink/wrap, 85 mm cap & Textfeld shift (REQ-005, REQ-009, REQ-013, TC-002, TC-005)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("tab", { name: "Info" }).click();
  });

  test("renders canonical groups with 1 blank line gap, collapses empty fields/groups, formats ISO dates, strips rich paste, and enforces shared Leitwörter alignment", async ({
    page,
  }) => {
    const infoTab = page.locator("info-tab");
    await expect(infoTab).toBeVisible();

    // Deferred M1 toggle is omitted (DES-002)
    await expect(infoTab.getByRole("radio")).toHaveCount(0);

    const yourRefInput = infoTab.getByLabel("Ihr Zeichen");
    const ourRefInput = infoTab.getByLabel("Unser Zeichen");
    const yourMsgDateInput = infoTab.getByLabel("Ihre Nachricht vom");
    const ourMsgDateInput = infoTab.getByLabel("Unsere Nachricht vom");
    const nameInput = infoTab.getByLabel("Name", { exact: true });
    const phoneInput = infoTab.getByLabel("Telefon");
    const faxInput = infoTab.getByLabel("Telefax");
    const emailInput = infoTab.getByLabel("E-Mail");
    const dateInput = infoTab.getByLabel("Datum");

    // Datum initializes to browser local today in ISO 8601 (YYYY-MM-DD) (REQ-013)
    const expectedToday = await page.evaluate(() => {
      const now = new Date();
      const y = String(now.getFullYear()).padStart(4, "0");
      const m = String(now.getMonth() + 1).padStart(2, "0");
      const d = String(now.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    });
    await expect(dateInput).toHaveValue(expectedToday);

    const infoZone = page.locator('[data-zone="informationBlock"]');
    const dateOnlyEl = infoZone.locator('[data-element="infoDateOnly"]');

    // When Datum is the sole populated field, render DIN 5008 date-only placement:
    // no "Datum" label, base font size (11 pt), right-aligned to Textfeld right edge (190 mm)
    // at y_bottom = 90 mm directly above Textfeld (REQ-009)
    await expect(infoZone).toHaveAttribute("data-layout", "date-only");
    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(0);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveCount(0);
    await expect(dateOnlyEl).toHaveText(expectedToday);

    const dateOnlyBox = await measureInSheetMm(
      page,
      '[data-element="infoDateOnly"]',
    );
    const dateOnlyFontPt = await dateOnlyEl.evaluate(
      (el) => (Number.parseFloat(getComputedStyle(el).fontSize) * 72) / 96,
    );
    expect(dateOnlyFontPt).toBeCloseTo(11, 1);
    expectWithinMm(dateOnlyBox.rightMm, 190);
    expectWithinMm(dateOnlyBox.bottomMm, 90);

    // Clearing Datum collapses the entire block cleanly
    await dateInput.fill("");
    await expect(infoZone).toHaveAttribute("data-layout", "empty");
    await expect(dateOnlyEl).toHaveCount(0);
    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(0);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveCount(0);

    // Populate all 3 groups (including rich paste with line breaks on text/tel/email)
    await dispatchRichPaste(
      yourRefInput,
      "YZ-2026\nA",
      "<b>YZ-2026</b><br><i>A</i>",
    );
    await ourRefInput.fill("UZ-99");
    await yourMsgDateInput.fill("2026-11-15");
    await ourMsgDateInput.fill("2026-12-01");

    await nameInput.fill("Erika Mustermann");
    await dispatchRichPaste(
      phoneInput,
      "+49 30\r\n123456",
      "<span>+49 30</span><br>123456",
    );
    await faxInput.fill("+49 30 123457");
    await dispatchRichPaste(
      emailInput,
      "erika@beispiel.de\n",
      "<u>erika@beispiel.de</u>",
    );
    await dateInput.fill("2026-12-29");

    await expect(yourRefInput).toHaveValue("YZ-2026 A");
    await expect(phoneInput).toHaveValue("+49 30 123456");
    await expect(emailInput).toHaveValue("erika@beispiel.de");

    // Canonical order: Bezugszeichen -> Kommunikationsangaben -> Datum (colon-terminated Leitwörter)
    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(3);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveText([
      "Ihr Zeichen:",
      "Ihre Nachricht vom:",
      "Unser Zeichen:",
      "Unsere Nachricht vom:",
      "Name:",
      "Telefon:",
      "Telefax:",
      "E-Mail:",
      "Datum:",
    ]);
    await expect(infoZone.locator('[data-element="infoValue"]')).toHaveText([
      "YZ-2026 A",
      "2026-11-15",
      "UZ-99",
      "2026-12-01",
      "Erika Mustermann",
      "+49 30 123456",
      "+49 30 123457",
      "erika@beispiel.de",
      "2026-12-29",
    ]);

    // Verify zone bounds (x = 125 mm, y = 50 mm, width = 75 mm)
    const zoneBox = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expectWithinMm(zoneBox.xMm, INFO_ZONE.xMm);
    expectWithinMm(zoneBox.yMm, INFO_ZONE.yMm);
    expectWithinMm(zoneBox.widthMm, INFO_ZONE.widthMm);

    // Verify typography (8 pt labels, 10 pt values, 12 pt line height),
    // 1 blank line (12 pt) between populated groups, and shared secondary alignment line
    const metrics = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const zone = document.querySelector('[data-zone="informationBlock"]');
      if (!sheet || !zone) {
        throw new Error("Missing sheet or informationBlock");
      }
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmX = sheetRect.width / 210;
      const pxPerMmY = sheetRect.height / 297;
      const pxToPt = (/** @type {string} */ val) =>
        (Number.parseFloat(val) * 72) / 96;

      const labels = Array.from(
        zone.querySelectorAll('[data-element="infoLabel"]'),
      );
      const values = Array.from(
        zone.querySelectorAll('[data-element="infoValue"]'),
      );
      const groups = Array.from(
        zone.querySelectorAll('[data-element="infoGroup"]'),
      );

      const firstLabel = labels[0];
      const firstValue = values[0];
      if (!firstLabel || !firstValue) {
        throw new Error("Missing infoBlock entries");
      }

      const labelStyle = getComputedStyle(firstLabel);
      const valueStyle = getComputedStyle(firstValue);

      // Measure width of 1 whitespace in 8 pt sheet font for >= 1 whitespace check
      const probe = document.createElement("span");
      probe.style.fontFamily = labelStyle.fontFamily;
      probe.style.fontSize = labelStyle.fontSize;
      probe.style.whiteSpace = "pre";
      probe.textContent = " ";
      sheet.append(probe);
      const spaceWidthMm = probe.getBoundingClientRect().width / pxPerMmX;
      probe.remove();

      const labelRightEdgesMm = labels.map(
        (el) => (el.getBoundingClientRect().right - sheetRect.left) / pxPerMmX,
      );
      const valueLeftEdgesMm = values.map(
        (el) => (el.getBoundingClientRect().left - sheetRect.left) / pxPerMmX,
      );
      const groupBoxesMm = groups.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          yMm: (r.top - sheetRect.top) / pxPerMmY,
          bottomMm: (r.bottom - sheetRect.top) / pxPerMmY,
        };
      });

      return {
        labelFontSizePt: pxToPt(labelStyle.fontSize),
        labelLineHeightPt: pxToPt(labelStyle.lineHeight),
        valueFontSizePt: pxToPt(valueStyle.fontSize),
        valueLineHeightPt: pxToPt(valueStyle.lineHeight),
        maxLabelRightMm: Math.max(...labelRightEdgesMm),
        valueLeftEdgesMm,
        spaceWidthMm,
        groupGapsMm: [
          (groupBoxesMm[1]?.yMm ?? 0) - (groupBoxesMm[0]?.bottomMm ?? 0),
          (groupBoxesMm[2]?.yMm ?? 0) - (groupBoxesMm[1]?.bottomMm ?? 0),
        ],
      };
    });

    expect(metrics.labelFontSizePt).toBeCloseTo(8, 1);
    expect(metrics.labelLineHeightPt).toBeCloseTo(12, 1);
    expect(metrics.valueFontSizePt).toBeCloseTo(10, 1);
    expect(metrics.valueLineHeightPt).toBeCloseTo(12, 1);

    // Every value across all 3 groups shares the exact same secondary alignment line (neue Fluchtlinie)
    const alignedValueX = metrics.valueLeftEdgesMm[0] ?? 0;
    for (const leftMm of metrics.valueLeftEdgesMm) {
      expectWithinMm(leftMm, alignedValueX, 0.15);
    }
    // Gap after longest rendered label ("Unsere Nachricht vom") >= 1 whitespace
    expect(alignedValueX - metrics.maxLabelRightMm).toBeGreaterThanOrEqual(
      metrics.spaceWidthMm,
    );

    // Exactly 1 blank line (12 pt ≈ 4.23 mm) between populated groups
    for (const gapMm of metrics.groupGapsMm) {
      expectWithinMm(gapMm, LINE_HEIGHT_MM, 0.25);
    }

    // Clear middle group (Kommunikationsangaben) and clear reference dates via keyboard ->
    // model updates cleanly, middle group collapses (no double blank line), and alignment shifts left
    await nameInput.fill("");
    await phoneInput.fill("");
    await faxInput.fill("");
    await emailInput.fill("");

    // Clear "Ihre Nachricht vom" and "Unsere Nachricht vom" via keyboard Backspace across date segments
    // (works live on segmented date inputs in Chromium/Firefox and clears cleanly on blur in WebKit)
    for (const msgDateInput of [yourMsgDateInput, ourMsgDateInput]) {
      await msgDateInput.focus();
      for (let step = 0; step < 3; step += 1) {
        await page.keyboard.press("Backspace");
        await page.keyboard.press("ArrowRight");
      }
      await page.keyboard.press("Backspace");
      // Segmented date inputs (Chromium/Firefox) update the model immediately before blur
      const isSegmentedCleared = await msgDateInput.evaluate(
        (el) => /** @type {HTMLInputElement} */ (el).value === "",
      );
      if (isSegmentedCleared) {
        const expectedLabel =
          msgDateInput === yourMsgDateInput
            ? "Ihre Nachricht vom:"
            : "Unsere Nachricht vom:";
        await expect(
          infoZone.locator('[data-element="infoLabel"]', {
            hasText: expectedLabel,
          }),
        ).toHaveCount(0);
      }
      await msgDateInput.blur();
    }

    await expect(yourMsgDateInput).toHaveValue("");
    await expect(ourMsgDateInput).toHaveValue("");
    const clearedRefDates = await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      const refs = sheet.store.getLetter().informationBlock.referenceCodes;
      return {
        yourMessageDate: refs.yourMessageDate,
        ourMessageDate: refs.ourMessageDate,
      };
    });
    expect(clearedRefDates).toEqual({
      yourMessageDate: "",
      ourMessageDate: "",
    });

    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(2);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveText([
      "Ihr Zeichen:",
      "Unser Zeichen:",
      "Datum:",
    ]);

    const collapsedMetrics = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const zone = document.querySelector('[data-zone="informationBlock"]');
      if (!sheet || !zone) throw new Error("Missing elements");
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmX = sheetRect.width / 210;
      const pxPerMmY = sheetRect.height / 297;
      const groups = Array.from(
        zone.querySelectorAll('[data-element="infoGroup"]'),
      );
      const values = Array.from(
        zone.querySelectorAll('[data-element="infoValue"]'),
      );
      const firstGroup = groups[0]?.getBoundingClientRect();
      const secondGroup = groups[1]?.getBoundingClientRect();
      return {
        gapMm:
          firstGroup && secondGroup
            ? (secondGroup.top - firstGroup.bottom) / pxPerMmY
            : -1,
        valueLeftMm:
          values[0]
            ? (values[0].getBoundingClientRect().left - sheetRect.left) /
              pxPerMmX
            : 0,
      };
    });

    expectWithinMm(collapsedMetrics.gapMm, LINE_HEIGHT_MM, 0.25);
    // Value column shifted left because "Unsere Nachricht vom" is no longer rendered
    expect(collapsedMetrics.valueLeftMm).toBeLessThan(alignedValueX - 5);

    // Clearing the remaining reference fields returns cleanly to date-only layout
    await yourRefInput.fill("");
    await ourRefInput.fill("");
    await expect(infoZone).toHaveAttribute("data-layout", "date-only");
    await expect(dateOnlyEl).toHaveText("2026-12-29");

    // WCAG 2.1 AA audit on populated Info tab
    const axeResults = await new AxeBuilder({ page })
      .include("authoring-sidebar")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("shrinks overlong values 10 pt -> 8 pt before wrapping spaceless tokens within 75 mm width", async ({
    page,
  }) => {
    const infoTab = page.locator("info-tab");
    const infoZone = page.locator('[data-zone="informationBlock"]');

    // Populate longest label so value column is at its narrowest (~43 mm)
    await infoTab.getByLabel("Unsere Nachricht vom").fill("2026-12-01");

    // 1. Moderately long value: exceeds value column at 10 pt, fits on 1 line between 8 pt and 10 pt
    const nameInput = infoTab.getByLabel("Name", { exact: true });
    await nameInput.fill("Maximiliane Musterfrau-Weber");

    const shrunkName = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const values = Array.from(
        document.querySelectorAll(
          '[data-zone="informationBlock"] [data-element="infoValue"]',
        ),
      );
      const nameEl = values.find((el) =>
        el.textContent?.includes("Maximiliane"),
      );
      if (!sheet || !nameEl) throw new Error("Missing name value");
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmX = sheetRect.width / 210;
      const pxPerMmY = sheetRect.height / 297;
      const rect = nameEl.getBoundingClientRect();
      return {
        fontSizePt: Number.parseFloat(
          nameEl.getAttribute("data-font-size-pt") ?? "0",
        ),
        wrapped: nameEl.getAttribute("data-wrapped"),
        rightMm: (rect.right - sheetRect.left) / pxPerMmX,
        heightMm: rect.height / pxPerMmY,
      };
    });

    expect(shrunkName.fontSizePt).toBeLessThan(10);
    expect(shrunkName.fontSizePt).toBeGreaterThanOrEqual(8);
    expect(shrunkName.wrapped).toBe("false");
    expect(shrunkName.rightMm).toBeLessThanOrEqual(
      INFO_ZONE.xMm + INFO_ZONE.widthMm + 0.2,
    );
    expectWithinMm(shrunkName.heightMm, LINE_HEIGHT_MM, 0.35);

    // 2. Very long spaceless email: hits 8 pt floor and wraps within value column without overflowing 75 mm
    const longEmail =
      "sehr.lange.geschaeftliche.korrespondenzadresse.abteilung.kundenservice@beispiel-unternehmen-deutschland.example.org";
    await infoTab.getByLabel("E-Mail").fill(longEmail);

    const wrappedEmail = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const zone = document.querySelector('[data-zone="informationBlock"]');
      const values = Array.from(
        zone?.querySelectorAll('[data-element="infoValue"]') ?? [],
      );
      const emailEl = values.find((el) => el.textContent?.includes("@"));
      if (!sheet || !zone || !emailEl) throw new Error("Missing email value");
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmX = sheetRect.width / 210;
      const pxPerMmY = sheetRect.height / 297;
      const rect = emailEl.getBoundingClientRect();
      const zoneRect = zone.getBoundingClientRect();
      return {
        fontSizePt: Number.parseFloat(
          emailEl.getAttribute("data-font-size-pt") ?? "0",
        ),
        wrapped: emailEl.getAttribute("data-wrapped"),
        rightMm: (rect.right - sheetRect.left) / pxPerMmX,
        zoneRightMm: (zoneRect.right - sheetRect.left) / pxPerMmX,
        heightMm: rect.height / pxPerMmY,
        scrollWidth: emailEl.scrollWidth,
        clientWidth: emailEl.clientWidth,
      };
    });

    expect(wrappedEmail.fontSizePt).toBe(8);
    expect(wrappedEmail.wrapped).toBe("true");
    // Wrapped onto multiple lines (>= 2 lines)
    expect(wrappedEmail.heightMm).toBeGreaterThan(LINE_HEIGHT_MM * 1.8);
    // Strictly stays inside 75 mm block width (x = 125..200 mm)
    expect(wrappedEmail.rightMm).toBeLessThanOrEqual(
      INFO_ZONE.xMm + INFO_ZONE.widthMm + 0.2,
    );
    expect(wrappedEmail.zoneRightMm).toBeLessThanOrEqual(
      INFO_ZONE.xMm + INFO_ZONE.widthMm + 0.2,
    );
    expect(wrappedEmail.scrollWidth).toBeLessThanOrEqual(
      wrappedEmail.clientWidth + 1,
    );
    await expect(infoZone).toBeVisible();
  });

  test("enforces 85 mm height cap with German notice, shifts Textfeld dynamically when y_infoBottom > 90 mm, and recovers on shrink (TC-002, TC-005)", async ({
    page,
  }) => {
    const infoTab = page.locator("info-tab");
    const infoNotice = infoTab.locator('[data-notice="informationBlock"]');
    const infoCounter = infoTab.locator('[data-counter="informationBlock"]');

    const yourRefInput = infoTab.getByLabel("Ihr Zeichen");
    const ourRefInput = infoTab.getByLabel("Unser Zeichen");
    const yourMsgDateInput = infoTab.getByLabel("Ihre Nachricht vom");
    const ourMsgDateInput = infoTab.getByLabel("Unsere Nachricht vom");
    const nameInput = infoTab.getByLabel("Name", { exact: true });
    const phoneInput = infoTab.getByLabel("Telefon");
    const faxInput = infoTab.getByLabel("Telefax");
    const emailInput = infoTab.getByLabel("E-Mail");
    const dateInput = infoTab.getByLabel("Datum");

    // 1. Build a tall Informationsblock (y_infoBottom > 90 mm, < 135 mm) and verify dynamic Textfeld shift (TC-002)
    await yourRefInput.fill("AZ-2026-LANG-001");
    await ourRefInput.fill("UZ-2026-LANG-002");
    await yourMsgDateInput.fill("2026-11-10");
    await ourMsgDateInput.fill("2026-12-01");
    await nameInput.fill(
      "Maximiliane Musterfrau-Weber, Abteilung Vertragsmanagement und Kundenservice",
    );
    await phoneInput.fill("+49 30 123456789 (Durchwahl 42)");
    await faxInput.fill("+49 30 123456790");
    await emailInput.fill(
      "kundenservice.vertragsmanagement@beispiel-unternehmen-deutschland.example.org",
    );
    await dateInput.fill("2026-12-29");

    const tallInfoBox = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expect(tallInfoBox.heightMm).toBeGreaterThan(45);
    expect(tallInfoBox.bottomMm).toBeGreaterThan(95);
    expect(tallInfoBox.bottomMm).toBeLessThanOrEqual(
      INFO_ZONE.yMm + INFO_ZONE.maxHeightMm + TOLERANCE_MM,
    );

    // Textfeld top shifts dynamically to y_infoBottom + 2 * lineHeight within ±0.5 mm
    const shiftedTextArea = await measureInSheetMm(
      page,
      '[data-zone="textArea"]',
    );
    expectWithinMm(
      shiftedTextArea.yMm,
      getTextAreaTopMm({
        infoBlockBottomMm: tallInfoBox.bottomMm,
        subjectTopBlankLines: 2,
      }),
    );

    // Also verify sensitive 3-blank-line spacing above tall Informationsblock
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        textArea: { ...l.textArea, subjectTopBlankLines: 3 },
      }));
    });
    const sensitiveTextArea = await measureInSheetMm(
      page,
      '[data-zone="textArea"]',
    );
    expectWithinMm(
      sensitiveTextArea.yMm,
      getTextAreaTopMm({
        infoBlockBottomMm: tallInfoBox.bottomMm,
        subjectTopBlankLines: 3,
      }),
    );

    // Restore 2 blank lines
    await page.evaluate(() => {
      const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
      sheet.store.updateLetter((/** @type {any} */ l) => ({
        ...l,
        textArea: { ...l.textArea, subjectTopBlankLines: 2 },
      }));
    });

    // 2. Hit the 85 mm height cap by entering a heavily wrapped value in E-Mail
    await dateInput.fill(""); // Keep Datum empty first so we can also test date rejection at cap
    await emailInput.fill(""); // Clear before bulk paste so longest fitting prefix fills up to 85 mm
    const massiveEmail = `${"sehrlangerbenutzername".repeat(25)}@beispiel-unternehmen.de`;
    await emailInput.fill(massiveEmail);

    const acceptedEmail = await emailInput.inputValue();
    expect(acceptedEmail.length).toBeGreaterThan(100);
    expect(acceptedEmail.length).toBeLessThan(massiveEmail.length);

    await expect(emailInput).toHaveAttribute("aria-invalid", "true");
    await expect(infoNotice).toBeVisible();
    await expect(infoNotice).toHaveAttribute("role", "status");
    await expect(infoNotice).toHaveAttribute("aria-live", "polite");
    await expect(infoNotice).toContainText("85 mm");
    await expect(infoCounter).toContainText("/ 85 mm");

    // Verify contextual placement directly below E-Mail field
    const noticeFollowsEmail = await page.evaluate(() => {
      const notice = document.querySelector('[data-notice="informationBlock"]');
      const field = document
        .getElementById("info-contact-email")
        ?.closest(".form-field");
      return Boolean(notice && field && field.nextElementSibling === notice);
    });
    expect(noticeFollowsEmail).toBe(true);

    // Block height MUST NOT exceed 85 mm (y_infoBottom <= 135 mm)
    const cappedInfoBox = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expect(cappedInfoBox.heightMm).toBeLessThanOrEqual(
      INFO_ZONE.maxHeightMm + 0.2,
    );
    expect(cappedInfoBox.bottomMm).toBeLessThanOrEqual(
      INFO_ZONE.yMm + INFO_ZONE.maxHeightMm + 0.2,
    );

    // 3. Attempting to add Datum while already at the 85 mm cap is rejected cleanly
    await dateInput.fill("2026-12-29");
    await expect(dateInput).toHaveValue("");
    await expect(dateInput).toHaveAttribute("aria-invalid", "true");
    await expect(emailInput).not.toHaveAttribute("aria-invalid");
    await expect(infoNotice).toBeVisible();
    await expect(infoNotice).toContainText("85 mm");

    const stillCappedBox = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expect(stillCappedBox.heightMm).toBeLessThanOrEqual(
      INFO_ZONE.maxHeightMm + 0.2,
    );

    // WCAG 2.1 AA audit while capacity notice, danger counter, and aria-invalid are active
    const axeAtLimit = await new AxeBuilder({ page })
      .include("authoring-sidebar")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeAtLimit.violations).toEqual([]);

    // 4. Shortening E-Mail frees space, clears the notice and aria-invalid, and allows setting Datum
    await emailInput.fill("kontakt@beispiel.de");
    await expect(infoNotice).toHaveText("");
    await expect(dateInput).not.toHaveAttribute("aria-invalid");

    await dateInput.fill("2026-12-29");
    await expect(dateInput).toHaveValue("2026-12-29");
    await expect(infoNotice).toHaveText("");
  });
});
