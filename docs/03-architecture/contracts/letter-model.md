# Letter Data Model Contract

> **DAG Rule:** `DAT-XXX` — Primary: `[DOM-XXX]`, `[REQ-XXX]`, `[ARC-XXX]` | Allowed: `[CON-XXX]`, `[NFR-XXX]`, `[DES-XXX]`  
> **Template:** [`../../TEMPLATES.md`](../../TEMPLATES.md#03-architecture)

## DAT-001: Letter Document Model

- **Traces to:** `[DOM-001]`, `[DOM-003]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-025]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`, `[REQ-001]`, `[REQ-002]`, `[REQ-003]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-013]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[ARC-001]`, `[ARC-002]`, `[CON-001]`, `[CON-004]`, `[DES-002]`
- **Kind:** Data Schema / State Shape
- **Definition:**

  Root runtime state and serialized JSON document object: `letter` (`Letter`). All strings use ISO/IEC 10646 (UTF-8) plain text (`[CON-001]`, `[REQ-013]`).

  ```ts
  /** @typedef {'formB'} DocumentTemplate */ // M1; later: 'formA' | 'formB'
  /** @typedef {'ibm-plex-sans' | 'source-sans-3' | 'libertinus-sans' | 'arimo' | 'noto-sans'} FontFamilyId */
  /** @typedef {10 | 11 | 12} BaseFontSizePt */
  /** @typedef {'·' | ','} ReturnAddressDelimiter */ // U+00B7 MIDDLE DOT (' · ') | COMMA (', ')
  /** @typedef {2 | 3} SubjectTopBlankLines */
  /** @typedef {'inline' | 'aboveSignature'} RepresentationPrefixPosition */
  /** @typedef {'pageOfTotal' | 'ellipsisAndDashes'} PageNumberingFormat */

  /**
   * @typedef {ReturnAddressOff | ReturnAddressAuto | ReturnAddressCustom} ReturnAddress
   */
  interface ReturnAddressOff {
    mode: 'off';
  }
  interface ReturnAddressAuto {
    mode: 'auto';
    delimiter: ReturnAddressDelimiter;          // default: '·' (U+00B7)
  }
  interface ReturnAddressCustom {
    mode: 'custom';
    text: string;                               // Single-line custom return address
  }

  /**
   * @typedef {DomesticRecipientAddress | InternationalRecipientAddress} RecipientAddressZone
   */
  interface DomesticRecipientAddress {
    mode: 'domestic';
    addresseeLines: string[];                   // Ordered top lines: company, dept, 'Herrn'/'Frau', person, c/o
    district: string;                           // Optional Ortsteilname (rendered above streetOrPoBox)
    streetOrPoBox: string;                      // Straße und Hausnummer / Postfach
    postalCode: string;                         // Postleitzahl
    city: string;                               // Bestimmungsort
  }

  interface InternationalRecipientAddress {
    mode: 'international';
    lines: string[];                            // 1..5 lines in destination-country postal format
    country: string;                            // Bestimmungsland (rendered last, uppercased)
  }

  interface InformationBlockEntry {
    label: string;                              // Semantic Leitwort [DOM-030] (8 pt; rendered with trailing ':')
    value: string;                              // Wert (10 pt, scales down to 8 pt / wraps)
  }

  interface InformationBlockGroup {
    entries: InformationBlockEntry[];           // Populated groups separated by 1 blank line
  }

  /**
   * @typedef {StandardInformationBlock | CustomInformationBlock} InformationBlock
   */
  interface StandardInformationBlock {          // Canonical standard labels; rendered in [DOM-029] neue Fluchtlinie layout ([REQ-009])
    mode: 'standard';
    referenceCodes: {                           // [DOM-026]
      yourReference: string;                    // Ihr Zeichen:
      yourMessageDate: string;                  // Ihre Nachricht vom: ('' | 'YYYY-MM-DD')
      ourReference: string;                     // Unser Zeichen:
      ourMessageDate: string;                   // Unsere Nachricht vom: ('' | 'YYYY-MM-DD')
    };
    contactDetails: {                           // [DOM-027]
      name: string;                             // Name:
      phone: string;                            // Telefon:
      fax: string;                              // Telefax:
      email: string;                            // E-Mail:
    };
    date: string;                               // Datum: ('' | 'YYYY-MM-DD'); default: local today
  }

  interface CustomInformationBlock {            // Arbitrary custom label-value groups ([DOM-029]); deferred beyond M1
    mode: 'custom';
    groups: InformationBlockGroup[];            // Arbitrary label-value groups separated by 1 blank line
  }

  interface Signer {
    prefix: string;                             // Optional: '', 'i. A.', 'i. V.', 'ppa.'
    name: string;                               // Printed signer name
    role: string;                               // Optional function/title line below name
  }

  interface Letter {
    schemaVersion: 1;                           // Monotonic integer for JSON serialization & migration

    documentTemplate: DocumentTemplate;         // [DOM-001] default: 'formB' ([REQ-004])

    typography: {
      fontFamily: FontFamilyId;                 // [REQ-014] default: 'ibm-plex-sans'
      baseFontSizePt: BaseFontSizePt;           // [REQ-001], [REQ-002] default: 11
      lineHeightFactor: number;                 // [REQ-003] default: 1.3 (min: 1.3)
    };

    pageMarks: {
      foldMarks: boolean;                       // [DOM-019] default: true ([REQ-015])
      punchMark: boolean;                       // [DOM-020] default: true ([REQ-015])
    };

    pageNumbering: {                            // [DOM-025] Visibility derived strictly from pageCount > 1
      format: PageNumberingFormat;              // default: 'pageOfTotal' ("Seite 1 von 3")
    };

    sender: {                                   // Absenderangaben (feeds auto returnAddress & future letterhead)
      name: string;                             // Name / Bezeichnung
      additionalLines: string[];                // Optional extra lines (e.g., Abteilung, c/o)
      streetOrPoBox: string;                    // Straße und Hausnummer / Postfach
      postalCode: string;                       // Postleitzahl
      city: string;                             // Ort
    };

    addressField: {                             // [DOM-005]
      endorsementZone: {                        // [DOM-006]
        returnAddress: ReturnAddress;           // [DOM-007] default: { mode: 'auto', delimiter: '·' }
        endorsements: string[];                 // 0..5 lines (max 4 when returnAddress renders a line)
      };
      recipientAddressZone: RecipientAddressZone; // [DOM-008] default: domestic, all fields empty
    };

    informationBlock: InformationBlock;         // [DOM-009] default: mode 'standard', date = todayIsoDate

    textArea: {                                 // [DOM-023]
      subject: string;                          // [DOM-010] Plain text, no "Betreff:" prefix
      subjectBold: boolean;                     // default: true ([REQ-010])
      subjectTopBlankLines: SubjectTopBlankLines; // [REQ-005], [REQ-010] default: 2 (3 = sensitive)
      salutation: string;                       // [DOM-011]
      letterBody: string;                       // [DOM-012] Plain UTF-8 text, '\n' line breaks
      complimentaryClose: string;               // [DOM-013] default: 'Mit freundlichen Grüßen'
      signatureBlock: {                         // [DOM-014]
        companyName: string;                    // Optional Unternehmensbezeichnung
        handwrittenSignature: boolean;          // default: true
        signatureSpaceLines: number;            // default: 3 (min: 3 when handwrittenSignature === true)
        prefixPosition: RepresentationPrefixPosition; // default: 'inline' (block-level alignment)
        signers: Signer[];                      // default: [{ prefix: '', name: '', role: '' }]
      };
      enclosureNote: {                          // [DOM-015] Anlagenvermerk
        boldHeading: boolean;                   // default: true
        items: string[];                        // default: [] (empty = omitted)
      };
      distributionNote: {                       // [DOM-016] Verteilvermerk
        boldHeading: boolean;                   // default: true
        items: string[];                        // default: [] (empty = omitted)
      };
    };
  }
  ```

  ### Default Values (`createDefaultLetter(todayIsoDate)`)

  | Path | Default Value | M1 Scope |
  | --- | --- | --- |
  | `schemaVersion` | `1` | Fixed (serialization/migration) |
  | `documentTemplate` | `'formB'` | Fixed (`[REQ-004]`) |
  | `typography.fontFamily` | `'ibm-plex-sans'` | Fixed (`[REQ-014]`) |
  | `typography.baseFontSizePt` | `11` | Fixed (`[REQ-001]`) |
  | `typography.lineHeightFactor` | `1.3` | Fixed (`[REQ-003]`) |
  | `pageMarks.{foldMarks, punchMark}` | `true`, `true` | Fixed on (`[REQ-015]`); UI toggles later |
  | `pageNumbering.format` | `'pageOfTotal'` | Inactive on 1-page M1 (`[DOM-025]`) |
  | `sender` | `{ name: '', additionalLines: [], streetOrPoBox: '', postalCode: '', city: '' }` | `name`, `streetOrPoBox`, `postalCode`, `city` editable (`[DES-002]`); `additionalLines` deferred |
  | `addressField.endorsementZone.returnAddress` | `{ mode: 'auto', delimiter: '·' }` | Editable (`[REQ-007]`, `[DES-002]`) |
  | `addressField.endorsementZone.endorsements` | `[]` | Editable (`[REQ-007]`) |
  | `addressField.recipientAddressZone` | `{ mode: 'domestic', addresseeLines: [], district: '', streetOrPoBox: '', postalCode: '', city: '' }` | Domestic core (`addresseeLines`, `streetOrPoBox`, `postalCode`, `city`) editable (`[REQ-008]`); `district` and `'international'` deferred |
  | `informationBlock` | `{ mode: 'standard', referenceCodes: { all '' }, contactDetails: { all '' }, date: todayIsoDate }` | `'standard'` editable (`[REQ-009]`, `[REQ-013]`); `'custom'` later |
  | `textArea.subject` | `''` | Editable (`[REQ-010]`, `[REQ-013]`) |
  | `textArea.subjectBold` | `true` | Fixed `true` (`[REQ-010]`); toggle later |
  | `textArea.subjectTopBlankLines` | `2` | Editable (`2 \| 3` per `[REQ-005]`, `[REQ-010]`) |
  | `textArea.salutation` | `''` | Editable (`[REQ-013]`) |
  | `textArea.letterBody` | `''` | Editable (`[REQ-013]`) |
  | `textArea.complimentaryClose` | `'Mit freundlichen Grüßen'` | Editable (`[REQ-013]`) |
  | `textArea.signatureBlock.companyName` | `''` | Deferred (`[DES-002]`) |
  | `textArea.signatureBlock.handwrittenSignature` | `true` | Fixed `true` (`[REQ-010]`); toggle later |
  | `textArea.signatureBlock.signatureSpaceLines` | `3` | Fixed `3` (`[REQ-010]`) |
  | `textArea.signatureBlock.prefixPosition` | `'inline'` | Fixed `'inline'`; selector later |
  | `textArea.signatureBlock.signers` | `[{ prefix: '', name: '', role: '' }]` | Single signer `name` editable (`[REQ-013]`); multi-signer/prefix/role later |
  | `textArea.enclosureNote` | `{ boldHeading: true, items: [] }` | Deferred (`[DES-002]`) |
  | `textArea.distributionNote` | `{ boldHeading: true, items: [] }` | Deferred (`[DES-002]`) |

- **Invariants / Constraints:**
  1. **Versioning & migration:** `schemaVersion` is a positive integer starting at `1`. Deserialization rejects unknown future versions and migrates older versions sequentially (`v1 → v2 → …`). Future rich-text formatting in `letterBody` (bold spans, lists, `Teilbetreff [DOM-021]`) will migrate `letterBody` from plain `string` to a typed block/run AST on a `schemaVersion` bump rather than embedding raw HTML markup in `v1` strings.
  2. **Pure factory:** `createDefaultLetter(todayIsoDate)` has zero DOM or system-clock dependency; the caller supplies `''` or a valid local ISO calendar date (`YYYY-MM-DD`, e.g., via pure `formatLocalIsoDate(date)` for 4-digit years `0000`–`9999`), and invalid non-empty dates are rejected with a `RangeError` so defaults remain deterministic and valid.
  3. **Plain-text normalization (`[CON-001]`, `[REQ-013]`):** Line endings normalize to `\n` (`\r\n`, `\r`, `\u2028`, `\u2029` → `\n`). Single-line fields collapse line breaks (including whitespace-only intermediate lines) to single spaces while preserving interior Unicode characters (such as NBSP). In `letterBody`, consecutive blank lines (`\n{3,}`) collapse to a single blank line (`\n\n`) on render, and leading/trailing blank lines are ignored.
  4. **Optional elements (empty-collapse vs. explicit flags):** Empty strings (`''`) and empty arrays (`[]`) represent omitted optional elements (`endorsements`, `subject`, `salutation`, `complimentaryClose`, `companyName`, `signers`, `enclosureNote.items`, `distributionNote.items`, empty `informationBlock` entries/groups) without redundant `enabled` booleans. Explicit mode/boolean flags are reserved for auto-derived or non-text elements (`returnAddress`, `pageMarks`, `handwrittenSignature`).
  5. **Auto `Rücksendeangabe [DOM-007]` composition (`[REQ-007]`):** When `returnAddress.mode === 'auto'`, the rendered line joins the non-empty parts of `[sender.name, sender.streetOrPoBox, [sender.postalCode, sender.city].filter(Boolean).join(' ')]` using `' · '` (when `delimiter === '·'`) or `', '` (when `delimiter === ','`). If all parts are empty, no return address line is rendered.
  6. **Endorsement zone capacity (`[REQ-007]`):** Total rendered visual lines (wrapping within `80 mm`) MUST NOT exceed `5` (`<= 4` visual lines for endorsements when `renderedReturnAddressLine !== ''`).
  7. **Recipient address zone order & capacity (`[REQ-008]`):**
     - `mode === 'domestic'`: renders non-empty lines strictly in order `[...addresseeLines, district, streetOrPoBox, [postalCode, city].filter(Boolean).join(' ')]`.
     - `mode === 'international'`: renders non-empty lines strictly in order `[...lines, country.toUpperCase()]`.
     - In both modes, blank lines are disallowed and total rendered visual lines (wrapping within `80 mm`) MUST NOT exceed `6`.
  8. **Information block (`[REQ-009]`):**
     - `mode === 'standard'` projects to at most `3` groups in canonical DIN 5008 order (`referenceCodes`, `contactDetails`, `date`), omitting empty entries and empty groups; it uses the canonical standard `Leitwort [DOM-030]` labels rendered in the `Gestalteter Informationsblock [DOM-029]` (*neue Fluchtlinie*) layout.
     - `mode === 'custom'` renders non-empty `groups` (ignoring entries with both empty `label` and empty `value`), separated by `1` blank line between populated groups.
     - Every non-empty rendered `Leitwort [DOM-030]` is terminated with a single trailing colon `:` (avoiding duplicate colons if a custom label already ends with `:`).
     - In `mode === 'standard'`, `date`, `yourMessageDate`, and `ourMessageDate` MUST be either `''` or a valid ISO 8601 calendar date (`YYYY-MM-DD`); projection defensively omits invalid non-ISO date strings rather than rendering them verbatim.
     - Print filename date (`[REQ-016]`) reads `informationBlock.date` in `'standard'` mode, or the first `'Datum'` (with or without trailing `':'`) entry matching `YYYY-MM-DD` in `'custom'` mode (falling back to empty date).
  9. **Page numbering (`[DOM-025]`):** Rendered if and only if total page count `> 1` (never rendered on single-page letters). Format `'pageOfTotal'` renders `"Seite <n> von <total>"`; `'ellipsisAndDashes'` renders `"..."` on page 1 and `"- <n> -"` on pages `2..total`.
  10. **Signature block (`[DOM-014]`, `[REQ-010]`):** When `handwrittenSignature === true`, `signatureSpaceLines >= 3` (integer), and whenever `complimentaryClose` is non-empty those `signatureSpaceLines` blank lines are reserved below `complimentaryClose` even if all signer names are empty. `prefixPosition` applies uniformly at the `signatureBlock` level across all signers; in a multi-signer horizontal grid, each signer occupies their own column cell so `'aboveSignature'` places each signer's `prefix` in their own column directly above their signature space, while `'inline'` prefixes their printed `name` below the signature space.
  11. **Omitted zones in `v1`:** `letterhead [DOM-004]`, `footer [DOM-024]` / `businessDetails [DOM-017]`, and `promotionalElements [DOM-022]` are omitted in M1 and will extend `Letter` additively in future milestones.
