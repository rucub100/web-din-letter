# Templates, Autocomplete & DIN Preset Catalog Contract

## DAT-005: Offline Templates, Autocomplete & Shortening Rules

- **Traces to:** `[DOM-001]`, `[DOM-007]`, `[DOM-008]`, `[DOM-009]`, `[DOM-011]`, `[DOM-014]`, `[DOM-027]`, `[REQ-023]`, `[REQ-032]`, `[REQ-034]`, `[REQ-038]`, `[REQ-039]`, `[REQ-040]`, `[REQ-042]`, `[ARC-001]`, `[ARC-002]`, `[CON-001]`, `[CON-002]`, `[CON-004]`, `[CON-007]`, `[NFR-002]`, `[NFR-006]`
- **Kind:** Asset Registry / Constants Contract

Static, deeply frozen offline catalogs under `src/letter/` (pure ES modules, zero DOM/browser imports, zero network requests) powering M2 public letter templates, domain autocomplete suggestions, smart return-address shortening, DIN communication icon IDs, and keyboard shortcut metadata.

```ts
type LetterTemplateCategory =
  | "kuendigung"
  | "geschaeftlich"
  | "bewerbung"
  | "behoerden"
  | "privat";

interface LetterTemplateEntry {
  id: string; // stable kebab-case slug, e.g. 'kuendigung-mietvertrag'
  category: LetterTemplateCategory;
  title: string; // German display title
  description: string; // concise German summary
  tags: readonly string[]; // German search keywords
  placeholders: readonly string[]; // e.g., ['[Vertragsnummer]', '[Kündigungsdatum]']
  letter: unknown; // valid Letter v2 snapshot (dates filled with todayIsoDate on load)
}

interface SalutationPreset {
  id: string;
  label: string; // German menu label
  value: string; // inserted text, e.g. 'Sehr geehrte Damen und Herren,'
}

interface AutocompleteCatalog {
  salutations: readonly SalutationPreset[];
  academicTitles: readonly string[]; // e.g., 'Dr.', 'Prof.', 'Prof. Dr.', 'Dipl.-Ing.', 'M. Sc.'
  jobTitles: readonly string[]; // e.g., 'Geschäftsführer', 'Rechtsanwältin', 'Steuerberater'
  legalForms: readonly string[]; // Handelsregister forms: 'GmbH', 'UG (haftungsbeschränkt)', 'AG', 'GmbH & Co. KG', 'e. V.', 'GbR', 'OHG', 'KG', 'e. K.'
  signaturePrefixes: readonly string[]; // 'i.\u202FA.', 'i.\u202FV.', 'ppa.'
}

interface ReturnAddressAbbreviationRule {
  id: string;
  pattern: RegExp; // applied in priority order until Rücksendeangabe fits 80 mm at 8 pt
  replacement: string;
  exampleBefore: string;
  exampleAfter: string;
}

interface DinInfoIconMeta {
  id: "phone" | "mobile" | "fax" | "email" | "web";
  labelDe: string; // accessible German label, e.g. 'Telefon', 'Mobil', 'Telefax', 'E-Mail', 'Internet'
}

interface KeyboardShortcutEntry {
  id: string;
  category: "navigation" | "ansicht" | "dokument" | "hilfe";
  keys: string; // Windows/Linux German label, e.g. 'Strg+K'
  macKeys: string; // macOS label, e.g. '⌘K'
  labelDe: string;
  allowInInput: boolean; // false for single-key shortcuts like '?'
}
```

### Invariants

1. **Pure & zero-network (`[CON-002]`, `[NFR-002]`):** All catalog entries are static frozen objects in `src/letter/` (SVG vector paths for `DinInfoIconMeta.id` live in `src/components/icons.js`, keeping `src/letter/` DOM-free).
2. **DIN 5008 typographic accuracy (`[CON-001]`, `[CON-004]`):**
   - Multi-part representation prefixes use narrow non-breaking space (`U+202F`, e.g., `i.\u202FA.`, `i.\u202FV.`); `ppa.` has no internal space.
   - `ReturnAddressAbbreviationRule` applies only standard German postal shortenings (`Straße`/`straße` → `Str.`/`str.`, `Platz`/`platz` → `Pl.`/`pl.`, `Postfach` → `Postf.`, `Sankt` → `St.`) in deterministic order, stops as soon as the rendered line fits `≤ 80 mm` at `8 pt`, and never mutates stored `sender.*` fields or legal forms (`GmbH & Co. KG`, `e. V.`).
3. **Template hydration (`[REQ-042]`):** Loading a `LetterTemplateEntry` clones its `letter` snapshot and injects the caller's `todayIsoDate` into empty/placeholder date fields without mutating the frozen catalog entry.
4. **German-only UI metadata (`[CON-007]`):** All user-facing titles, descriptions, labels, and placeholder tokens are German.
5. **Non-blocking suggestions (`[REQ-039]`):** Autocomplete catalogs provide hints only; form inputs MUST accept arbitrary custom UTF-8 values.
