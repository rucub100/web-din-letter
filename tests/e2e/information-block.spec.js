// @ts-check
// verifies: [REQ-005], [REQ-009], [REQ-013], [TC-002], [TC-005]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaTopMm,
  MM_PER_PT,
  TYPOGRAPHY_RULES,
} from "../../src/letter/geometry.js";
import {
  dispatchRichPaste,
  expectNoticeAfter,
  expectWcagAA,
  expectWithinMm,
  measureAllInSheetMm,
  measureInSheetMm,
  openDesktopApp,
  readTypography,
  TOLERANCE_MM,
} from "./helpers.js";

const INFO_ZONE = FORM_B_GEOMETRY.informationBlock;
const LINE_HEIGHT_MM = TYPOGRAPHY_RULES.informationBlock.lineHeightPt * MM_PER_PT;

/** @param {import('@playwright/test').Page} page */
function getInfoFields(page) {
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
  };
}

test.describe("Information block grouping, Leitwörter alignment, ISO dates, shrink/wrap, 85 mm cap & Textfeld shift (REQ-005, REQ-009, REQ-013, TC-002, TC-005)", () => {
  test.beforeEach(async ({ page }) => {
    await openDesktopApp(page, "Info");
  });

  test("renders canonical groups with 1 blank line gap, collapses empty fields/groups, formats ISO dates, strips rich paste, and enforces shared Leitwörter alignment", async ({
    page,
  }) => {
    const f = getInfoFields(page);
    await expect(f.tab).toBeVisible();
    await expect(f.tab.getByRole("radio")).toHaveCount(0); // Deferred M1 toggle omitted

    // Datum initializes to browser local today in ISO 8601 (YYYY-MM-DD)
    const expectedToday = await page.evaluate(() => {
      const now = new Date();
      return `${String(now.getFullYear()).padStart(4, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    });
    await expect(f.date).toHaveValue(expectedToday);

    const infoZone = page.locator('[data-zone="informationBlock"]');
    const dateOnlyEl = infoZone.locator('[data-element="infoDateOnly"]');

    // Date-only placement: 11 pt, right = 190 mm, bottom = 90 mm, no "Datum" label
    await expect(infoZone).toHaveAttribute("data-layout", "date-only");
    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(0);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveCount(0);
    await expect(dateOnlyEl).toHaveText(expectedToday);

    const dateOnlyBox = await measureInSheetMm(page, '[data-element="infoDateOnly"]');
    expect((await readTypography(page, '[data-element="infoDateOnly"]')).fontSizePt).toBeCloseTo(11, 1);
    expectWithinMm(dateOnlyBox.rightMm, 190);
    expectWithinMm(dateOnlyBox.bottomMm, 90);

    // Clearing Datum collapses block cleanly
    await f.date.fill("");
    await expect(infoZone).toHaveAttribute("data-layout", "empty");
    await expect(dateOnlyEl).toHaveCount(0);

    // Populate all 3 groups (including rich paste on text/tel/email)
    await dispatchRichPaste(f.yourRef, "YZ-2026\nA", "<b>YZ-2026</b><br><i>A</i>");
    await f.ourRef.fill("UZ-99");
    await f.yourMsgDate.fill("2026-11-15");
    await f.ourMsgDate.fill("2026-12-01");
    await f.name.fill("Erika Mustermann");
    await dispatchRichPaste(f.phone, "+49 30\r\n123456", "<span>+49 30</span><br>123456");
    await f.fax.fill("+49 30 123457");
    await dispatchRichPaste(f.email, "erika@beispiel.de\n", "<u>erika@beispiel.de</u>");
    await f.date.fill("2026-12-29");

    await expect(f.yourRef).toHaveValue("YZ-2026 A");
    await expect(f.phone).toHaveValue("+49 30 123456");
    await expect(f.email).toHaveValue("erika@beispiel.de");

    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(3);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveText([
      "Ihr Zeichen:", "Ihre Nachricht vom:", "Unser Zeichen:", "Unsere Nachricht vom:",
      "Name:", "Telefon:", "Telefax:", "E-Mail:", "Datum:",
    ]);
    await expect(infoZone.locator('[data-element="infoValue"]')).toHaveText([
      "YZ-2026 A", "2026-11-15", "UZ-99", "2026-12-01",
      "Erika Mustermann", "+49 30 123456", "+49 30 123457", "erika@beispiel.de", "2026-12-29",
    ]);

    const zoneBox = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expectWithinMm(zoneBox.xMm, INFO_ZONE.xMm);
    expectWithinMm(zoneBox.yMm, INFO_ZONE.yMm);
    expectWithinMm(zoneBox.widthMm, INFO_ZONE.widthMm);

    // Typography (8 pt labels, 10 pt values, 12 pt line height)
    const labelTypo = await readTypography(page, '[data-element="infoLabel"]');
    const valueTypo = await readTypography(page, '[data-element="infoValue"]');
    expect(labelTypo.fontSizePt).toBeCloseTo(8, 1);
    expect(labelTypo.lineHeightPt).toBeCloseTo(12, 1);
    expect(valueTypo.fontSizePt).toBeCloseTo(10, 1);
    expect(valueTypo.lineHeightPt).toBeCloseTo(12, 1);

    // Shared secondary alignment line (>= 1 whitespace after longest label) + 12 pt group gaps
    const labelBoxes = await measureAllInSheetMm(page, '[data-element="infoLabel"]');
    const valueBoxes = await measureAllInSheetMm(page, '[data-element="infoValue"]');
    const groupBoxes = await measureAllInSheetMm(page, '[data-element="infoGroup"]');
    const spaceWidthMm = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const label = document.querySelector('[data-element="infoLabel"]');
      if (!sheet || !label) throw new Error("Missing sheet/label");
      const style = getComputedStyle(label);
      const probe = document.createElement("span");
      probe.style.cssText = `font-family:${style.fontFamily};font-size:${style.fontSize};white-space:pre`;
      probe.textContent = " ";
      sheet.append(probe);
      const mm = (probe.getBoundingClientRect().width * 210) / sheet.getBoundingClientRect().width;
      probe.remove();
      return mm;
    });

    const alignedValueX = valueBoxes[0]?.xMm ?? 0;
    for (const v of valueBoxes) expectWithinMm(v.xMm, alignedValueX, 0.15);
    expect(alignedValueX - Math.max(...labelBoxes.map((b) => b.rightMm))).toBeGreaterThanOrEqual(spaceWidthMm);
    expectWithinMm((groupBoxes[1]?.yMm ?? 0) - (groupBoxes[0]?.bottomMm ?? 0), LINE_HEIGHT_MM, 0.25);
    expectWithinMm((groupBoxes[2]?.yMm ?? 0) - (groupBoxes[1]?.bottomMm ?? 0), LINE_HEIGHT_MM, 0.25);

    // Clear middle group & reference dates via keyboard Backspace across date segments
    for (const input of [f.name, f.phone, f.fax, f.email]) await input.fill("");
    for (const [dateInput, label] of [
      [f.yourMsgDate, "Ihre Nachricht vom:"],
      [f.ourMsgDate, "Unsere Nachricht vom:"],
    ]) {
      const loc = /** @type {import('@playwright/test').Locator} */ (dateInput);
      await loc.focus();
      for (let step = 0; step < 3; step += 1) {
        await page.keyboard.press("Backspace");
        await page.keyboard.press("ArrowRight");
      }
      await page.keyboard.press("Backspace");
      if (await loc.evaluate((el) => /** @type {HTMLInputElement} */ (el).value === "")) {
        await expect(
          infoZone.locator('[data-element="infoLabel"]', { hasText: /** @type {string} */ (label) }),
        ).toHaveCount(0);
      }
      await loc.blur();
    }

    await expect(f.yourMsgDate).toHaveValue("");
    await expect(f.ourMsgDate).toHaveValue("");
    const refs = await page.evaluate(
      () => /** @type {any} */ (document.querySelector("letter-sheet")).store.getLetter().informationBlock.referenceCodes,
    );
    expect({ yourMessageDate: refs.yourMessageDate, ourMessageDate: refs.ourMessageDate }).toEqual({
      yourMessageDate: "",
      ourMessageDate: "",
    });

    await expect(infoZone.locator('[data-element="infoGroup"]')).toHaveCount(2);
    await expect(infoZone.locator('[data-element="infoLabel"]')).toHaveText([
      "Ihr Zeichen:", "Unser Zeichen:", "Datum:",
    ]);

    const collapsedGroups = await measureAllInSheetMm(page, '[data-element="infoGroup"]');
    const collapsedValues = await measureAllInSheetMm(page, '[data-element="infoValue"]');
    expectWithinMm((collapsedGroups[1]?.yMm ?? 0) - (collapsedGroups[0]?.bottomMm ?? 0), LINE_HEIGHT_MM, 0.25);
    expect(collapsedValues[0]?.xMm ?? 999).toBeLessThan(alignedValueX - 5);

    // Clearing remaining reference fields returns to date-only layout
    await f.yourRef.fill("");
    await f.ourRef.fill("");
    await expect(infoZone).toHaveAttribute("data-layout", "date-only");
    await expect(dateOnlyEl).toHaveText("2026-12-29");

    await expectWcagAA(page, "authoring-sidebar");
  });

  test("shrinks overlong values 10 pt -> 8 pt before wrapping spaceless tokens within 75 mm width", async ({
    page,
  }) => {
    const f = getInfoFields(page);
    await f.ourMsgDate.fill("2026-12-01");
    await f.name.fill("Maximiliane Musterfrau-Weber");

    const readValueMetrics = (/** @type {string} */ needle) =>
      page.evaluate((sub) => {
        const sheet = document.querySelector(".letter-sheet__page");
        const zone = document.querySelector('[data-zone="informationBlock"]');
        const el = Array.from(zone?.querySelectorAll('[data-element="infoValue"]') ?? []).find((n) =>
          n.textContent?.includes(sub),
        );
        if (!sheet || !zone || !el) throw new Error(`Missing value containing ${sub}`);
        const sRect = sheet.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        const zRect = zone.getBoundingClientRect();
        return {
          fontSizePt: Number.parseFloat(el.getAttribute("data-font-size-pt") ?? "0"),
          wrapped: el.getAttribute("data-wrapped"),
          rightMm: ((rect.right - sRect.left) * 210) / sRect.width,
          zoneRightMm: ((zRect.right - sRect.left) * 210) / sRect.width,
          heightMm: (rect.height * 297) / sRect.height,
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        };
      }, needle);

    // 1. Moderately long value shrinks 10 pt -> [8, 10) without wrapping
    const shrunkName = await readValueMetrics("Maximiliane");
    expect(shrunkName.fontSizePt).toBeLessThan(10);
    expect(shrunkName.fontSizePt).toBeGreaterThanOrEqual(8);
    expect(shrunkName.wrapped).toBe("false");
    expect(shrunkName.rightMm).toBeLessThanOrEqual(INFO_ZONE.xMm + INFO_ZONE.widthMm + 0.2);
    expectWithinMm(shrunkName.heightMm, LINE_HEIGHT_MM, 0.35);

    // 2. Very long spaceless email hits 8 pt floor and wraps within 75 mm
    await f.email.fill(
      "sehr.lange.geschaeftliche.korrespondenzadresse.abteilung.kundenservice@beispiel-unternehmen-deutschland.example.org",
    );
    const wrappedEmail = await readValueMetrics("@");
    expect(wrappedEmail.fontSizePt).toBe(8);
    expect(wrappedEmail.wrapped).toBe("true");
    expect(wrappedEmail.heightMm).toBeGreaterThan(LINE_HEIGHT_MM * 1.8);
    expect(wrappedEmail.rightMm).toBeLessThanOrEqual(INFO_ZONE.xMm + INFO_ZONE.widthMm + 0.2);
    expect(wrappedEmail.zoneRightMm).toBeLessThanOrEqual(INFO_ZONE.xMm + INFO_ZONE.widthMm + 0.2);
    expect(wrappedEmail.scrollWidth).toBeLessThanOrEqual(wrappedEmail.clientWidth + 1);
  });

  test("enforces 85 mm height cap with German notice, shifts Textfeld dynamically when y_infoBottom > 90 mm, and recovers on shrink (TC-002, TC-005)", async ({
    page,
  }) => {
    const f = getInfoFields(page);
    const infoNotice = f.tab.locator('[data-notice="informationBlock"]');
    const infoCounter = f.tab.locator('[data-counter="informationBlock"]');

    await f.yourRef.fill("AZ-2026-LANG-001");
    await f.ourRef.fill("UZ-2026-LANG-002");
    await f.yourMsgDate.fill("2026-11-10");
    await f.ourMsgDate.fill("2026-12-01");
    await f.name.fill("Maximiliane Musterfrau-Weber, Abteilung Vertragsmanagement und Kundenservice");
    await f.phone.fill("+49 30 123456789 (Durchwahl 42)");
    await f.fax.fill("+49 30 123456790");
    await f.email.fill("kundenservice.vertragsmanagement@beispiel-unternehmen-deutschland.example.org");
    await f.date.fill("2026-12-29");

    const tallInfoBox = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expect(tallInfoBox.heightMm).toBeGreaterThan(45);
    expect(tallInfoBox.bottomMm).toBeGreaterThan(95);
    expect(tallInfoBox.bottomMm).toBeLessThanOrEqual(INFO_ZONE.yMm + INFO_ZONE.maxHeightMm + TOLERANCE_MM);

    // Dynamic Textfeld shift for 2 and 3 blank lines
    for (const blankLines of [2, 3]) {
      await page.evaluate((lines) => {
        const sheet = /** @type {any} */ (document.querySelector("letter-sheet"));
        sheet.store.updateLetter((/** @type {any} */ l) => ({
          ...l,
          textArea: { ...l.textArea, subjectTopBlankLines: lines },
        }));
      }, blankLines);
      const shifted = await measureInSheetMm(page, '[data-zone="textArea"]');
      expectWithinMm(
        shifted.yMm,
        getTextAreaTopMm({ infoBlockBottomMm: tallInfoBox.bottomMm, subjectTopBlankLines: blankLines }),
      );
    }

    // 2. Hit 85 mm height cap via bulk fill in E-Mail
    await f.date.fill("");
    await f.email.fill("");
    const massiveEmail = `${"sehrlangerbenutzername".repeat(25)}@beispiel-unternehmen.de`;
    await f.email.fill(massiveEmail);

    const acceptedEmail = await f.email.inputValue();
    expect(acceptedEmail.length).toBeGreaterThan(100);
    expect(acceptedEmail.length).toBeLessThan(massiveEmail.length);
    await expect(f.email).toHaveAttribute("aria-invalid", "true");
    await expect(infoNotice).toHaveAttribute("role", "status");
    await expect(infoNotice).toHaveAttribute("aria-live", "polite");
    await expect(infoNotice).toContainText("85 mm");
    await expect(infoCounter).toContainText("/ 85 mm");
    await expectNoticeAfter(page, "informationBlock", "info-contact-email", ".form-field");

    const cappedBox = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expect(cappedBox.heightMm).toBeLessThanOrEqual(INFO_ZONE.maxHeightMm + 0.2);
    expect(cappedBox.bottomMm).toBeLessThanOrEqual(INFO_ZONE.yMm + INFO_ZONE.maxHeightMm + 0.2);

    // 3. Adding Datum at 85 mm cap is rejected cleanly
    await f.date.fill("2026-12-29");
    await expect(f.date).toHaveValue("");
    await expect(f.date).toHaveAttribute("aria-invalid", "true");
    await expect(f.email).not.toHaveAttribute("aria-invalid");
    await expect(infoNotice).toContainText("85 mm");
    expect((await measureInSheetMm(page, '[data-zone="informationBlock"]')).heightMm).toBeLessThanOrEqual(
      INFO_ZONE.maxHeightMm + 0.2,
    );

    await expectWcagAA(page, "authoring-sidebar");

    // 4. Shortening E-Mail frees space, clears notice/aria-invalid, and allows setting Datum
    await f.email.fill("kontakt@beispiel.de");
    await expect(infoNotice).toHaveText("");
    await expect(f.date).not.toHaveAttribute("aria-invalid");

    await f.date.fill("2026-12-29");
    await expect(f.date).toHaveValue("2026-12-29");
    await expect(infoNotice).toHaveText("");
  });
});
