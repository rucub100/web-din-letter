// @ts-check
// verifies: [REQ-001], [REQ-003], [REQ-004], [REQ-005], [REQ-007], [REQ-008], [REQ-009], [CON-004], [CON-006], [DAT-002], [TC-001]

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FORM_B_GEOMETRY,
  getRecipientAddressFontSizePt,
  getTextAreaBottomLimitMm,
  getTextAreaLineHeightMm,
  getTextAreaTopMm,
  getTextAreaWidthMm,
  MM_PER_PT,
  ptToMm,
  TYPOGRAPHY_RULES,
} from "../../src/letter/geometry.js";

/**
 * @param {unknown} value
 * @param {string} label
 */
function assertDeeplyFrozen(value, label) {
  if (value === null || typeof value !== "object") return;
  assert.ok(Object.isFrozen(value), `Expected ${label} to be frozen`);
  for (const [key, nested] of Object.entries(value)) {
    assertDeeplyFrozen(nested, `${label}.${key}`);
  }
}

/**
 * @param {number} actual
 * @param {number} expected
 */
function assertApprox(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `Expected ${actual} ≈ ${expected}`);
}

describe("Form B geometry & typography contracts ([DAT-002], [CON-006], [TC-001])", () => {
  it("deeply freezes every nested object/array in FORM_B_GEOMETRY and TYPOGRAPHY_RULES", () => {
    assertDeeplyFrozen(FORM_B_GEOMETRY, "FORM_B_GEOMETRY");
    assertDeeplyFrozen(TYPOGRAPHY_RULES, "TYPOGRAPHY_RULES");
  });

  it("matches exact normative DIN 5008:2020-03 Form B coordinates and marks", () => {
    assert.deepEqual(FORM_B_GEOMETRY, {
      id: "formB",
      page: { widthMm: 210, heightMm: 297, toleranceMm: 0.5, printableEdgeMarginMm: 5 },
      margins: {
        innerMarginMm: 25,
        outerMarginMm: 20,
        continuationTopMarginMm: 20,
        bottomContentMarginMm: 20,
      },
      letterhead: { xMm: 0, yMm: 0, widthMm: 210, heightMm: 45 },
      addressField: { xMm: 20, yMm: 45, widthMm: 85, heightMm: 45 },
      endorsementZone: { xMm: 25, yMm: 45, widthMm: 80, heightMm: 17.7 },
      recipientAddressZone: { xMm: 25, yMm: 62.7, widthMm: 80, heightMm: 27.3 },
      informationBlock: { xMm: 125, yMm: 50, widthMm: 75, maxHeightMm: 85 },
      foldMarks: {
        upper: { xMm: 5, yMm: 105, lengthMm: 5 },
        lower: { xMm: 5, yMm: 210, lengthMm: 5 },
      },
      punchMark: { xMm: 5, yMm: 148.5, lengthMm: 8 },
    });
  });

  it("satisfies normative DIN 5008 zone capacity, width, cap, and edge-clearance invariants", () => {
    assert.equal(MM_PER_PT, 25.4 / 72);

    // 5 x 10 pt <= 17.7 mm (Zusatz- und Vermerkzone)
    assert.ok(
      TYPOGRAPHY_RULES.endorsementZone.maxLines *
        ptToMm(TYPOGRAPHY_RULES.endorsementZone.lineHeightPt) <=
        FORM_B_GEOMETRY.endorsementZone.heightMm,
    );

    // 6 x 4.55 mm = 27.3 mm (Anschriftzone) & font size capped at 11 pt
    assertApprox(
      TYPOGRAPHY_RULES.recipientAddressZone.maxLines *
        TYPOGRAPHY_RULES.recipientAddressZone.lineHeightMm,
      FORM_B_GEOMETRY.recipientAddressZone.heightMm,
    );
    assert.equal(getRecipientAddressFontSizePt(10), 10);
    assert.equal(getRecipientAddressFontSizePt(11), 11);
    assert.equal(getRecipientAddressFontSizePt(12), 11);
    assert.equal(getRecipientAddressFontSizePt(), 11);

    // Endorsement + recipient sub-zones partition the 45 mm Anschriftfeld contiguously
    assert.equal(
      FORM_B_GEOMETRY.endorsementZone.yMm + FORM_B_GEOMETRY.endorsementZone.heightMm,
      FORM_B_GEOMETRY.recipientAddressZone.yMm,
    );
    assert.equal(
      FORM_B_GEOMETRY.endorsementZone.heightMm +
        FORM_B_GEOMETRY.recipientAddressZone.heightMm,
      FORM_B_GEOMETRY.addressField.heightMm,
    );

    // 165 mm Textfeld width, 277 mm bottom limit, and 135 mm info-block bottom cap
    assert.equal(getTextAreaWidthMm(), 165);
    assert.equal(getTextAreaBottomLimitMm(), 277);
    assert.equal(
      FORM_B_GEOMETRY.informationBlock.yMm + FORM_B_GEOMETRY.informationBlock.maxHeightMm,
      135,
    );

    // >= 5 mm printable edge clearance for all marks
    const edge = FORM_B_GEOMETRY.page.printableEdgeMarginMm;
    for (const mark of [
      FORM_B_GEOMETRY.foldMarks.upper,
      FORM_B_GEOMETRY.foldMarks.lower,
      FORM_B_GEOMETRY.punchMark,
    ]) {
      assert.ok(mark.xMm >= edge);
      assert.ok(mark.xMm + mark.lengthMm <= FORM_B_GEOMETRY.page.widthMm - edge);
      assert.ok(mark.yMm >= edge && mark.yMm <= FORM_B_GEOMETRY.page.heightMm - edge);
    }
  });

  it("computes derived line heights and Textfeld top coordinates across boundary cases", () => {
    const lh11 = getTextAreaLineHeightMm();
    assertApprox(lh11, ptToMm(14.3));
    assertApprox(getTextAreaLineHeightMm(10, 1.3), ptToMm(13.0));
    assertApprox(getTextAreaLineHeightMm(12, 1.3), ptToMm(15.6));

    assertApprox(getTextAreaTopMm({ infoBlockBottomMm: -10 }), 90 + 2 * lh11);
    assertApprox(getTextAreaTopMm({ infoBlockBottomMm: 90 }), 90 + 2 * lh11);
    assertApprox(getTextAreaTopMm({ infoBlockBottomMm: 70, subjectTopBlankLines: 3 }), 90 + 3 * lh11);
    assertApprox(getTextAreaTopMm({ infoBlockBottomMm: 110 }), 110 + 2 * lh11);
    assertApprox(getTextAreaTopMm({ infoBlockBottomMm: 160 }), 135 + 2 * lh11);
    assert.equal(getTextAreaTopMm({ pageNumber: 2, infoBlockBottomMm: 120 }), 20);
  });
});
