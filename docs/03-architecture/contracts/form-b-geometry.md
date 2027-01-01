# Form B Geometry & Typography Contract

> **DAG Rule:** `DAT-XXX` — Primary: `[DOM-XXX]`, `[REQ-XXX]`, `[ARC-XXX]` | Allowed: `[CON-XXX]`, `[NFR-XXX]`, `[DES-XXX]`  
> **Template:** [`../../TEMPLATES.md`](../../TEMPLATES.md#03-architecture)

## DAT-002: Form B Geometry & Zone Typography Constants

- **Traces to:** `[DOM-001]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-029]`, `[DOM-030]`, `[REQ-001]`, `[REQ-002]`, `[REQ-003]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-012]`, `[REQ-015]`, `[REQ-016]`, `[ARC-002]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DES-001]`
- **Kind:** Data Schema / Constants Contract
- **Definition:**

  Read-only constants defining DIN 5008 `Form B [DOM-003]` page and zone geometry (`mm`) and zone typography rules (`pt` / `mm`). Derived dimensions (such as content bottom coordinate and `Textfeld [DOM-023]` width) are computed from these base constants rather than duplicated.

  ```ts
  /** Normative DTP point conversion ([CON-006]): 1 pt = 25.4 / 72 mm */
  const MM_PER_PT = 25.4 / 72;

  interface RectMm {
    readonly xMm: number;
    readonly yMm: number;
    readonly widthMm: number;
    readonly heightMm: number;
  }

  interface HorizontalMarkMm {
    readonly xMm: number;
    readonly yMm: number;
    readonly lengthMm: number;
  }

  /**
   * Reusable template geometry contract (`FORM_B_GEOMETRY` in M1;
   * extends cleanly to `FORM_A_GEOMETRY` per [REQ-006] later).
   */
  interface TemplateGeometry {
    readonly id: 'formB';                       // Later: 'formA' | 'formB'
    readonly page: {
      readonly widthMm: number;                 // ISO 216 A4 portrait ([CON-003])
      readonly heightMm: number;
      readonly toleranceMm: number;             // Rendered/print tolerance ([REQ-005], [REQ-016])
      readonly printableEdgeMarginMm: number;   // Technical non-printable margin on all 4 edges
    };
    readonly margins: {
      readonly innerMarginMm: number;           // Binding edge / Heftrand [DOM-018] (left on odd/front, right on even/back)
      readonly outerMarginMm: number;           // Outer edge (right on odd/front, left on even/back)
      readonly continuationTopMarginMm: number; // Top margin on continuation pages (page 2+, Folgeseiten)
      readonly bottomContentMarginMm: number;   // Minimum bottom margin below textArea ([REQ-005], [REQ-012])
    };
    readonly letterhead: RectMm;                // [DOM-004] Page 1 reserved zone
    readonly addressField: RectMm;              // [DOM-005] Page 1 outer container
    readonly endorsementZone: RectMm;           // [DOM-006] Page 1 upper sub-zone
    readonly recipientAddressZone: RectMm;      // [DOM-008] Page 1 lower sub-zone
    readonly informationBlock: {                // [DOM-009] Page 1, dynamic height up to maxHeightMm
      readonly xMm: number;
      readonly yMm: number;
      readonly widthMm: number;
      readonly maxHeightMm: number;
    };
    readonly foldMarks: {                       // [DOM-019] Page 1
      readonly upper: HorizontalMarkMm;
      readonly lower: HorizontalMarkMm;
    };
    readonly punchMark: HorizontalMarkMm;       // [DOM-020] Page 1
  }

  /** Canonical Form B values ([REQ-005]) */
  const FORM_B_GEOMETRY: TemplateGeometry = {
    id: 'formB',
    page: { widthMm: 210, heightMm: 297, toleranceMm: 0.5, printableEdgeMarginMm: 5 },
    margins: { innerMarginMm: 25, outerMarginMm: 20, continuationTopMarginMm: 20, bottomContentMarginMm: 20 },
    letterhead:           { xMm: 0,  yMm: 0,    widthMm: 210, heightMm: 45   },
    addressField:         { xMm: 20, yMm: 45,   widthMm: 85,  heightMm: 45   },
    endorsementZone:      { xMm: 25, yMm: 45,   widthMm: 80,  heightMm: 17.7 },
    recipientAddressZone: { xMm: 25, yMm: 62.7, widthMm: 80,  heightMm: 27.3 },
    informationBlock:     { xMm: 125, yMm: 50,  widthMm: 75,  maxHeightMm: 85 },
    foldMarks: {
      upper: { xMm: 5, yMm: 105, lengthMm: 5 },
      lower: { xMm: 5, yMm: 210, lengthMm: 5 },
    },
    punchMark: { xMm: 5, yMm: 148.5, lengthMm: 8 },
  };

  /** Normative DIN 5008 zone typography & spacing rules ([REQ-001..003], [REQ-005], [REQ-007..010]) */
  interface TypographyRules {
    readonly allowedBaseFontSizesPt: readonly number[];
    readonly defaultBaseFontSizePt: number;
    readonly minLineHeightFactor: number;
    readonly endorsementZone: {
      readonly fontSizePt: number;
      readonly returnAddressMinFontSizePt: number;
      readonly lineHeightPt: number;
      readonly maxLines: number;
    };
    readonly recipientAddressZone: {
      readonly maxFontSizePt: number;
      readonly lineHeightMm: number;
      readonly maxLines: number;
    };
    readonly informationBlock: {
      readonly labelFontSizePt: number;
      readonly valueFontSizePt: number;
      readonly valueMinFontSizePt: number;
      readonly lineHeightPt: number;
    };
    readonly textAreaBlankLines: {
      readonly beforeSubjectDefault: number;
      readonly beforeSubjectSensitive: number;
      readonly afterSubject: number;
      readonly afterSalutation: number;
      readonly betweenParagraphs: number;
      readonly beforeComplimentaryClose: number;
      readonly minSignatureSpace: number;
      readonly beforePageNumberingOrFooter: number;
    };
  }

  /** Canonical DIN 5008 typography values */
  const TYPOGRAPHY_RULES: TypographyRules = {
    allowedBaseFontSizesPt: [10, 11, 12],
    defaultBaseFontSizePt: 11,
    minLineHeightFactor: 1.3,
    endorsementZone: {
      fontSizePt: 8,
      returnAddressMinFontSizePt: 6,            // Auto-shrink floor ([REQ-007])
      lineHeightPt: 10,                         // 5 * 10 pt ≈ 17.64 mm <= 17.7 mm
      maxLines: 5,
    },
    recipientAddressZone: {
      maxFontSizePt: 11,                        // min(baseFontSizePt, 11) ([REQ-008])
      lineHeightMm: 4.55,                       // 6 * 4.55 mm = 27.3 mm
      maxLines: 6,
    },
    informationBlock: {                         // Gestalteter Informationsblock [DOM-029] ([REQ-009])
      labelFontSizePt: 8,                       // Colon-terminated Leitwörter [DOM-030]
      valueFontSizePt: 10,
      valueMinFontSizePt: 8,                    // Auto-shrink floor before wrap
      lineHeightPt: 12,
    },
    textAreaBlankLines: {                       // 1 blank line = active textArea line height ([REQ-005], [REQ-010])
      beforeSubjectDefault: 2,
      beforeSubjectSensitive: 3,
      afterSubject: 2,
      afterSalutation: 1,
      betweenParagraphs: 1,
      beforeComplimentaryClose: 1,
      minSignatureSpace: 3,
      beforePageNumberingOrFooter: 1,
    },
  };
  ```

- **Invariants / Constraints:**
  1. **Single unit convention (`[CON-006]`):** Every spatial property uses a `*Mm` suffix (`mm`), every typographic size uses `*Pt` (`pt`), and ratios/counts use explicit suffixes (`*Factor`, `*Lines`). No `px` constants appear in geometry or typography contracts.
  2. **Immutability:** `FORM_B_GEOMETRY` and `TYPOGRAPHY_RULES` are read-only constants and MUST NOT be mutated at runtime.
  3. **Universal printable edge margin:** No rendered content, mark, `Briefkopf [DOM-004]` graphic/text, or `Fußzeile [DOM-024]` may cross within `page.printableEdgeMarginMm` (`5 mm`) of any page edge (`x ∈ [5, 205]`, `y ∈ [5, 292]`). Full-width zone boxes such as `letterhead` (`0..210 mm × 0..45 mm`) define the reserved layout band; rendered content inside them still respects the `5 mm` printable edge margin.
  4. **Derived `Textfeld [DOM-023]` horizontal bounds (duplex-ready):**
     - Width: $w_{\text{text}} = \text{page.widthMm} - \text{margins.innerMarginMm} - \text{margins.outerMarginMm}$ (`165 mm`).
     - Left edge: $x_{\text{text}} = \text{margins.innerMarginMm}$ (`25 mm`) on single-sided and odd/front pages (including Page 1); on even/back pages in future two-sided printing, inner and outer edges mirror ($x_{\text{text}} = \text{margins.outerMarginMm} = 20\text{ mm}$, binding edge on the right).
  5. **Derived `Textfeld [DOM-023]` vertical bounds (`[REQ-005]`, `[REQ-010]`, `[REQ-012]`):**
     - **Page 1 top:**
       $$y_{\text{textTop}} = \max(y_{\text{addressBottom}}, y_{\text{infoBottom}}) + \text{subjectTopBlankLines} \times (\text{baseFontSizePt} \times \text{lineHeightFactor} \times \text{MM\_PER\_PT})$$
       where $y_{\text{addressBottom}} = \text{addressField.yMm} + \text{addressField.heightMm}$ (`90 mm` for Form B).
     - **Continuation pages (page 2+) top:** $y_{\text{textTop}} = \text{margins.continuationTopMarginMm}$ (`20 mm`).
     - **Bottom limit:** $y_{\text{textBottom}} \le \text{page.heightMm} - \text{margins.bottomContentMarginMm}$ (`277 mm`), and at least `textAreaBlankLines.beforePageNumberingOrFooter` (`1`) blank line above `Seitennummerierung [DOM-025]` or `Fußzeile [DOM-024]` (and between `Seitennummerierung [DOM-025]` and `Fußzeile [DOM-024]` when both are present).
  6. **Information block height cap (`[REQ-009]`):** `informationBlock` height MUST NOT exceed `informationBlock.maxHeightMm` (`85 mm`, ≈ `20` lines at `12 pt`, capping $y_{\text{infoBottom}} \le 135\text{ mm}$ on Form B).
  7. **Layout fidelity:** Preview and print layouts MUST conform to `FORM_B_GEOMETRY` and `TYPOGRAPHY_RULES` within the normative `±0.5 mm` tolerance (`[REQ-005]`, `[REQ-016]`).
