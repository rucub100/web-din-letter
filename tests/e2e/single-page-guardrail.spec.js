// @ts-check
// verifies: [REQ-010], [REQ-012], [TC-007]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaBottomLimitMm,
  getTextAreaLineHeightMm,
  TYPOGRAPHY_RULES,
} from "../../src/letter/geometry.js";
import {
  dispatchRichPaste,
  expectNoticeAfter,
  expectWcagAA,
  expectWithinMm,
  measureInSheetMm,
  openDesktopApp,
} from "./helpers.js";

const MAX_BOTTOM_MM = getTextAreaBottomLimitMm(FORM_B_GEOMETRY);
const LINE_HEIGHT_MM = getTextAreaLineHeightMm(
  TYPOGRAPHY_RULES.defaultBaseFontSizePt,
  TYPOGRAPHY_RULES.minLineHeightFactor,
);

/**
 * Generates `count` numbered lines for filling `Brieftext` deterministically.
 *
 * @param {number} count
 * @returns {string}
 */
function makeNumberedLines(count) {
  return Array.from({ length: count }, (_, idx) => `Zeile ${idx + 1}: Mustertext für DIN 5008.`).join(
    "\n",
  );
}

/** @param {import('@playwright/test').Page} page */
function getTextFields(page) {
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
    notice: tab.locator('[data-notice="informationBlock"]'),
  };
}

test.describe("Single-page vertical capacity guardrail y <= 277 mm (REQ-010, REQ-012, TC-007)", () => {
  test.beforeEach(async ({ page }) => {
    await openDesktopApp(page, "Text");
  });

  test("caps direct pasting and rejects direct typing/Enter past y = 277 mm while counting reserved 3-line signature space with empty signer name", async ({
    page,
  }) => {
    const f = getTextFields(page);

    // Keep default Grußformel and explicitly empty signer name so reserved 3-line signature space is tested
    await f.subject.fill("Betreff zur Kapazitätsprüfung");
    await f.salutation.fill("Sehr geehrte Damen und Herren,");
    await expect(f.close).toHaveValue("Mit freundlichen Grüßen");
    await expect(f.signer).toHaveValue("");

    // Bulk paste far more lines than fit on one A4 page
    await dispatchRichPaste(
      f.body,
      makeNumberedLines(55),
      `<p>${makeNumberedLines(55).replace(/\n/g, "<br>")}</p>`,
    );

    const cappedBody = await f.body.inputValue();
    expect(cappedBody.length).toBeGreaterThan(0);
    expect(cappedBody.split("\n").length).toBeLessThan(55);

    // Reserved 3-line signature space is present and counted within y <= 277 mm
    const textArea = page.locator('[data-zone="textArea"]');
    await expect(textArea.locator('[data-element="signerName"]')).toHaveCount(0);
    await expect(textArea.locator('[data-element="signatureSpace"]')).toHaveCount(1);

    const areaBox = await measureInSheetMm(page, '[data-zone="textArea"]');
    const closeBox = await measureInSheetMm(page, '[data-element="complimentaryClose"]');
    const sigSpaceBox = await measureInSheetMm(page, '[data-element="signatureSpace"]');

    expect(areaBox.bottomMm).toBeLessThanOrEqual(MAX_BOTTOM_MM + 0.05);
    expect(areaBox.bottomMm).toBeGreaterThan(MAX_BOTTOM_MM - LINE_HEIGHT_MM - 0.5);
    expectWithinMm(sigSpaceBox.heightMm, 3 * LINE_HEIGHT_MM, 0.3);
    expectWithinMm(areaBox.bottomMm - closeBox.bottomMm, 3 * LINE_HEIGHT_MM, 0.3);

    // Accessible German notice shown in sidebar (strictly outside printable A4 sheet DOM)
    await expect(f.counter).toHaveText(/\d+ \/ \d+ mm/);
    await expect(f.notice).toBeVisible();
    await expect(f.notice).toHaveAttribute("role", "status");
    await expect(f.notice).toHaveAttribute("aria-live", "polite");
    await expect(f.notice).toContainText(/277 mm/);
    await expect(f.notice).toContainText(/gekürzt/);
    await expectNoticeAfter(page, "textArea", "text-body", ".form-field");
    await expect(page.locator(".letter-sheet__page [data-notice]")).toHaveCount(0);

    // Pressing Enter at the end of Brieftext must be blocked
    await f.body.focus();
    await f.body.evaluate((el) => {
      const textarea = /** @type {HTMLTextAreaElement} */ (el);
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    });
    await page.keyboard.press("Enter");
    await expect(f.body).toHaveValue(cappedBody);
    await expect(f.notice).toContainText(/nicht übernommen/);

    // Direct typing that would wrap onto an overflowing line is rejected without altering page bottom
    await page.keyboard.type(` ${"Überlaufwort".repeat(12)}`);
    const afterTypingBox = await measureInSheetMm(page, '[data-zone="textArea"]');
    expect(afterTypingBox.bottomMm).toBeLessThanOrEqual(MAX_BOTTOM_MM + 0.05);
    await expect(f.notice).toBeVisible();
    await expect(f.notice).toContainText(/nicht übernommen/);

    // Adding a printed signer name when already at capacity must also be blocked cleanly
    await f.signer.focus();
    await page.keyboard.type("M");
    await expect(f.signer).toHaveValue("");
    await expect(f.notice).toBeVisible();
    await expectNoticeAfter(page, "textArea", "text-signer-name", ".form-field");

    await expectWcagAA(page, "authoring-sidebar");
  });

  test("prevents indirect overflow from subject spacing (2 -> 3) and Informationsblock growth without silently truncating Textfeld, then recovers when space is freed", async ({
    page,
  }) => {
    // 1. Pre-populate Informationsblock to 9 rendered lines (~38.1 mm <= 40 mm min-height)
    //    so adding 1 more field crosses 40 mm (pushing Textfeld down) while staying far below 85 mm.
    await page.getByRole("tab", { name: "Info" }).click();
    const info = getInfoFields(page);
    await info.yourRef.fill("AZ-2026-01");
    await info.ourRef.fill("UZ-2026-02");
    await info.ourMsgDate.fill("2026-12-01");
    await info.name.fill("Erika Mustermann");
    await info.phone.fill("+49 30 123456");
    await info.fax.fill("+49 30 123457");
    await info.date.fill("2026-12-29");

    // 2. Fill Textfeld to full single-page capacity
    await page.getByRole("tab", { name: "Text" }).click();
    const text = getTextFields(page);
    await text.subject.fill("Fristgerechte Kündigung");
    await text.salutation.fill("Sehr geehrte Damen und Herren,");
    await dispatchRichPaste(text.body, makeNumberedLines(50), makeNumberedLines(50));

    const expectedSubject = await text.subject.inputValue();
    const expectedSalutation = await text.salutation.inputValue();
    const expectedBody = await text.body.inputValue();
    const expectedClose = await text.close.inputValue();
    const expectedRenderedText = await page.locator('[data-zone="textArea"]').innerText();

    const fullBox = await measureInSheetMm(page, '[data-zone="textArea"]');
    expect(fullBox.bottomMm).toBeLessThanOrEqual(MAX_BOTTOM_MM + 0.05);
    expect(fullBox.bottomMm).toBeGreaterThan(MAX_BOTTOM_MM - LINE_HEIGHT_MM - 0.5);

    // 3. Indirect overflow A: switching Betreff spacing 2 -> 3 must be prevented
    await text.sensitiveSpacing.click({ force: true });
    await expect(text.standardSpacing).toBeChecked();
    await expect(text.sensitiveSpacing).not.toBeChecked();
    await expect(text.notice).toBeVisible();
    await expect(text.notice).toContainText(/Betreffabstand/);
    await expectNoticeAfter(page, "textArea", "text-subject", ".form-field");

    // Verify Textfeld content is 100% untouched
    await expect(text.subject).toHaveValue(expectedSubject);
    await expect(text.salutation).toHaveValue(expectedSalutation);
    await expect(text.body).toHaveValue(expectedBody);
    await expect(text.close).toHaveValue(expectedClose);
    expect(await page.locator('[data-zone="textArea"]').innerText()).toBe(expectedRenderedText);

    // 4. Indirect overflow B: expanding Informationsblock (text & date fields) must be prevented
    await page.getByRole("tab", { name: "Info" }).click();

    await info.email.focus();
    await page.keyboard.type("a");
    await expect(info.email).toHaveValue("");
    await expect(info.notice).toBeVisible();
    await expect(info.notice).toHaveAttribute("role", "status");
    await expect(info.notice).toHaveAttribute("aria-live", "polite");
    await expect(info.notice).toContainText(/277 mm/);
    await expect(info.notice).not.toContainText(/85 mm/);
    await expectNoticeAfter(page, "informationBlock", "info-contact-email", ".form-field");

    await info.yourMsgDate.fill("2026-11-15");
    await expect(info.yourMsgDate).toHaveValue("");
    await expect(info.notice).toBeVisible();
    await expect(info.notice).toContainText(/277 mm/);
    await expectNoticeAfter(page, "informationBlock", "info-your-message-date", ".form-row");

    // Verify Textfeld was NOT silently truncated or altered and stays within y <= 277 mm
    expect(await page.locator('[data-zone="textArea"]').innerText()).toBe(expectedRenderedText);
    expect((await measureInSheetMm(page, '[data-zone="textArea"]')).bottomMm).toBeLessThanOrEqual(
      MAX_BOTTOM_MM + 0.05,
    );

    await expectWcagAA(page, "authoring-sidebar");

    // 5. Recovery: delete several lines from Brieftext to free vertical space
    await page.getByRole("tab", { name: "Text" }).click();
    await expect(text.body).toHaveValue(expectedBody);

    const shortenedBody = expectedBody.split("\n").slice(0, -6).join("\n");
    await text.body.fill(shortenedBody);

    // Capacity notice clears automatically and new fitting text is accepted
    await expect(text.notice).toHaveText("");
    const recoveredBody = `${shortenedBody}\nNeuer passender Satz nach dem Kürzen.`;
    await text.body.fill(recoveredBody);
    await expect(text.body).toHaveValue(recoveredBody);
    await expect(text.notice).toHaveText("");

    // Previously blocked Betreff spacing (2 -> 3) now succeeds cleanly
    await text.sensitiveSpacing.check({ force: true });
    await expect(text.sensitiveSpacing).toBeChecked();
    await expect(text.notice).toHaveText("");

    // Cross-tab recovery: InfoTab's single-page notice cleared automatically and expansion now fits
    await page.getByRole("tab", { name: "Info" }).click();
    await expect(info.notice).toHaveText("");
    await info.email.fill("erika@beispiel.de");
    await expect(info.email).toHaveValue("erika@beispiel.de");
    await expect(info.notice).toHaveText("");

    expect((await measureInSheetMm(page, '[data-zone="textArea"]')).bottomMm).toBeLessThanOrEqual(
      MAX_BOTTOM_MM + 0.05,
    );
  });
});
