# Letter Data Model Contract

## DAT-001: Letter Document Model

- **Traces to:** `[DOM-001]`, `[DOM-003]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-025]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`, `[REQ-001]`, `[REQ-002]`, `[REQ-003]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-013]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[ARC-001]`, `[ARC-002]`, `[CON-001]`, `[CON-004]`, `[DES-002]`
- **Kind:** Data Schema / State Shape

Root runtime state & JSON document (`Letter`, all UTF-8 plain text). In `createDefaultLetter(todayIsoDate)`, all strings default to `''` and arrays to `[]` unless noted; fields are **M1 editable** unless marked `fixed` or `deferred`.

```ts
type DocumentTemplate = "formB"; // later: 'formA' | 'formB'
type FontFamilyId =
  | "ibm-plex-sans"
  | "source-sans-3"
  | "libertinus-sans"
  | "arimo"
  | "noto-sans";
type BaseFontSizePt = 10 | 11 | 12;
type ReturnAddressDelimiter = "·" | ","; // U+00B7 (' · ') | ',' (', ')
type SubjectTopBlankLines = 2 | 3;
type RepresentationPrefixPosition = "inline" | "aboveSignature";
type PageNumberingFormat = "pageOfTotal" | "ellipsisAndDashes";

type ReturnAddress =
  | { mode: "off" }
  | { mode: "auto"; delimiter: ReturnAddressDelimiter } // default: '·'
  | { mode: "custom"; text: string }; // single-line

type RecipientAddressZone =
  | {
      mode: "domestic";
      addresseeLines: string[]; // company, dept, 'Herrn'/'Frau', person, c/o
      district: string; // deferred (Ortsteilname above streetOrPoBox)
      streetOrPoBox: string;
      postalCode: string;
      city: string;
    }
  | { mode: "international"; lines: string[]; country: string }; // deferred; 1..5 lines + uppercased country

interface InformationBlockEntry {
  label: string;
  value: string;
}
interface InformationBlockGroup {
  entries: InformationBlockEntry[];
}

type InformationBlock =
  | {
      mode: "standard"; // rendered in [DOM-029] neue Fluchtlinie ([REQ-009])
      referenceCodes: {
        yourReference: string;
        yourMessageDate: string;
        ourReference: string;
        ourMessageDate: string;
      };
      contactDetails: {
        name: string;
        phone: string;
        fax: string;
        email: string;
      };
      date: string; // default: todayIsoDate ('' | 'YYYY-MM-DD')
    }
  | { mode: "custom"; groups: InformationBlockGroup[] }; // deferred

interface Signer {
  prefix: string; // deferred: '' | 'i. A.' | 'i. V.' | 'ppa.'
  name: string; // M1 editable (signers[0].name)
  role: string; // deferred: function/title below name
}

interface Letter {
  schemaVersion: 1; // fixed
  documentTemplate: DocumentTemplate; // 'formB' (fixed)
  typography: {
    fontFamily: FontFamilyId; // 'ibm-plex-sans' (fixed)
    baseFontSizePt: BaseFontSizePt; // 11 (fixed)
    lineHeightFactor: number; // 1.3, min 1.3 (fixed)
  };
  pageMarks: { foldMarks: boolean; punchMark: boolean }; // true, true (fixed; toggles later)
  pageNumbering: { format: PageNumberingFormat }; // 'pageOfTotal' (inactive on 1-page M1; shown iff pageCount > 1)
  sender: {
    name: string;
    additionalLines: string[]; // deferred (e.g., Abteilung, c/o)
    streetOrPoBox: string;
    postalCode: string;
    city: string;
  };
  addressField: {
    endorsementZone: {
      returnAddress: ReturnAddress; // { mode: 'auto', delimiter: '·' }
      endorsements: string[];
    };
    recipientAddressZone: RecipientAddressZone; // default: domestic
  };
  informationBlock: InformationBlock; // default: standard
  textArea: {
    subject: string; // no "Betreff:" prefix
    subjectBold: boolean; // true (fixed; toggle later)
    subjectTopBlankLines: SubjectTopBlankLines; // 2 (editable: 2 | 3)
    salutation: string;
    letterBody: string; // plain UTF-8, '\n' breaks
    complimentaryClose: string; // default: 'Mit freundlichen Grüßen'
    signatureBlock: {
      companyName: string; // deferred
      handwrittenSignature: boolean; // true (fixed; toggle later)
      signatureSpaceLines: number; // 3, min 3 when handwritten (fixed)
      prefixPosition: RepresentationPrefixPosition; // 'inline' (fixed; selector later)
      signers: Signer[]; // default: [{ prefix: '', name: '', role: '' }]
    };
    enclosureNote: { boldHeading: boolean; items: string[] }; // { true, [] } (deferred)
    distributionNote: { boldHeading: boolean; items: string[] }; // { true, [] } (deferred)
  };
}
```

### Invariants & Projection Rules

1. **Versioning:** Positive integer starting at `1`; reject unknown future versions; migrate sequentially (`v1 → v2 → …`). Future rich text (bold spans, lists, `Teilbetreff`) migrates `letterBody` to a typed block/run AST on version bump (no raw HTML in `v1`).
2. **Pure factory:** `createDefaultLetter(todayIsoDate)` has zero DOM/clock dependencies; accepts `''` or valid ISO date `YYYY-MM-DD` (years `0000`–`9999`, e.g., `formatLocalIsoDate(date)`) and throws `RangeError` on invalid non-empty dates.
3. **Normalization (`[REQ-013]`):** `\r\n`, `\r`, `\u2028`, `\u2029` → `\n`. Single-line fields collapse line breaks (incl. whitespace-only intermediate lines) to single spaces while preserving interior Unicode (e.g., NBSP). `letterBody` collapses `\n{3,}` → `\n\n` on render and ignores leading/trailing blank lines.
4. **Empty-collapse vs. flags:** `''` and `[]` omit optional elements without `enabled` booleans; explicit flags exist only for auto-derived or non-text elements (`returnAddress`, `pageMarks`, `handwrittenSignature`).
5. **Auto `Rücksendeangabe` (`[REQ-007]`):** Joins non-empty parts of `[sender.name, sender.streetOrPoBox, [sender.postalCode, sender.city].filter(Boolean).join(' ')]` with `' · '` or `', '` (omitted if all empty).
6. **Recipient address order (`[REQ-008]`):** `'domestic'` projects non-empty `[...addresseeLines, district, streetOrPoBox, [postalCode, city].filter(Boolean).join(' ')]`; `'international'` projects `[...lines, country.toUpperCase()]`; no blank lines; visual-line caps follow `[REQ-007]`, `[REQ-008]`.
7. **Information block (`[REQ-009]`):** `'standard'` projects `≤ 3` canonical groups omitting empties; `'custom'` renders non-empty `groups` (skipping entries with both `label` and `value` empty) separated by `1` blank line. Non-empty `Leitwort` labels end with a single `:` (no `::`). Invalid non-ISO dates are defensively omitted on projection. Print filename date (`[REQ-016]`) reads `informationBlock.date` (`'standard'`) or the first `'Datum'` (with/without `:`) entry matching `YYYY-MM-DD` (`'custom'`, else `''`).
8. **Page numbering:** Shown iff `pageCount > 1`; `'pageOfTotal'` → `"Seite <n> von <total>"`, `'ellipsisAndDashes'` → `"..."` (page 1) and `"- <n> -"` (pages `2..total`).
9. **Signature block (`[REQ-010]`):** When `handwrittenSignature` is `true`, integer `signatureSpaceLines >= 3` reserves blank lines below non-empty `complimentaryClose` even if all signer names are empty. `prefixPosition` applies uniformly across signers (multi-signer grid: `'aboveSignature'` places each `prefix` in its column above signature space; `'inline'` prefixes `name` below).
10. **Omitted `v1` zones:** `letterhead`, `footer`/`businessDetails`, and `promotionalElements` extend `Letter` additively later.
