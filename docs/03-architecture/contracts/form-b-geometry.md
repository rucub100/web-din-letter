# Form B Geometry & Typography Contract

## DAT-002: Form B Geometry & Zone Typography Constants

- **Traces to:** `[DOM-001]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-029]`, `[DOM-030]`, `[REQ-001]`, `[REQ-002]`, `[REQ-003]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-012]`, `[REQ-015]`, `[REQ-016]`, `[ARC-002]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DES-001]`
- **Kind:** Constants Contract

Deeply frozen constants for `Form B` (`[REQ-005]`; extends to `FORM_A_GEOMETRY` per `[REQ-006]`) and DIN 5008 zone typography (`[REQ-001..003]`, `[REQ-007..010]`). Derived dimensions are computed rather than duplicated.

```ts
const MM_PER_PT = 25.4 / 72; // [CON-006]

const FORM_B_GEOMETRY = {
  id: "formB" as const, // later: 'formA' | 'formB'
  page: {
    widthMm: 210,
    heightMm: 297,
    toleranceMm: 0.5,
    printableEdgeMarginMm: 5,
  },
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
} as const;

const TYPOGRAPHY_RULES = {
  allowedBaseFontSizesPt: [10, 11, 12],
  defaultBaseFontSizePt: 11,
  minLineHeightFactor: 1.3,
  endorsementZone: {
    fontSizePt: 8,
    returnAddressMinFontSizePt: 6,
    lineHeightPt: 10,
    maxLines: 5,
  },
  recipientAddressZone: { maxFontSizePt: 11, lineHeightMm: 4.55, maxLines: 6 },
  informationBlock: {
    labelFontSizePt: 8,
    valueFontSizePt: 10,
    valueMinFontSizePt: 8,
    lineHeightPt: 12,
  },
  textAreaBlankLines: {
    beforeSubjectDefault: 2,
    beforeSubjectSensitive: 3,
    afterSubject: 2,
    afterSalutation: 1,
    betweenParagraphs: 1,
    beforeComplimentaryClose: 1,
    minSignatureSpace: 3,
    beforePageNumberingOrFooter: 1,
  },
} as const;
```

### Invariants

1. **Units (`[CON-006]`):** Spatial fields use `*Mm`, typography `*Pt`, ratios/counts `*Factor`/`*Lines`; zero `px` constants.
2. **Universal printable edge margin:** No rendered content, mark, letterhead graphic/text, or footer may enter within `5 mm` of any edge (`x ∈ [5, 205]`, `y ∈ [5, 292]`). Full-width bands (`letterhead`) reserve layout space only.
3. **Duplex-ready `Textfeld` horizontal bounds:** $w_{\text{text}} = 210 - 25 - 20 = 165\text{ mm}$; $x_{\text{text}} = \text{innerMarginMm} = 25\text{ mm}$ on single-sided/odd pages, mirroring to $\text{outerMarginMm} = 20\text{ mm}$ on even/back pages.
4. **Derived `Textfeld` vertical bounds:**
   - Page 1: $y_{\text{textTop}} = \max(y_{\text{addressBottom}}, y_{\text{infoBottom}}) + \text{subjectTopBlankLines} \times (\text{baseFontSizePt} \times \text{lineHeightFactor} \times \text{MM\_PER\_PT})$ ($y_{\text{addressBottom}} = 90\text{ mm}$ on Form B).
   - Page 2+ (_Folgeseiten_): $y_{\text{textTop}} = \text{continuationTopMarginMm} = 20\text{ mm}$.
   - Bottom: $y_{\text{textBottom}} \le 277\text{ mm}$, `≥ 1` blank line above `Seitennummerierung`/`Fußzeile` (and between them).
5. **Caps & tolerance:** `informationBlock` height `≤ 85 mm` ($y_{\text{infoBottom}} \le 135\text{ mm}$ on Form B); rendered/printed output conforms within `±0.5 mm`.
