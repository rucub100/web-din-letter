// @ts-check
// verifies: [REQ-001], [REQ-003], [REQ-005], [REQ-010], [REQ-013], [TC-002], [TC-006]

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaLineHeightMm,
  getTextAreaTopMm,
  getTextAreaWidthMm,
  TYPOGRAPHY_RULES,
} from "../../src/letter/geometry.js";

const TOLERANCE_MM = FORM_B_GEOMETRY.page.toleranceMm;
const LINE_HEIGHT_MM = getTextAreaLineHeightMm(
  TYPOGRAPHY_RULES.defaultBaseFontSizePt,
  TYPOGRAPHY_RULES.minLineHeightFactor,
);
const EXPECTED_LINE_HEIGHT_PT =
  TYPOGRAPHY_RULES.defaultBaseFontSizePt *
  TYPOGRAPHY_RULES.minLineHeightFactor;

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

test.describe("Textfeld core structure, DIN 5008 vertical spacing, sensitive-subject offset & plain-text paste (REQ-001, REQ-003, REQ-005, REQ-010, REQ-013, TC-002, TC-006)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("tab", { name: "Text" }).click();
  });

  test("renders canonical DIN 5008 order, typography (11 pt / 14.3 pt), wrapped bold Betreff, exact blank-line gaps & WCAG 2.1 AA", async ({
    page,
  }) => {
    const textTab = page.locator("text-tab");
    await expect(textTab).toBeVisible();

    const subjectInput = textTab.getByLabel("Betreff", { exact: true });
    const standardSpacingRadio = textTab.getByRole("radio", {
      name: /Standard \(2/,
    });
    const sensitiveSpacingRadio = textTab.getByRole("radio", {
      name: /Vertraulich \(3/,
    });
    const salutationInput = textTab.getByLabel("Anrede");
    const bodyTextarea = textTab.getByLabel("Brieftext");
    const closeInput = textTab.getByLabel("Grußformel");
    const signerInput = textTab.getByLabel("Angaben zum Unterzeichnenden");

    // Strictly M1 scope: only the 2 subject-spacing radios exist (deferred DES-002 toggles omitted)
    await expect(textTab.getByRole("radio")).toHaveCount(2);
    await expect(textTab.locator('input[type="checkbox"]')).toHaveCount(0);
    await expect(standardSpacingRadio).toBeChecked();
    await expect(sensitiveSpacingRadio).not.toBeChecked();

    // Grußformel initializes to "Mit freundlichen Grüßen" (REQ-013)
    await expect(closeInput).toHaveValue("Mit freundlichen Grüßen");

    // Populate a long Betreff that wraps onto at least 2 visual lines (no "Betreff:" prefix)
    const longSubject =
      "Fristgerechte Kündigung unseres bestehenden Rahmenvertrags für Wartungs- und Beratungsleistungen inklusive Bestätigung des Beendigungsdatums";
    await subjectInput.fill(longSubject);
    await salutationInput.fill("Sehr geehrte Damen und Herren,");
    await bodyTextarea.fill(
      "hiermit kündige ich den oben genannten Vertrag fristgerecht.\nBitte beachten Sie die vereinbarte Kündigungsfrist.\n\nBitte senden Sie mir eine schriftliche Bestätigung.\n\nVielen Dank für Ihre Unterstützung.",
    );
    await signerInput.fill("Max Mustermann");

    const textArea = page.locator('[data-zone="textArea"]');
    const subjectEl = textArea.locator('[data-element="subject"]');
    const salutationEl = textArea.locator('[data-element="salutation"]');
    const paragraphs = textArea.locator('[data-element="bodyParagraph"]');
    const closeEl = textArea.locator('[data-element="complimentaryClose"]');
    const signerEl = textArea.locator('[data-element="signerName"]');

    await expect(subjectEl).toHaveText(longSubject);
    await expect(subjectEl).not.toContainText("Betreff:");
    await expect(salutationEl).toHaveText("Sehr geehrte Damen und Herren,");
    await expect(paragraphs).toHaveCount(3);
    await expect(closeEl).toHaveText("Mit freundlichen Grüßen");
    await expect(signerEl).toHaveText("Max Mustermann");

    // Verify canonical DOM order: subject -> salutation -> letterBody -> complimentaryClose -> signatureBlock
    const childOrder = await textArea.evaluate((zone) =>
      Array.from(zone.children).map((el) => el.getAttribute("data-element")),
    );
    expect(childOrder).toEqual([
      "subject",
      "salutation",
      "letterBody",
      "complimentaryClose",
      "signatureBlock",
    ]);

    // Verify horizontal bounds (x = 25 mm, width = 165 mm -> right = 190 mm) and 2 blank lines top offset
    const textAreaBox = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(textAreaBox.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
    expectWithinMm(textAreaBox.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
    expectWithinMm(textAreaBox.rightMm, 190);
    expectWithinMm(
      textAreaBox.yMm,
      getTextAreaTopMm({ subjectTopBlankLines: 2 }),
    );

    // Verify 11 pt font size, 14.3 pt (130%) line height, left alignment, and bold Betreff
    const typography = await page.evaluate(() => {
      const pxToPt = (/** @type {string} */ val) =>
        (Number.parseFloat(val) * 72) / 96;
      const subject = document.querySelector('[data-element="subject"]');
      const salutation = document.querySelector('[data-element="salutation"]');
      const firstPara = document.querySelector('[data-element="bodyParagraph"]');
      const close = document.querySelector(
        '[data-element="complimentaryClose"]',
      );
      const signer = document.querySelector('[data-element="signerName"]');
      if (!subject || !salutation || !firstPara || !close || !signer) {
        throw new Error("Missing rendered textArea elements");
      }
      const subjectStyle = getComputedStyle(subject);
      const bodyStyle = getComputedStyle(firstPara);
      return {
        subjectFontPt: pxToPt(subjectStyle.fontSize),
        subjectLineHeightPt: pxToPt(subjectStyle.lineHeight),
        subjectWeight: Number.parseInt(subjectStyle.fontWeight, 10),
        subjectAlign: subjectStyle.textAlign,
        bodyFontPt: pxToPt(bodyStyle.fontSize),
        bodyLineHeightPt: pxToPt(bodyStyle.lineHeight),
        bodyWeight: Number.parseInt(bodyStyle.fontWeight, 10),
        bodyAlign: bodyStyle.textAlign,
      };
    });

    expect(typography.subjectFontPt).toBeCloseTo(11, 1);
    expect(typography.subjectLineHeightPt).toBeCloseTo(
      EXPECTED_LINE_HEIGHT_PT,
      1,
    );
    expect(typography.subjectWeight).toBeGreaterThanOrEqual(700);
    expect(typography.subjectAlign).toBe("left");
    expect(typography.bodyFontPt).toBeCloseTo(11, 1);
    expect(typography.bodyLineHeightPt).toBeCloseTo(EXPECTED_LINE_HEIGHT_PT, 1);
    expect(typography.bodyWeight).toBe(400);
    expect(typography.bodyAlign).toBe("left");

    // Measure every vertical box and gap in sheet mm
    const subjectBox = await measureInSheetMm(page, '[data-element="subject"]');
    const salutationBox = await measureInSheetMm(
      page,
      '[data-element="salutation"]',
    );
    const paraBoxes = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const paras = Array.from(
        document.querySelectorAll('[data-element="bodyParagraph"]'),
      );
      if (!sheet) throw new Error("Missing sheet");
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmY = sheetRect.height / 297;
      return paras.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          yMm: (r.top - sheetRect.top) / pxPerMmY,
          bottomMm: (r.bottom - sheetRect.top) / pxPerMmY,
          heightMm: r.height / pxPerMmY,
        };
      });
    });
    const closeBox = await measureInSheetMm(
      page,
      '[data-element="complimentaryClose"]',
    );
    const signerBox = await measureInSheetMm(
      page,
      '[data-element="signerName"]',
    );

    // Betreff actually wrapped onto >= 2 lines, and Anrede sits 2 blank lines below its LAST line
    expect(subjectBox.heightMm).toBeGreaterThan(LINE_HEIGHT_MM * 1.8);
    expectWithinMm(subjectBox.yMm, textAreaBox.yMm, 0.25);
    expectWithinMm(
      salutationBox.yMm - subjectBox.bottomMm,
      2 * LINE_HEIGHT_MM,
      0.3,
    );

    // Anrede -> Brieftext: 1 blank line
    const [p0, p1, p2] = paraBoxes;
    if (!p0 || !p1 || !p2) {
      throw new Error("Expected 3 body paragraphs");
    }
    expectWithinMm(p0.yMm - salutationBox.bottomMm, LINE_HEIGHT_MM, 0.3);

    // First paragraph contains a single \n -> 2 visual lines without an extra blank line
    expectWithinMm(p0.heightMm, 2 * LINE_HEIGHT_MM, 0.4);

    // Between paragraphs in Brieftext: 1 blank line
    expectWithinMm(p1.yMm - p0.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(p2.yMm - p1.bottomMm, LINE_HEIGHT_MM, 0.3);

    // Brieftext -> Grußformel: 1 blank line
    expectWithinMm(closeBox.yMm - p2.bottomMm, LINE_HEIGHT_MM, 0.3);

    // Grußformel -> printed signer name: >= 3 blank lines (exact 3L in M1)
    expectWithinMm(
      signerBox.yMm - closeBox.bottomMm,
      3 * LINE_HEIGHT_MM,
      0.3,
    );

    // Switch sensitive-subject spacing from 2 -> 3 blank lines via UI control (TC-002)
    await sensitiveSpacingRadio.check({ force: true });
    await expect(sensitiveSpacingRadio).toBeChecked();

    const sensitiveSubjectBox = await measureInSheetMm(
      page,
      '[data-element="subject"]',
    );
    expectWithinMm(
      sensitiveSubjectBox.yMm,
      getTextAreaTopMm({ subjectTopBlankLines: 3 }),
    );
    expectWithinMm(
      sensitiveSubjectBox.yMm - subjectBox.yMm,
      LINE_HEIGHT_MM,
      0.3,
    );

    // Verify 2 vs. 3 blank-line offset also holds below a tall Informationsblock (y_infoBottom > 90 mm)
    await page.getByRole("tab", { name: "Info" }).click();
    const infoTab = page.locator("info-tab");
    await infoTab.getByLabel("Ihr Zeichen").fill("AZ-2026-01");
    await infoTab.getByLabel("Unser Zeichen").fill("UZ-2026-02");
    await infoTab.getByLabel("Ihre Nachricht vom").fill("2026-11-10");
    await infoTab.getByLabel("Unsere Nachricht vom").fill("2026-12-01");
    await infoTab
      .getByLabel("Name", { exact: true })
      .fill("Maximiliane Musterfrau-Weber, Abteilung Vertragsmanagement");
    await infoTab.getByLabel("Telefon").fill("+49 30 123456789");
    await infoTab.getByLabel("Telefax").fill("+49 30 123456790");
    await infoTab
      .getByLabel("E-Mail")
      .fill("kundenservice.vertragsmanagement@beispiel-unternehmen.example.org");

    const tallInfoBox = await measureInSheetMm(
      page,
      '[data-zone="informationBlock"]',
    );
    expect(tallInfoBox.bottomMm).toBeGreaterThan(95);

    const subjectBelowTallInfo3 = await measureInSheetMm(
      page,
      '[data-element="subject"]',
    );
    expectWithinMm(
      subjectBelowTallInfo3.yMm,
      getTextAreaTopMm({
        infoBlockBottomMm: tallInfoBox.bottomMm,
        subjectTopBlankLines: 3,
      }),
    );

    await page.getByRole("tab", { name: "Text" }).click();
    await standardSpacingRadio.check({ force: true });
    const subjectBelowTallInfo2 = await measureInSheetMm(
      page,
      '[data-element="subject"]',
    );
    expectWithinMm(
      subjectBelowTallInfo2.yMm,
      getTextAreaTopMm({
        infoBlockBottomMm: tallInfoBox.bottomMm,
        subjectTopBlankLines: 2,
      }),
    );

    // WCAG 2.1 AA audit on populated Text tab
    const axeResults = await new AxeBuilder({ page })
      .include("authoring-sidebar")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("strips rich-text paste formatting to plain UTF-8 text and collapses consecutive blank lines in Brieftext (REQ-013, TC-006)", async ({
    page,
  }) => {
    const textTab = page.locator("text-tab");
    const subjectInput = textTab.getByLabel("Betreff", { exact: true });
    const salutationInput = textTab.getByLabel("Anrede");
    const bodyTextarea = textTab.getByLabel("Brieftext");
    const closeInput = textTab.getByLabel("Grußformel");
    const signerInput = textTab.getByLabel("Angaben zum Unterzeichnenden");

    // Rich-text paste into single-line fields collapses newlines and strips HTML markup
    await dispatchRichPaste(
      subjectInput,
      "Änderung „Tarif A“\r\n– Bestätigung",
      "<h1><strong>Änderung</strong> „Tarif A“</h1><p>– Bestätigung</p>",
    );
    await dispatchRichPaste(
      salutationInput,
      "Sehr geehrte Frau\nMüller,",
      "<em>Sehr geehrte Frau</em><br><u>Müller,</u>",
    );
    await closeInput.fill("");
    await dispatchRichPaste(
      closeInput,
      "Freundliche\r\nGrüße",
      "<span style='color:red'>Freundliche</span><br>Grüße",
    );
    await dispatchRichPaste(
      signerInput,
      "Dr. Max\nMustermann",
      "<b>Dr. Max</b> <i>Mustermann</i>",
    );

    await expect(subjectInput).toHaveValue("Änderung „Tarif A“ – Bestätigung");
    await expect(salutationInput).toHaveValue("Sehr geehrte Frau Müller,");
    await expect(closeInput).toHaveValue("Freundliche Grüße");
    await expect(signerInput).toHaveValue("Dr. Max Mustermann");

    // Rich-text paste into Brieftext with leading/trailing/multiple blank lines + single \n + UTF-8
    await dispatchRichPaste(
      bodyTextarea,
      "\r\n  \r\nErster Absatz Zeile 1\r\nErster Absatz Zeile 2\r\n\r\n\r\n\t \r\nZweiter Absatz mit „Äöüß“ – 10\u00A0€\n\n\n\nDritter Absatz\n  \n",
      "<p style='font-size:24px'><b>Erster Absatz</b></p><br><br><p><i>Zweiter Absatz</i></p>",
    );

    const textArea = page.locator('[data-zone="textArea"]');
    const paragraphs = textArea.locator('[data-element="bodyParagraph"]');
    await expect(paragraphs).toHaveCount(3);
    await expect(paragraphs).toHaveText([
      "Erster Absatz Zeile 1\nErster Absatz Zeile 2",
      "Zweiter Absatz mit „Äöüß“ – 10\u00A0€",
      "Dritter Absatz",
    ]);

    // Zero inline HTML formatting tags exist inside rendered Textfeld text elements
    const nestedFormattingTagCount = await textArea.evaluate(
      (zone) =>
        zone.querySelectorAll("b, strong, i, em, u, span, font, h1, style")
          .length,
    );
    expect(nestedFormattingTagCount).toBe(0);

    // Consecutive blank lines (\n{3,}) collapsed to exactly 1 blank line between paragraphs
    const paraMetrics = await page.evaluate(() => {
      const sheet = document.querySelector(".letter-sheet__page");
      const paras = Array.from(
        document.querySelectorAll('[data-element="bodyParagraph"]'),
      );
      if (!sheet) throw new Error("Missing sheet");
      const sheetRect = sheet.getBoundingClientRect();
      const pxPerMmY = sheetRect.height / 297;
      return paras.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          yMm: (r.top - sheetRect.top) / pxPerMmY,
          bottomMm: (r.bottom - sheetRect.top) / pxPerMmY,
          heightMm: r.height / pxPerMmY,
        };
      });
    });

    const [p0, p1, p2] = paraMetrics;
    if (!p0 || !p1 || !p2) {
      throw new Error("Expected 3 body paragraphs after rich paste");
    }
    expectWithinMm(p0.heightMm, 2 * LINE_HEIGHT_MM, 0.4);
    expectWithinMm(p1.yMm - p0.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(p2.yMm - p1.bottomMm, LINE_HEIGHT_MM, 0.3);
  });

  test("collapses omitted optional elements without stacking gaps while preserving 3-line signature space below non-empty Grußformel (REQ-010, TC-006)", async ({
    page,
  }) => {
    const textTab = page.locator("text-tab");
    const subjectInput = textTab.getByLabel("Betreff", { exact: true });
    const salutationInput = textTab.getByLabel("Anrede");
    const bodyTextarea = textTab.getByLabel("Brieftext");
    const closeInput = textTab.getByLabel("Grußformel");
    const signerInput = textTab.getByLabel("Angaben zum Unterzeichnenden");

    const textArea = page.locator('[data-zone="textArea"]');

    // 1. Omit Anrede: Betreff -> Brieftext collapses to 2 blank lines (max(2L, 1L), NOT 3L)
    await subjectInput.fill("Betreff ohne Anrede");
    await salutationInput.fill("");
    await bodyTextarea.fill("Erster Absatz des Brieftextes.");
    await signerInput.fill("Erika Mustermann");

    await expect(textArea.locator('[data-element="salutation"]')).toHaveCount(0);
    const subjectBox = await measureInSheetMm(page, '[data-element="subject"]');
    const bodyBox = await measureInSheetMm(page, '[data-element="letterBody"]');
    expectWithinMm(bodyBox.yMm - subjectBox.bottomMm, 2 * LINE_HEIGHT_MM, 0.3);

    // 2. Omit Betreff: Brieftext starts directly at y_textTop (no stacked top margin)
    await subjectInput.fill("");
    await expect(textArea.locator('[data-element="subject"]')).toHaveCount(0);
    const bodyAtTopBox = await measureInSheetMm(
      page,
      '[data-element="letterBody"]',
    );
    expectWithinMm(
      bodyAtTopBox.yMm,
      getTextAreaTopMm({ subjectTopBlankLines: 2 }),
    );

    // 3. Omit Brieftext with Anrede + Grußformel: gap collapses to 1 blank line (NOT 2L)
    await salutationInput.fill("Guten Tag,");
    await bodyTextarea.fill("");
    await expect(textArea.locator('[data-element="letterBody"]')).toHaveCount(0);
    const salutationBox = await measureInSheetMm(
      page,
      '[data-element="salutation"]',
    );
    const closeBox = await measureInSheetMm(
      page,
      '[data-element="complimentaryClose"]',
    );
    expectWithinMm(
      closeBox.yMm - salutationBox.bottomMm,
      LINE_HEIGHT_MM,
      0.3,
    );

    // 4. Clear printed signer name while keeping Grußformel -> 3 blank lines of signature space MUST remain reserved
    await signerInput.fill("");
    await expect(textArea.locator('[data-element="signerName"]')).toHaveCount(0);
    await expect(
      textArea.locator('[data-element="signatureSpace"]'),
    ).toHaveCount(1);

    const closeBoxEmptySigner = await measureInSheetMm(
      page,
      '[data-element="complimentaryClose"]',
    );
    const sigSpaceBox = await measureInSheetMm(
      page,
      '[data-element="signatureSpace"]',
    );
    const textAreaBoxEmptySigner = await measureInSheetMm(
      page,
      '[data-zone="textArea"]',
    );

    expectWithinMm(sigSpaceBox.heightMm, 3 * LINE_HEIGHT_MM, 0.3);
    expectWithinMm(
      textAreaBoxEmptySigner.bottomMm - closeBoxEmptySigner.bottomMm,
      3 * LINE_HEIGHT_MM,
      0.3,
    );

    // 5. Clear Grußformel while keeping Anrede + signer name -> no stacked 4L gap, collapses cleanly to 3L
    await closeInput.fill("");
    await signerInput.fill("Erika Mustermann");
    await expect(
      textArea.locator('[data-element="complimentaryClose"]'),
    ).toHaveCount(0);
    await expect(
      textArea.locator('[data-element="signatureSpace"]'),
    ).toHaveCount(0);

    const salutationBeforeSigner = await measureInSheetMm(
      page,
      '[data-element="salutation"]',
    );
    const signerAfterSalutation = await measureInSheetMm(
      page,
      '[data-element="signerName"]',
    );
    expectWithinMm(
      signerAfterSalutation.yMm - salutationBeforeSigner.bottomMm,
      3 * LINE_HEIGHT_MM,
      0.3,
    );

    // 6. Clear all fields -> Textfeld collapses completely with zero dangling signature space
    await salutationInput.fill("");
    await signerInput.fill("");
    await expect(textArea.locator('[data-element]')).toHaveCount(0);
    const emptyTextAreaBox = await measureInSheetMm(
      page,
      '[data-zone="textArea"]',
    );
    expect(emptyTextAreaBox.heightMm).toBeLessThanOrEqual(0.1);
  });
});
