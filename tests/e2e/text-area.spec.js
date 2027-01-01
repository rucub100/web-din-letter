// @ts-check
// verifies: [REQ-001], [REQ-003], [REQ-005], [REQ-010], [REQ-013], [TC-002], [TC-006]

import { expect, test } from "@playwright/test";
import {
  FORM_B_GEOMETRY,
  getTextAreaLineHeightMm,
  getTextAreaTopMm,
  getTextAreaWidthMm,
  TYPOGRAPHY_RULES,
} from "../../src/letter/geometry.js";
import {
  dispatchRichPaste,
  expectWcagAA,
  expectWithinMm,
  measureAllInSheetMm,
  measureInSheetMm,
  openDesktopApp,
  readTypography,
} from "./helpers.js";

const LINE_HEIGHT_MM = getTextAreaLineHeightMm(
  TYPOGRAPHY_RULES.defaultBaseFontSizePt,
  TYPOGRAPHY_RULES.minLineHeightFactor,
);
const EXPECTED_LINE_HEIGHT_PT =
  TYPOGRAPHY_RULES.defaultBaseFontSizePt * TYPOGRAPHY_RULES.minLineHeightFactor;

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
  };
}

test.describe("Textfeld core structure, DIN 5008 vertical spacing, sensitive-subject offset & plain-text paste (REQ-001, REQ-003, REQ-005, REQ-010, REQ-013, TC-002, TC-006)", () => {
  test.beforeEach(async ({ page }) => {
    await openDesktopApp(page, "Text");
  });

  test("renders canonical DIN 5008 order, typography (11 pt / 14.3 pt), wrapped bold Betreff, exact blank-line gaps & WCAG 2.1 AA", async ({
    page,
  }) => {
    const f = getTextFields(page);
    await expect(f.tab).toBeVisible();
    await expect(f.tab.getByRole("radio")).toHaveCount(2);
    await expect(f.tab.locator('input[type="checkbox"]')).toHaveCount(0);
    await expect(f.standardSpacing).toBeChecked();
    await expect(f.sensitiveSpacing).not.toBeChecked();
    await expect(f.close).toHaveValue("Mit freundlichen Grüßen");

    const longSubject =
      "Fristgerechte Kündigung unseres bestehenden Rahmenvertrags für Wartungs- und Beratungsleistungen inklusive Bestätigung des Beendigungsdatums";
    await f.subject.fill(longSubject);
    await f.salutation.fill("Sehr geehrte Damen und Herren,");
    await f.body.fill(
      "hiermit kündige ich den oben genannten Vertrag fristgerecht.\nBitte beachten Sie die vereinbarte Kündigungsfrist.\n\nBitte senden Sie mir eine schriftliche Bestätigung.\n\nVielen Dank für Ihre Unterstützung.",
    );
    await f.signer.fill("Max Mustermann");

    const textArea = page.locator('[data-zone="textArea"]');
    await expect(textArea.locator('[data-element="subject"]')).toHaveText(longSubject);
    await expect(textArea.locator('[data-element="subject"]')).not.toContainText("Betreff:");
    await expect(textArea.locator('[data-element="salutation"]')).toHaveText("Sehr geehrte Damen und Herren,");
    await expect(textArea.locator('[data-element="bodyParagraph"]')).toHaveCount(3);
    await expect(textArea.locator('[data-element="complimentaryClose"]')).toHaveText("Mit freundlichen Grüßen");
    await expect(textArea.locator('[data-element="signerName"]')).toHaveText("Max Mustermann");

    const childOrder = await textArea.evaluate((zone) =>
      Array.from(zone.children).map((el) => el.getAttribute("data-element")),
    );
    expect(childOrder).toEqual(["subject", "salutation", "letterBody", "complimentaryClose", "signatureBlock"]);

    const textAreaBox = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(textAreaBox.xMm, FORM_B_GEOMETRY.margins.innerMarginMm);
    expectWithinMm(textAreaBox.widthMm, getTextAreaWidthMm(FORM_B_GEOMETRY));
    expectWithinMm(textAreaBox.rightMm, 190);
    expectWithinMm(textAreaBox.yMm, getTextAreaTopMm({ subjectTopBlankLines: 2 }));

    const subjectTypo = await readTypography(page, '[data-element="subject"]');
    const bodyTypo = await readTypography(page, '[data-element="bodyParagraph"]');
    expect(subjectTypo.fontSizePt).toBeCloseTo(11, 1);
    expect(subjectTypo.lineHeightPt).toBeCloseTo(EXPECTED_LINE_HEIGHT_PT, 1);
    expect(subjectTypo.fontWeight).toBeGreaterThanOrEqual(700);
    expect(subjectTypo.textAlign).toBe("left");
    expect(bodyTypo.fontSizePt).toBeCloseTo(11, 1);
    expect(bodyTypo.lineHeightPt).toBeCloseTo(EXPECTED_LINE_HEIGHT_PT, 1);
    expect(bodyTypo.fontWeight).toBe(400);
    expect(bodyTypo.textAlign).toBe("left");

    const subjectBox = await measureInSheetMm(page, '[data-element="subject"]');
    const salutationBox = await measureInSheetMm(page, '[data-element="salutation"]');
    const [p0, p1, p2] = await measureAllInSheetMm(page, '[data-element="bodyParagraph"]');
    const closeBox = await measureInSheetMm(page, '[data-element="complimentaryClose"]');
    const signerBox = await measureInSheetMm(page, '[data-element="signerName"]');
    if (!p0 || !p1 || !p2) throw new Error("Expected 3 body paragraphs");

    expect(subjectBox.heightMm).toBeGreaterThan(LINE_HEIGHT_MM * 1.8);
    expectWithinMm(subjectBox.yMm, textAreaBox.yMm, 0.25);
    expectWithinMm(salutationBox.yMm - subjectBox.bottomMm, 2 * LINE_HEIGHT_MM, 0.3);
    expectWithinMm(p0.yMm - salutationBox.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(p0.heightMm, 2 * LINE_HEIGHT_MM, 0.4);
    expectWithinMm(p1.yMm - p0.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(p2.yMm - p1.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(closeBox.yMm - p2.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(signerBox.yMm - closeBox.bottomMm, 3 * LINE_HEIGHT_MM, 0.3);

    // Sensitive-subject spacing 2 -> 3 blank lines via UI control
    await f.sensitiveSpacing.check({ force: true });
    await expect(f.sensitiveSpacing).toBeChecked();
    const sensitiveSubjectBox = await measureInSheetMm(page, '[data-element="subject"]');
    expectWithinMm(sensitiveSubjectBox.yMm, getTextAreaTopMm({ subjectTopBlankLines: 3 }));
    expectWithinMm(sensitiveSubjectBox.yMm - subjectBox.yMm, LINE_HEIGHT_MM, 0.3);

    // 2 vs. 3 blank-line offset also holds below a tall Informationsblock (y_infoBottom > 90 mm)
    await page.getByRole("tab", { name: "Info" }).click();
    const infoTab = page.locator("info-tab");
    await infoTab.getByLabel("Ihr Zeichen").fill("AZ-2026-01");
    await infoTab.getByLabel("Unser Zeichen").fill("UZ-2026-02");
    await infoTab.getByLabel("Ihre Nachricht vom").fill("2026-11-10");
    await infoTab.getByLabel("Unsere Nachricht vom").fill("2026-12-01");
    await infoTab.getByLabel("Name", { exact: true }).fill("Maximiliane Musterfrau-Weber, Abteilung Vertragsmanagement");
    await infoTab.getByLabel("Telefon").fill("+49 30 123456789");
    await infoTab.getByLabel("Telefax").fill("+49 30 123456790");
    await infoTab.getByLabel("E-Mail").fill("kundenservice.vertragsmanagement@beispiel-unternehmen.example.org");

    const tallInfoBox = await measureInSheetMm(page, '[data-zone="informationBlock"]');
    expect(tallInfoBox.bottomMm).toBeGreaterThan(95);
    expectWithinMm(
      (await measureInSheetMm(page, '[data-element="subject"]')).yMm,
      getTextAreaTopMm({ infoBlockBottomMm: tallInfoBox.bottomMm, subjectTopBlankLines: 3 }),
    );

    await page.getByRole("tab", { name: "Text" }).click();
    await f.standardSpacing.check({ force: true });
    expectWithinMm(
      (await measureInSheetMm(page, '[data-element="subject"]')).yMm,
      getTextAreaTopMm({ infoBlockBottomMm: tallInfoBox.bottomMm, subjectTopBlankLines: 2 }),
    );

    await expectWcagAA(page, "authoring-sidebar");
  });

  test("strips rich-text paste formatting to plain UTF-8 text and collapses consecutive blank lines in Brieftext (REQ-013, TC-006)", async ({
    page,
  }) => {
    const f = getTextFields(page);

    await dispatchRichPaste(f.subject, "Änderung „Tarif A“\r\n– Bestätigung", "<h1><strong>Änderung</strong> „Tarif A“</h1><p>– Bestätigung</p>");
    await dispatchRichPaste(f.salutation, "Sehr geehrte Frau\nMüller,", "<em>Sehr geehrte Frau</em><br><u>Müller,</u>");
    await f.close.fill("");
    await dispatchRichPaste(f.close, "Freundliche\r\nGrüße", "<span style='color:red'>Freundliche</span><br>Grüße");
    await dispatchRichPaste(f.signer, "Dr. Max\nMustermann", "<b>Dr. Max</b> <i>Mustermann</i>");

    await expect(f.subject).toHaveValue("Änderung „Tarif A“ – Bestätigung");
    await expect(f.salutation).toHaveValue("Sehr geehrte Frau Müller,");
    await expect(f.close).toHaveValue("Freundliche Grüße");
    await expect(f.signer).toHaveValue("Dr. Max Mustermann");

    await dispatchRichPaste(
      f.body,
      "\r\n  \r\nErster Absatz Zeile 1\r\nErster Absatz Zeile 2\r\n\r\n\r\n\t \r\nZweiter Absatz mit „Äöüß“ – 10\u00A0€\n\n\n\nDritter Absatz\n  \n",
      "<p style='font-size:24px'><b>Erster Absatz</b></p><br><br><p><i>Zweiter Absatz</i></p>",
    );

    const textArea = page.locator('[data-zone="textArea"]');
    const paragraphs = textArea.locator('[data-element="bodyParagraph"]');
    await expect(paragraphs).toHaveText([
      "Erster Absatz Zeile 1\nErster Absatz Zeile 2",
      "Zweiter Absatz mit „Äöüß“ – 10\u00A0€",
      "Dritter Absatz",
    ]);

    const formattingTags = await textArea.evaluate(
      (zone) => zone.querySelectorAll("b, strong, i, em, u, span, font, h1, style").length,
    );
    expect(formattingTags).toBe(0);

    const [p0, p1, p2] = await measureAllInSheetMm(page, '[data-element="bodyParagraph"]');
    if (!p0 || !p1 || !p2) throw new Error("Expected 3 body paragraphs after rich paste");
    expectWithinMm(p0.heightMm, 2 * LINE_HEIGHT_MM, 0.4);
    expectWithinMm(p1.yMm - p0.bottomMm, LINE_HEIGHT_MM, 0.3);
    expectWithinMm(p2.yMm - p1.bottomMm, LINE_HEIGHT_MM, 0.3);
  });

  test("collapses omitted optional elements without stacking gaps while preserving 3-line signature space below non-empty Grußformel (REQ-010, TC-006)", async ({
    page,
  }) => {
    const f = getTextFields(page);
    const textArea = page.locator('[data-zone="textArea"]');

    // 1. Omit Anrede: Betreff -> Brieftext collapses to 2L
    await f.subject.fill("Betreff ohne Anrede");
    await f.salutation.fill("");
    await f.body.fill("Erster Absatz des Brieftextes.");
    await f.signer.fill("Erika Mustermann");
    await expect(textArea.locator('[data-element="salutation"]')).toHaveCount(0);
    expectWithinMm(
      (await measureInSheetMm(page, '[data-element="letterBody"]')).yMm -
        (await measureInSheetMm(page, '[data-element="subject"]')).bottomMm,
      2 * LINE_HEIGHT_MM,
      0.3,
    );

    // 2. Omit Betreff: Brieftext starts directly at y_textTop
    await f.subject.fill("");
    await expect(textArea.locator('[data-element="subject"]')).toHaveCount(0);
    expectWithinMm(
      (await measureInSheetMm(page, '[data-element="letterBody"]')).yMm,
      getTextAreaTopMm({ subjectTopBlankLines: 2 }),
    );

    // 3. Omit Brieftext with Anrede + Grußformel: collapses to 1L
    await f.salutation.fill("Guten Tag,");
    await f.body.fill("");
    await expect(textArea.locator('[data-element="letterBody"]')).toHaveCount(0);
    expectWithinMm(
      (await measureInSheetMm(page, '[data-element="complimentaryClose"]')).yMm -
        (await measureInSheetMm(page, '[data-element="salutation"]')).bottomMm,
      LINE_HEIGHT_MM,
      0.3,
    );

    // 4. Empty signer name with non-empty Grußformel still reserves 3L signature space
    await f.signer.fill("");
    await expect(textArea.locator('[data-element="signerName"]')).toHaveCount(0);
    await expect(textArea.locator('[data-element="signatureSpace"]')).toHaveCount(1);
    const closeBox = await measureInSheetMm(page, '[data-element="complimentaryClose"]');
    const sigSpaceBox = await measureInSheetMm(page, '[data-element="signatureSpace"]');
    const areaBox = await measureInSheetMm(page, '[data-zone="textArea"]');
    expectWithinMm(sigSpaceBox.heightMm, 3 * LINE_HEIGHT_MM, 0.3);
    expectWithinMm(areaBox.bottomMm - closeBox.bottomMm, 3 * LINE_HEIGHT_MM, 0.3);

    // 5. Empty Grußformel with Anrede + signer name -> collapses cleanly to 3L
    await f.close.fill("");
    await f.signer.fill("Erika Mustermann");
    await expect(textArea.locator('[data-element="complimentaryClose"]')).toHaveCount(0);
    await expect(textArea.locator('[data-element="signatureSpace"]')).toHaveCount(0);
    expectWithinMm(
      (await measureInSheetMm(page, '[data-element="signerName"]')).yMm -
        (await measureInSheetMm(page, '[data-element="salutation"]')).bottomMm,
      3 * LINE_HEIGHT_MM,
      0.3,
    );

    // 6. All empty -> Textfeld collapses completely
    await f.salutation.fill("");
    await f.signer.fill("");
    await expect(textArea.locator("[data-element]")).toHaveCount(0);
    expect((await measureInSheetMm(page, '[data-zone="textArea"]')).heightMm).toBeLessThanOrEqual(0.1);
  });
});
