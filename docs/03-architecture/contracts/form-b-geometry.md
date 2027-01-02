# DIN 5008 Letter Geometry & Typography Contract

## DAT-002: DIN 5008 Page Geometry & Zone Typography Constants

- **Traces to:** `[DOM-001]`, `[DOM-002]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-029]`, `[DOM-030]`, `[DOM-035]`, `[DOM-038]`, `[REQ-001]`, `[REQ-002]`, `[REQ-003]`, `[REQ-004]`, `[REQ-005]`, `[REQ-006]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-012]`, `[REQ-015]`, `[REQ-016]`, `[REQ-022]`, `[REQ-025]`, `[REQ-027]`, `[REQ-028]`, `[REQ-029]`, `[REQ-030]`, `[ARC-002]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[CON-008]`, `[DES-001]`, `[DES-004]`
- **Kind:** Constants Contract

Deeply frozen constants for `Form B` (`[REQ-005]`, implemented in M1) and `Form A` (`[REQ-006]`, `[REQ-025]`, M2), follow-up pages (`[REQ-027]`, `[REQ-028]`), footer (`[REQ-030]`), non-printing `DL`/`C6/5` envelope window overlay (`[REQ-022]`), and DIN 5008 zone typography (`[REQ-001..003]`, `[REQ-007..010]`, `[REQ-029]`). Derived dimensions are computed rather than duplicated.

```ts
const MM_PER_PT = 25.4 / 72; // [CON-006]

const SHARED_A4_PAGE = {
  widthMm: 210,
  heightMm: 297,
  toleranceMm: 0.5,
  printableEdgeMarginMm: 5,
} as const;

const SHARED_MARGINS = {
  innerMarginMm: 25,
  outerMarginMm: 20,
  continuationTopMarginMm: 20,
  bottomContentMarginMm: 20,
} as const;

const FORM_B_GEOMETRY = {
  id: "formB" as const,
  page: SHARED_A4_PAGE,
  margins: SHARED_MARGINS,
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

const FORM_A_GEOMETRY = {
  id: "formA" as const, // M2 ([REQ-006], [REQ-025])
  page: SHARED_A4_PAGE,
  margins: SHARED_MARGINS,
  letterhead: { xMm: 0, yMm: 0, widthMm: 210, heightMm: 27 },
  addressField: { xMm: 20, yMm: 27, widthMm: 85, heightMm: 45 },
  endorsementZone: { xMm: 25, yMm: 27, widthMm: 80, heightMm: 17.7 },
  recipientAddressZone: { xMm: 25, yMm: 44.7, widthMm: 80, heightMm: 27.3 },
  informationBlock: { xMm: 125, yMm: 32, widthMm: 75, maxHeightMm: 85 },
  foldMarks: {
    upper: { xMm: 5, yMm: 87, lengthMm: 5 },
    lower: { xMm: 5, yMm: 192, lengthMm: 5 },
  },
  punchMark: { xMm: 5, yMm: 148.5, lengthMm: 8 },
} as const;

const LETTER_GEOMETRIES = {
  formA: FORM_A_GEOMETRY,
  formB: FORM_B_GEOMETRY,
} as const;

const CONTINUATION_PAGE_GEOMETRY = {
  // M2 Folgeseiten ([REQ-027], [REQ-028])
  topMarginMm: 20,
  bottomContentMarginMm: 20,
  topPageNumberYMm: 12, // centered '- x -' inside top band, ≥ 5 mm edge margin & ≥ 1 blank line above text
  textAreaTopWithTopNumberMm: 20,
} as const;

const FOOTER_GEOMETRY = {
  // M2 Fußzeile ([REQ-030])
  xMm: 25,
  widthMm: 165,
  bottomAnchorYMm: 292, // 5 mm printable bottom margin
  maxColumns: 4,
  columnGapMm: 4,
} as const;

const ENVELOPE_WINDOW_OVERLAY = {
  // M2 non-printing DIN 680 DL / C6/5 alignment check on A4 sheet ([REQ-022])
  xMm: 20,
  windowWidthMm: 90,
  safeAddressWidthMm: 85,
  heightMm: 45,
  yMmByForm: { formA: 27, formB: 45 },
} as const;

const TYPOGRAPHY_RULES = {
  allowedBaseFontSizesPt: [10, 11, 12],
  defaultBaseFontSizePt: 11,
  minLineHeightFactor: 1.3,
  allowedLineHeightFactors: [1.3, 1.35, 1.4, 1.5], // M2 presets ([REQ-029])
  defaultParagraphSpacingLines: 1,
  minParagraphSpacingLines: 0.5,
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
  footer: {
    minFontSizePt: 7,
    maxFontSizePt: 8,
    defaultFontSizePt: 7.5,
    lineHeightFactor: 1.25,
  },
  textAreaBlankLines: {
    beforeSubjectDefault: 2,
    beforeSubjectSensitive: 3,
    afterSubject: 2,
    afterSalutation: 1,
    betweenParagraphs: 1,
    beforeComplimentaryClose: 1,
    minSignatureSpace: 3,
    maxSignatureSpace: 5,
    beforeEnclosureOrDistribution: 1,
    beforePostscript: 1,
    beforePageNumberingOrFooter: 1,
  },
} as const;
```

### Invariants

1. **Units (`[CON-006]`):** Spatial fields use `*Mm`, typography `*Pt`, ratios/counts `*Factor`/`*Lines`; zero `px` constants.
2. **Universal printable edge margin:** No rendered content, mark, letterhead graphic/text, top page number, or footer may enter within `5 mm` of any edge (`x ∈ [5, 205]`, `y ∈ [5, 292]`). Full-width bands (`letterhead`) reserve layout space only.
3. **Duplex-ready `Textfeld` horizontal bounds:** $w_{\text{text}} = 210 - 25 - 20 = 165\text{ mm}$; $x_{\text{text}} = \text{innerMarginMm} = 25\text{ mm}$ on single-sided/odd pages, mirroring to $\text{outerMarginMm} = 20\text{ mm}$ on even/back pages.
4. **Derived `Textfeld` vertical bounds (Form A & Form B):**
   - Page 1: $y_{\text{addressBottom}} = y_{\text{addressField}} + 45\text{ mm}$ (`72 mm` Form A, `90 mm` Form B); $y_{\text{textTop}} = \max(y_{\text{addressBottom}}, y_{\text{infoBottom}}) + \text{subjectTopBlankLines} \times (\text{baseFontSizePt} \times \text{lineHeightFactor} \times \text{MM\_PER\_PT})$.
   - Page 2+ (_Folgeseiten_): $y_{\text{textTop}} = \max(\text{continuationTopMarginMm}, y_{\text{continuationHeaderBottom}} + 1\text{ blank line})$ (`20 mm` default).
   - Bottom (every page): $y_{\text{textBottom}} \le \min(277\text{ mm}, y_{\text{bottomBlockTop}} - 1\text{ blank line})$, where $y_{\text{bottomBlockTop}}$ is the top of `Seitennummerierung` (if bottom-placed) or `Fußzeile` (whichever is higher; `Seitennummerierung` sits `≥ 1` blank line above `Fußzeile`).
5. **Caps & tolerance:** `informationBlock` height `≤ 85 mm` ($y_{\text{infoBottom}} \le 117\text{ mm}$ Form A, $\le 135\text{ mm}$ Form B); rendered and printed output conforms within `±0.5 mm`.
6. **Non-printing overlay isolation (`[REQ-022]`):** `ENVELOPE_WINDOW_OVERLAY` and DIN zone guides render exclusively on screen and MUST be excluded from `@media print`.
