# Letter Data Model Contract

## DAT-001: Letter Document Model

- **Traces to:** `[DOM-001]`, `[DOM-002]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-017]`, `[DOM-019]`, `[DOM-020]`, `[DOM-022]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`, `[DOM-031]`, `[DOM-032]`, `[DOM-033]`, `[DOM-034]`, `[DOM-035]`, `[REQ-001]`, `[REQ-002]`, `[REQ-003]`, `[REQ-004]`, `[REQ-005]`, `[REQ-006]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-013]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[REQ-025]`, `[REQ-026]`, `[REQ-027]`, `[REQ-028]`, `[REQ-029]`, `[REQ-030]`, `[REQ-031]`, `[REQ-032]`, `[REQ-033]`, `[REQ-034]`, `[REQ-035]`, `[REQ-036]`, `[REQ-037]`, `[REQ-038]`, `[REQ-041]`, `[ARC-001]`, `[ARC-002]`, `[CON-001]`, `[CON-004]`, `[DES-002]`, `[DES-003]`
- **Kind:** Data Schema / State Shape

Root runtime state & portable `.json` document (`Letter`, all UTF-8 plain text; UI/workspace chrome preferences live separately in workspace-state contract). M1 implements `schemaVersion: 1`; M2 targets `schemaVersion: 2` with lossless `v1 → v2` migration. In `createDefaultLetter(todayIsoDate)`, all strings default to `''` and arrays to `[]` unless noted.

```ts
type DocumentTemplate = "formA" | "formB"; // M1: 'formB' fixed; M2: selectable
type LetterType = "private" | "business"; // M2 default: 'private'
type FontFamilyId =
  | "ibm-plex-sans"
  | "source-sans-3"
  | "libertinus-sans"
  | "arimo"
  | "noto-sans";
type BaseFontSizePt = 10 | 11 | 12;
type TextAlign = "left" | "justify"; // M2 default: 'left' (Flattersatz)
type DateFormatId = "iso" | "dmy" | "alphanumeric" | "alphanumericShort"; // M2 default: 'iso'
type ReturnAddressDelimiter = "·" | ","; // U+00B7 (' · ') | ',' (', ')
type SubjectTopBlankLines = 2 | 3;
type RepresentationPrefixPosition = "inline" | "aboveSignature";
type PageNumberingFormat = "pageOfTotal" | "ellipsisAndDashes";
type LetterheadTemplateId = "off" | "minimalRight" | "standardLeft" | "centered";
type InputMode = "form" | "freeText";
type RecipientKind = "private" | "organization";
type DinInfoIconId = "phone" | "mobile" | "fax" | "email" | "web";
type PostscriptPrefix = "PS" | "PS:";

type ReturnAddress =
  | { mode: "off" }
  | { mode: "auto"; delimiter: ReturnAddressDelimiter; autoShorten: boolean } // default: '·', true
  | { mode: "custom"; text: string }; // single-line

interface DomesticAddressForm {
  recipientKind: RecipientKind; // default: 'private'
  organization: string;
  department: string;
  salutation: string; // e.g., '' | 'Herrn' | 'Frau'
  academicTitle: string; // e.g., 'Dr.' | 'Prof. Dr.'
  jobTitle: string; // Berufs-/Amtsbezeichnung
  personName: string;
  addresseeLines: string[]; // M1 compatibility & extra addressee lines (e.g., c/o)
  district: string; // Ortsteilname (rendered directly above streetOrPoBox)
  streetOrPoBox: string;
  unitLocator: string; // Wohnungsnummer/Gebäude (appended via ' // ')
  postalCode: string;
  city: string;
}

interface InternationalAddressForm {
  addresseeLines: string[]; // recipient/company/person lines
  streetLines: string[]; // street / PO Box / locality details
  postalCodeAndCity: string; // rendered uppercase, no country prefix (e.g., '1010 WIEN')
  country: string; // rendered German uppercase as final line (e.g., 'ÖSTERREICH')
}

interface RecipientAddressZone {
  mode: "domestic" | "international"; // default: 'domestic'
  inputMode: InputMode; // default: 'form' (dual storage preserves edits across toggles)
  domestic: DomesticAddressForm;
  international: InternationalAddressForm;
  freeTextLines: string[]; // active when inputMode === 'freeText' (≤ 6 visual lines)
}

interface InformationBlockEntry {
  label: string;
  value: string;
  icon?: DinInfoIconId; // optional DIN icon in custom mode
  kind?: "text" | "date"; // 'date' formats ISO value with Letter.dateFormat
}

interface InformationBlockGroup {
  entries: InformationBlockEntry[];
}

interface InformationBlockPlace {
  show: boolean; // default: false (omitted per DIN 5008 when sender address states city)
  name: string; // falls back to sender.city when show === true and name === ''
}

type InformationBlock =
  | {
      mode: "standard"; // rendered in [DOM-029] neue Fluchtlinie ([REQ-009])
      place: InformationBlockPlace;
      showDinIcons: boolean; // default: false ([REQ-034])
      referenceCodes: {
        yourReference: string;
        yourMessageDate: string; // '' | 'YYYY-MM-DD'
        ourReference: string;
        ourMessageDate: string; // '' | 'YYYY-MM-DD'
      };
      contactDetails: {
        name: string;
        phone: string;
        mobile: string; // M2 optional
        fax: string;
        email: string;
        website: string; // M2 optional
      };
      date: string; // default: todayIsoDate ('' | 'YYYY-MM-DD')
    }
  | {
      mode: "custom"; // M2 editable ([REQ-034])
      place: InformationBlockPlace;
      showDinIcons: boolean;
      groups: InformationBlockGroup[];
    };

interface Letterhead {
  template: LetterheadTemplateId; // default: 'off'
  title: string; // e.g., sender/company display heading (falls back to sender.name)
  subtitle: string; // optional tagline / department
  contactLine: string; // optional compact sender/contact line inside Briefkopf
}

interface BusinessFooterColumn {
  lines: string[];
}

interface BusinessFooter {
  columns: BusinessFooterColumn[]; // 0..4 columns; hidden by default in 'private' letterType
}

interface Signer {
  prefix: string; // '' | 'i. A.' | 'i. V.' | 'ppa.' (DIN narrow/non-breaking space)
  name: string;
  role: string; // function/title below name
}

interface Letter {
  schemaVersion: 2; // M1: 1; M2: 2 (v1 migrated losslessly on load/import)
  documentTemplate: DocumentTemplate; // default: 'formB'
  letterType: LetterType; // default: 'private'
  dateFormat: DateFormatId; // default: 'iso'
  typography: {
    fontFamily: FontFamilyId; // default: 'ibm-plex-sans'
    baseFontSizePt: BaseFontSizePt; // default: 11
    lineHeightFactor: number; // default: 1.3, min 1.3
    textAlign: TextAlign; // default: 'left'
    paragraphSpacingLines: number; // default: 1, min 0.5
  };
  pageMarks: {
    foldMarks: boolean; // default: true
    punchMark: boolean; // default: true
    punchMarkOnContinuationPages: boolean; // default: false
  };
  pageNumbering: {
    format: PageNumberingFormat; // default: 'pageOfTotal' (shown iff pageCount > 1)
    showOnPageOne: boolean; // default: true for 'pageOfTotal'; ignored for 'ellipsisAndDashes'
  };
  letterhead: Letterhead;
  footer: BusinessFooter;
  sender: {
    name: string;
    additionalLines: string[]; // e.g., Abteilung, c/o
    streetOrPoBox: string;
    postalCode: string;
    city: string;
  };
  addressField: {
    endorsementZone: {
      returnAddress: ReturnAddress; // default: { mode: 'auto', delimiter: '·', autoShorten: true }
      endorsements: string[];
    };
    recipientAddressZone: RecipientAddressZone;
  };
  informationBlock: InformationBlock;
  textArea: {
    inputMode: InputMode; // default: 'form' (dual storage preserves edits across toggles)
    freeText: string; // active when inputMode === 'freeText'
    subject: string; // no "Betreff:" prefix
    subjectBold: boolean; // default: true
    subjectTopBlankLines: SubjectTopBlankLines; // default: 2 (2 | 3)
    salutation: string;
    letterBody: string; // plain UTF-8 in M1/M2; migrated to block/run AST in M3 (v3)
    complimentaryClose: string; // default: 'Mit freundlichen Grüßen'
    signatureBlock: {
      companyName: string;
      handwrittenSignature: boolean; // default: true
      signatureSpaceLines: number; // default: 3, range 3..5 when handwritten
      prefixPosition: RepresentationPrefixPosition; // default: 'inline'
      signers: Signer[]; // default: [{ prefix: '', name: '', role: '' }]
    };
    enclosureNote: {
      showHeadingOnly: boolean; // true renders bare 'Anlage'/'Anlagen' even when items is []
      boldHeading: boolean; // default: true
      items: string[];
    };
    distributionNote: {
      boldHeading: boolean; // default: true
      items: string[];
    };
    postscript: {
      prefix: PostscriptPrefix; // default: 'PS:'
      text: string;
    };
  };
}
```

### Invariants & Projection Rules

1. **Versioning & Migration (`[REQ-041]`):** Positive integer (`1` in M1, `2` in M2); reject unknown future versions (`schemaVersion > 2`) with a German error. `migrateLetter(raw)` upgrades `v1 → v2` deterministically and losslessly:
   - Maps M1 `recipientAddressZone` (`domestic` / `international`) into `v2` `{ mode, inputMode: 'form', domestic, international, freeTextLines: [] }`.
   - Sets M2 defaults: `letterType: 'private'`, `dateFormat: 'iso'`, `typography.textAlign: 'left'`, `typography.paragraphSpacingLines: 1`, `pageMarks.punchMarkOnContinuationPages: false`, `pageNumbering.showOnPageOne: true`, `letterhead: { template: 'off', title: '', subtitle: '', contactLine: '' }`, `footer: { columns: [] }`, `returnAddress.autoShorten: true` (when `auto`), `informationBlock.place: { show: false, name: '' }`, `informationBlock.showDinIcons: false`, `textArea.inputMode: 'form'`, `textArea.freeText: ''`, `textArea.enclosureNote.showHeadingOnly: false`, `textArea.postscript: { prefix: 'PS:', text: '' }`.
   - Future M3 rich text (`[REQ-043]`..`[REQ-047]`) bumps to `schemaVersion: 3` with a typed block/run AST for `letterBody` (no raw HTML in `v1`/`v2`).
2. **Pure factory:** `createDefaultLetter(todayIsoDate)` has zero DOM/clock dependencies; accepts `''` or valid ISO date `YYYY-MM-DD` (years `0000`–`9999`, e.g., `formatLocalIsoDate(date)`) and throws `RangeError` on invalid non-empty dates.
3. **Normalization (`[REQ-013]`):** `\r\n`, `\r`, `\u2028`, `\u2029` → `\n`. Single-line fields collapse line breaks (incl. whitespace-only intermediate lines) to single spaces while preserving interior Unicode (e.g., NBSP, narrow NBSP). `letterBody` collapses `\n{3,}` → `\n\n` on render and ignores leading/trailing blank lines.
4. **Empty-collapse vs. flags:** `''` and `[]` omit optional elements without redundant booleans; explicit flags exist only for auto-derived, non-text, or layout-mode elements (`returnAddress`, `pageMarks`, `handwrittenSignature`, `letterhead.template`, `place.show`, `showDinIcons`, `enclosureNote.showHeadingOnly`, `inputMode`).
5. **Auto `Rücksendeangabe` (`[REQ-007]`, `[REQ-032]`):** Joins non-empty parts of `[sender.name, sender.streetOrPoBox, [sender.postalCode, sender.city].filter(Boolean).join(' ')]` with `' · '` or `', '` (omitted if all empty). When `autoShorten === true` and rendered width exceeds `80 mm` at `8 pt`, applies ordered safe postal abbreviations to the projected string only (never mutating `sender.*`) before shrinking `8 pt → 6 pt`.
6. **Recipient address projection (`[REQ-008]`, `[REQ-031]`, `[REQ-033]`):**
   - `inputMode === 'freeText'` renders `freeTextLines` directly (still enforcing `≤ 6` visual lines / `80 mm`).
   - `inputMode === 'form'` + `mode === 'domestic'` projects non-empty lines in DIN 5008 order: `[organization, department, salutationLine, personLine, ...addresseeLines, district, streetWithUnitLocator, [postalCode, city].filter(Boolean).join(' ')]`, where `streetWithUnitLocator` appends `' // ' + unitLocator` when both `streetOrPoBox` and `unitLocator` are populated.
   - `inputMode === 'form'` + `mode === 'international'` projects non-empty `[...addresseeLines, ...streetLines, postalCodeAndCity.toUpperCase(), country.toUpperCase()]` with zero blank lines.
   - Switching `form → freeText` snapshots the currently projected lines into `freeTextLines`; switching `freeText → form` keeps `domestic`/`international` intact and warns if `freeTextLines` diverged from the form projection.
7. **Information block & dates (`[REQ-009]`, `[REQ-034]`, `[REQ-035]`):** Canonical date fields always store ISO `YYYY-MM-DD` (or `''`) in state and format on projection according to `dateFormat` (`iso`, `dmy` with leading zeros, `alphanumeric`, `alphanumericShort`). When `place.show === true`, formats `<Ort>, <Datum>` without `"den"`/`"am"`. `'standard'` projects `≤ 3` canonical groups omitting empties; `'custom'` renders non-empty `groups` separated by `1` blank line. Non-empty `Leitwort` labels end with a single `:` (no `::`). Print/export filename date (`[REQ-016]`, `[REQ-041]`) always uses canonical `YYYY-MM-DD`.
8. **Page numbering (`[REQ-028]`):** Shown iff `pageCount > 1`; `'pageOfTotal'` → `"Seite <n> von <total>"` (pages `1..total` or `2..total` per `showOnPageOne`); `'ellipsisAndDashes'` → `"..."` (bottom of pages `1..total-1`) and `"- <n> -"` (centered top of pages `2..total`).
9. **Text area & signature block (`[REQ-010]`, `[REQ-036]`, `[REQ-037]`, `[REQ-038]`):**
   - `inputMode === 'freeText'` renders `freeText` directly within `165 mm` `Textfeld`; switching `form → freeText` serializes populated sections with DIN blank-line spacing into `freeText`.
   - When `handwrittenSignature === true`, integer `signatureSpaceLines` (`3..5`) reserves blank lines below non-empty `complimentaryClose` even if signer names are empty. `prefixPosition` applies uniformly across `signers` (`1..N`, 2-column grid for `2` signers).
   - `enclosureNote` renders when `items.length > 0 || showHeadingOnly === true` (`Anlage` for `≤ 1` item, `Anlagen` for `> 1`, no colon); `distributionNote` renders when `items.length > 0` (`Verteiler`, no colon); `postscript` renders when `text.trim() !== ''`.
10. **Lossless `letterType` switching (`[REQ-026]`):** Switching `'business' → 'private'` hides `footer` and commercial letterhead defaults on render/UI without clearing `footer.columns` in state, so switching back is lossless.
