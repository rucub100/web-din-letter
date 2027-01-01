# Functional Requirements

> **DAG Rule:** `REQ-XXX` — Primary: `[UC-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[CON-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#01-requirements)

## REQ-001: Default Base Font Size

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-008]`, `[DOM-023]`
- **Statement:** The system SHALL initialize new letters with a default base font size of `11 pt` for `Anschriftzone [DOM-008]` and `Textfeld [DOM-023]`.
- **Notes / Edge Cases:** Font sizes for `Briefkopf [DOM-004]`, `Zusatz- und Vermerkzone [DOM-006]` / `Rücksendeangabe [DOM-007]`, `Informationsblock [DOM-009]`, and `Geschäftsangaben [DOM-017]` are governed by their respective zone requirements.

## REQ-002: Supported Base Font Sizes

- **Traces to:** `[VIS-003]`, `[CON-004]`
- **Statement:** When base font size selection is supported, the system SHALL support `10 pt`, `11 pt`, and `12 pt` as the discrete selectable base font sizes, and SHALL NOT allow any base font size outside this set.

## REQ-003: Line Height in Text Area

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[DOM-023]`
- **Statement:** The system SHALL enforce a baseline-to-baseline line height (_Zeilenabstand_) of at least `130%` (`1.3×`) of the active font size within `Textfeld [DOM-023]`, initializing new letters with a default line height of `130%`.
- **Notes / Edge Cases:** For base font sizes of `10 pt`, `11 pt`, and `12 pt`, the `130%` default and minimum corresponds to `13.0 pt`, `14.3 pt`, and `15.6 pt`, respectively.

## REQ-004: Default Form B Letter Template

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-001]`, `[DOM-003]`
- **Statement:** The system SHALL provide a `Dokumentvorlage [DOM-001]` conforming to `Form B [DOM-003]` and SHALL use it as the default layout for new letters.

## REQ-005: Form B Page and Zone Geometry

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **Statement:** The system SHALL position and size all `Form B [DOM-003]` letter zones and marks on ISO 216 A4 (`210 mm × 297 mm`, origin `(0, 0)` at top-left) according to the fixed geometry table and relative zone rules below, within a rendered/exported tolerance of `±0.5 mm`.
- **Notes / Edge Cases:**

  **Fixed-Position Zones & Marks**

  | Zone / Mark | `x` (mm) | `y` (mm) | Width (mm) | Height (mm) | Notes |
  | --- | ---: | ---: | ---: | ---: | --- |
  | `Heftrand [DOM-018]` | `0` | `0` | `25` | `297` | Left content margin (`x = 25 mm`) |
  | `Briefkopf [DOM-004]` | `0` | `0` | `210` | `45` | Reserved top zone (empty in `[VIS-101]`) |
  | `Anschriftfeld [DOM-005]` | `20` | `45` | `85` | `45` | Outer container with `5 mm` left inset (`y = 45..90 mm`) |
  | `Zusatz- und Vermerkzone [DOM-006]` | `25` | `45` | `80` | `17.7` | Upper sub-zone of `[DOM-005]` (`y = 45.0..62.7 mm`) |
  | `Anschriftzone [DOM-008]` | `25` | `62.7` | `80` | `27.3` | Lower sub-zone of `[DOM-005]` (`y = 62.7..90.0 mm`) |
  | `Falzmarken [DOM-019]` (upper) | `5` | `105` | `5` | — | Horizontal hairline (`x = 5..10 mm`) |
  | `Lochmarke [DOM-020]` | `5` | `148.5` | `8` | — | Vertical page center (`x = 5..13 mm`) |
  | `Falzmarken [DOM-019]` (lower) | `5` | `210` | `5` | — | Horizontal hairline (`x = 5..10 mm`) |

  **Relative / Dynamic Zones**

  - **`Informationsblock [DOM-009]`:** Fixed origin `x = 125 mm`, `y = 50 mm`, fixed width `75 mm` (`10 mm` from right page edge); height grows dynamically downward with content (`y_infoBottom = 50 mm + height`) and may extend below `y = 90 mm`.
  - **`Fußzeile [DOM-024]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (aligned with `Textfeld [DOM-023]`). Anchored `5 mm` above the bottom paper edge (`y_footerBottom = 292 mm`) for print-technical margins; height is not fixed and grows upward with content (`y_footerTop = 292 mm - height`; empty in `[VIS-101]`).
  - **`Seitennummerierung [DOM-025]`:** Omitted on single-page letters (including `[VIS-101]`). When present on multi-page letters, horizontally aligned with `Textfeld [DOM-023]` (`x = 25 mm`, width `165 mm`) and positioned directly above `Fußzeile [DOM-024]` with `1` blank line vertical clearance.
  - **`Textfeld [DOM-023]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (`20 mm` right margin). Top edge starts `2` blank lines by default — or `3` blank lines when `Betreff [DOM-010]` contains sensitive information and is shifted lower so it stays hidden below the fold/window area — (at the active `Textfeld [DOM-023]` line height) below the lower of `Anschriftfeld [DOM-005]` (`y = 90 mm`) and `Informationsblock [DOM-009]` (`y_infoBottom`). Bottom edge stays at least `20 mm` above the bottom paper edge (`y <= 277 mm`) and ends at least `1` blank line above `Seitennummerierung [DOM-025]` or `Fußzeile [DOM-024]`, whichever is higher.

## REQ-006: Form A Page and Zone Geometry

- **Traces to:** `[VIS-003]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-002]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **Statement:** When a letter uses `Form A [DOM-002]`, the system SHALL position and size all letter zones and marks on ISO 216 A4 (`210 mm × 297 mm`, origin `(0, 0)` at top-left) according to the fixed geometry table and relative zone rules below, within a rendered/exported tolerance of `±0.5 mm`.
- **Notes / Edge Cases:**

  **Fixed-Position Zones & Marks**

  | Zone / Mark | `x` (mm) | `y` (mm) | Width (mm) | Height (mm) | Notes |
  | --- | ---: | ---: | ---: | ---: | --- |
  | `Heftrand [DOM-018]` | `0` | `0` | `25` | `297` | Left content margin (`x = 25 mm`) |
  | `Briefkopf [DOM-004]` | `0` | `0` | `210` | `27` | Raised top zone (`y = 0..27 mm`) |
  | `Anschriftfeld [DOM-005]` | `20` | `27` | `85` | `45` | Outer container with `5 mm` left inset (`y = 27..72 mm`) |
  | `Zusatz- und Vermerkzone [DOM-006]` | `25` | `27` | `80` | `17.7` | Upper sub-zone of `[DOM-005]` (`y = 27.0..44.7 mm`) |
  | `Anschriftzone [DOM-008]` | `25` | `44.7` | `80` | `27.3` | Lower sub-zone of `[DOM-005]` (`y = 44.7..72.0 mm`) |
  | `Falzmarken [DOM-019]` (upper) | `5` | `87` | `5` | — | Horizontal hairline (`x = 5..10 mm`) |
  | `Lochmarke [DOM-020]` | `5` | `148.5` | `8` | — | Vertical page center (`x = 5..13 mm`) |
  | `Falzmarken [DOM-019]` (lower) | `5` | `192` | `5` | — | Horizontal hairline (`x = 5..10 mm`) |

  **Relative / Dynamic Zones**

  - **`Informationsblock [DOM-009]`:** Fixed origin `x = 125 mm`, `y = 32 mm`, fixed width `75 mm` (`10 mm` from right page edge); height grows dynamically downward with content (`y_infoBottom = 32 mm + height`) and may extend below `y = 72 mm`.
  - **`Fußzeile [DOM-024]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (aligned with `Textfeld [DOM-023]`). Anchored `5 mm` above the bottom paper edge (`y_footerBottom = 292 mm`) for print-technical margins; height is not fixed and grows upward with content (`y_footerTop = 292 mm - height`).
  - **`Seitennummerierung [DOM-025]`:** Omitted on single-page letters. When present on multi-page letters, horizontally aligned with `Textfeld [DOM-023]` (`x = 25 mm`, width `165 mm`) and positioned directly above `Fußzeile [DOM-024]` with `1` blank line vertical clearance.
  - **`Textfeld [DOM-023]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (`20 mm` right margin). Top edge starts `2` blank lines by default — or `3` blank lines when `Betreff [DOM-010]` contains sensitive information and is shifted lower so it stays hidden below the fold/window area — (at the active `Textfeld [DOM-023]` line height) below the lower of `Anschriftfeld [DOM-005]` (`y = 72 mm`) and `Informationsblock [DOM-009]` (`y_infoBottom`). Bottom edge stays at least `20 mm` above the bottom paper edge (`y <= 277 mm`) and ends at least `1` blank line above `Seitennummerierung [DOM-025]` or `Fußzeile [DOM-024]`, whichever is higher.

## REQ-007: Endorsement Zone Typography and Line Rules

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`
- **Statement:** The system SHALL format `Zusatz- und Vermerkzone [DOM-006]` left-aligned and bottom-aligned within its `80 mm × 17.7 mm` bounds at `8 pt` font size and `10 pt` (`≈ 3.53 mm`) line height, permitting at most `5` rendered visual lines total, with `Rücksendeangabe [DOM-007]` (when present) occupying at most `1` single line above any postal endorsements.
- **Notes / Edge Cases:**
  - `5 × 10 pt ≈ 17.64 mm ≤ 17.7 mm`. Bottom alignment places occupied lines immediately above `Anschriftzone [DOM-008]` with unused lines remaining blank at the top. When `Rücksendeangabe [DOM-007]` is present (`1` line), at most `4` rendered visual lines remain for postal endorsements.
  - **Auto / custom `Rücksendeangabe [DOM-007]`:** `Rücksendeangabe [DOM-007]` may be disabled (`off`), auto-composed from sender address details using a middle dot `'·'` (`U+00B7`, default, formatted as `' · '`) or comma `','` (formatted as `', '`), or entered as custom single-line text.
  - **Long `Rücksendeangabe [DOM-007]`:** If `Rücksendeangabe [DOM-007]` exceeds the `80 mm` line width at `8 pt`, the system SHALL scale its font size down as far as `6 pt` to fit on a single line. If it still exceeds `80 mm` at `6 pt`: in `custom` mode, additional input SHALL be rejected or capped with a German capacity notice; in `auto` mode, sender editing SHALL NOT be blocked, and the system SHALL display a German warning and cleanly clip the rendered line within `80 mm` without overflowing the zone.
  - **Endorsement wrapping & overflow guard:** Long endorsement lines wrap within the `80 mm` width and count rendered visual lines toward the `5`-line cap. Input that would push total rendered visual lines past `5` SHALL be rejected or capped with a German capacity notice, and content SHALL NOT overflow into `Briefkopf [DOM-004]` or `Anschriftzone [DOM-008]`.

## REQ-008: Recipient Address Zone Typography and Line Rules

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-005]`, `[DOM-008]`
- **Statement:** The system SHALL format `Anschriftzone [DOM-008]` left-aligned and top-aligned within its `80 mm × 27.3 mm` bounds using the active base font size capped at `11 pt` (`10 pt` or `11 pt`) and a fixed line height of `4.55 mm` (`≈ 12.90 pt`), permitting at most `6` rendered visual lines and disallowing blank lines within the recipient address.
- **Notes / Edge Cases:** `6 × 4.55 mm = 27.3 mm` fills `Anschriftzone [DOM-008]` without overflowing `Anschriftfeld [DOM-005]`. Disallowing blank lines enforces the DIN 5008:2020-03 rule against empty lines between street and postal code/city. Long address lines wrap within the `80 mm` width and count rendered visual lines toward the `6`-line cap. Input that would push total rendered visual lines past `6` SHALL be rejected or capped with a German capacity notice, and content SHALL NOT overflow outside `Anschriftzone [DOM-008]`.

## REQ-009: Information Block Content, Typography, and Layout

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`
- **Statement:** The system SHALL format `Informationsblock [DOM-009]` using the `Gestalteter Informationsblock [DOM-029]` layout — left-aligned within its `75 mm` width at `12 pt` (`≈ 4.23 mm`) line height, placing `8 pt` colon-terminated `Leitwort [DOM-030]` labels (e.g., *Ihr Zeichen:*, *Name:*, *Datum:*) and `10 pt` values on the same line aligned to a shared secondary alignment line (*neue Fluchtlinie*) positioned at least one whitespace after the longest rendered label — while restricting `[VIS-101]` entries to the canonical standard field set below.
- **Notes / Edge Cases:**
  - **DIN 5008 variants (`[DOM-028]` vs. `[DOM-029]`):** DIN 5008:2020-03 defines two variants of `Informationsblock [DOM-009]`:
    - `Standardinformationsblock [DOM-028]` places each colon-terminated `Leitwort [DOM-030]` followed by a single space and the value inline on the same line (e.g., `Name: Peter Scholz`), without a shared secondary alignment line.
    - `Gestalteter Informationsblock [DOM-029]` permits designed alignment and formatting (such as a shared secondary alignment line / *neue Fluchtlinie* separating labels and values) and optional custom entries within the `75 mm` zone.
    - **Chosen rendering & M1 scope:** This application intentionally adopts the `Gestalteter Informationsblock [DOM-029]` rendering (*neue Fluchtlinie* with `8 pt` colon-terminated labels and `10 pt` values), while limiting `[VIS-101]` (`mode: 'standard'`) authoring strictly to the canonical standard `Leitwort [DOM-030]` labels below. Arbitrary custom entries/groups (`mode: 'custom'`) remain deferred beyond `[VIS-101]`.
  - **Standard fields & exact vertical order (rendered with trailing colon `:`):**
    1. `Bezugszeichen [DOM-026]`: *Ihr Zeichen:*, *Ihre Nachricht vom:*, *Unser Zeichen:*, *Unsere Nachricht vom:*
    2. `Kommunikationsangaben [DOM-027]`: *Name:*, *Telefon:*, *Telefax:*, *E-Mail:*
    3. Date row: *Datum:*
  - **Grouping & collapse:** Populated groups appear in the exact order above with `1` blank line between populated groups; empty fields and empty groups SHALL collapse without blank labels or extra blank lines.
  - **Date-only placement:** When *Datum* is the sole populated field in standard mode (all `Bezugszeichen [DOM-026]` and `Kommunikationsangaben [DOM-027]` fields empty), the system SHALL omit the *Datum:* `Leitwort [DOM-030]` and render the ISO 8601 date right-aligned to the `Textfeld [DOM-023]` right margin (`x_right = 190 mm`) at the bottom of the `Anschriftfeld [DOM-005]` band (`y_bottom = 90 mm` on `Form B [DOM-003]`, keeping `Textfeld [DOM-023]` `2` or `3` blank lines below) using the active base font size. As soon as any `Bezugszeichen [DOM-026]` or `Kommunikationsangaben [DOM-027]` field is populated, all populated entries (including *Datum:* with its `8 pt` `Leitwort [DOM-030]`) render in the top-aligned `Informationsblock [DOM-009]` layout.
  - **Long values:** If a value (e.g., a long email address) exceeds the remaining width at `10 pt`, the system SHALL scale that value down as far as `8 pt` to fit on one line; if it still exceeds the available width at `8 pt`, it SHALL wrap within the value column (breaking spaceless tokens as needed) and SHALL NOT overflow the `75 mm` width.
  - **Date format:** ISO 8601 (`YYYY-MM-DD`) for *Datum* as well as date values in *Ihre Nachricht vom* and *Unsere Nachricht vom* (empty or valid calendar date only).
  - **Vertical capacity (standard & custom):** `Informationsblock [DOM-009]` height SHALL NOT exceed `85 mm` (`≈ 20` lines at `12 pt`, capping `y_infoBottom ≤ 135 mm` on `Form B [DOM-003]`) and SHALL NOT overflow the bottom page boundary (`y ≤ 277 mm`). Input or wrapping that would push `Informationsblock [DOM-009]` past `85 mm` SHALL be rejected or capped with a German capacity notice.

## REQ-010: Text Area Core Structure and Vertical Spacing

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** The system SHALL render the core `Textfeld [DOM-023]` elements left-aligned within its `165 mm` width in the vertical order `Betreff [DOM-010]`, `Anrede [DOM-011]`, `Brieftext [DOM-012]`, `Grußformel [DOM-013]`, and `Unterschriftenblock [DOM-014]`, enforcing the blank-line spacing below (where `1` blank line equals `1×` the active `Textfeld [DOM-023]` line height).
- **Notes / Edge Cases:**

  | Element / Transition | Spacing / Rule |
  | --- | --- |
  | `Anschriftfeld [DOM-005]` / `Informationsblock [DOM-009]` → `Betreff [DOM-010]` | `2` blank lines by default; optionally `3` blank lines when `Betreff [DOM-010]` contains sensitive information and should stay hidden below the fold/window area |
  | `Betreff [DOM-010]` | Rendered in bold without a `"Betreff:"` prefix; may wrap to multiple lines |
  | `Betreff [DOM-010]` → `Anrede [DOM-011]` | `2` blank lines |
  | `Anrede [DOM-011]` → `Brieftext [DOM-012]` | `1` blank line |
  | Between paragraphs in `Brieftext [DOM-012]` | `1` blank line |
  | `Brieftext [DOM-012]` → `Grußformel [DOM-013]` | `1` blank line |
  | `Grußformel [DOM-013]` → printed signer name in `Unterschriftenblock [DOM-014]` | At least `3` blank lines (handwritten signature space; additional blank lines are permitted) |

  - **Vertical spacing collapse:** Adjacent blank-line gaps and omitted/empty elements collapse like CSS vertical margins rather than stacking empty space, except handwritten signature space after `Grußformel [DOM-013]` SHALL always reserve at least `3` blank lines whenever `Grußformel [DOM-013]` is present and handwritten signature space is active (counting toward the `y ≤ 277 mm` boundary even when the printed signer name in `Unterschriftenblock [DOM-014]` is empty).

## REQ-011: Small Viewport Notice

- **Traces to:** `[UC-001]`, `[VIS-004]`, `[VIS-101]`, `[CON-007]`
- **Statement:** When the browser viewport width is below `1024 px`, the system SHALL display a visible, blocking notice informing the user that a desktop viewport of at least `1024 px` width is required, while preserving the in-memory letter state.
- **Notes / Edge Cases:** The notice SHALL react to both initial load and viewport resize, disappearing automatically once the viewport width is at least `1024 px` so the user can immediately resume authoring without losing unsaved work.

## REQ-012: Single-Page Vertical Capacity Guardrail

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-009]`, `[DOM-023]`
- **Statement:** In single-page mode (`[VIS-101]`), the system SHALL enforce the single-page bottom boundary (`y ≤ 277 mm`) across `Informationsblock [DOM-009]` and `Textfeld [DOM-023]` (including reserved handwritten signature space below `Grußformel [DOM-013]`) by preventing input or layout changes that would push content beyond one page, and SHALL notify the user in German when the single-page limit is reached.
- **Notes / Edge Cases:**
  - **Typing / pasting:** Additional input (including pasted text) that would push `Informationsblock [DOM-009]` or `Textfeld [DOM-023]` content past `y = 277 mm` SHALL be rejected or capped at the maximum fitting text without overflowing the page.
  - **Indirect overflow (no silent data loss):** The system SHALL NOT silently delete or truncate already-entered content if expanding `Informationsblock [DOM-009]` would push `Textfeld [DOM-023]` past `y = 277 mm`; instead, it SHALL prevent that expansion and inform the user that the single-page capacity would be exceeded.

## REQ-013: Plain-Text Authoring and Input Normalization

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** The system SHALL provide plain-text authoring for `Anschriftfeld [DOM-005]`, `Informationsblock [DOM-009]`, and the core `Textfeld [DOM-023]` elements, stripping any pasted rich-text formatting to plain UTF-8 text and disallowing manual inline styling.
- **Notes / Edge Cases:**
  - **Default date:** New letters SHALL initialize the `Informationsblock [DOM-009]` date to the user's current local date in ISO 8601 (`YYYY-MM-DD`) format, remaining editable by the user.
  - **Default complimentary close:** New letters SHALL initialize `Grußformel [DOM-013]` to `"Mit freundlichen Grüßen"`, remaining editable by the user.
  - **Paragraph spacing in `Brieftext [DOM-012]`:** Blank lines collapse like CSS vertical margins: a single newline starts a new line, and one or more blank lines collapse into a single blank line (paragraph break).
  - **`Unterschriftenblock [DOM-014]`:** Accepts the printed signer name as plain text.

## REQ-014: Consistent Bundled Sans-Serif Typeface

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[CON-005]`
- **Statement:** The system SHALL render all letter text using a single bundled, proportional, sans-serif Unicode typeface (regular and bold weights) consistently across the live preview and browser print output (including browser Save as PDF), initializing new letters with `IBM Plex Sans`.
- **Notes / Edge Cases:**
  - **Curated typeface set:** When typeface selection is supported, the system SHALL restrict selection to the curated bundled set (`IBM Plex Sans`, `Source Sans 3`, `Libertinus Sans`, `Arimo`, `Noto Sans`) and SHALL use a single typeface across the entire letter.
  - Bundling typefaces locally ensures identical glyph metrics and line wrapping across operating systems, browsers, physical print, and browser Save-as-PDF output, with zero external font-CDN requests.
  - Every bundled typeface SHALL cover German Latin characters and standard ISO/IEC 10646 typographic punctuation (`[CON-001]`) and SHALL be license-compatible with `AGPL-3.0-or-later` (`[CON-005]`).

## REQ-015: Live A4 Letter Preview

- **Traces to:** `[UC-001]`, `[VIS-003]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[DOM-003]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** The system SHALL display a live, proportionally accurate ISO 216 A4 (`210:297` aspect ratio) preview of the letter that updates automatically as the user edits, rendering the exact `Form B [DOM-003]` layout, typography, `Falzmarken [DOM-019]`, and `Lochmarke [DOM-020]` matching the browser print output.
- **Notes / Edge Cases:**
  - **Scale invariance:** Viewport scaling of the preview SHALL only scale the rendered page visually and SHALL NOT reflow text or alter line breaks relative to the physical A4 layout.
  - **Marks:** `Falzmarken [DOM-019]` and `Lochmarke [DOM-020]` are rendered by default in both preview and browser print output.

## REQ-016: Browser Print and Print-to-PDF Output

- **Traces to:** `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-010]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** The system SHALL provide a print capability that invokes the browser's print dialog with a single-page ISO 216 A4 portrait (`210 mm × 297 mm`) print representation containing only the letter — excluding all application UI chrome, warnings, preview-only aids, and interactive controls — rendered as crisp vector/text output with the bundled typeface at `100%` physical scale within `±0.5 mm` tolerance.
- **Notes / Edge Cases:**
  - **Page margins:** The print representation SHALL use zero outer print-page margins (`@page { size: A4 portrait; margin: 0; }`) so zone coordinates map directly to physical paper coordinates and browser-injected headers/footers do not shift content.
  - **Vector text & marks:** Letter text, `Falzmarken [DOM-019]`, and `Lochmarke [DOM-020]` SHALL remain DOM/CSS text and vector graphics (never rasterized bitmaps), ensuring selectable UTF-8 text and embedded fonts when saved via browser Print-to-PDF.
  - **Suggested Save-as-PDF filename:** While printing is active (whether initiated via the UI print action or browser print such as `Ctrl+P`), the system SHALL temporarily set `document.title` to a sanitized filename derived from the letter date (`YYYY-MM-DD`) and `Betreff [DOM-010]`, and restore the original page title afterward (`afterprint`). Subject sanitization SHALL transliterate German characters (`ä`/`ö`/`ü`/`ß` → `ae`/`oe`/`ue`/`ss`, case-insensitive), strip remaining Unicode diacritics via NFKD normalization, lowercase, replace runs of non-`[a-z0-9]` characters with `'_'`, trim leading and trailing `'_'`, and cap the slug at `60` characters (trimming any trailing `'_'` after truncation). Filename composition:
    - valid date + non-empty slug → `<YYYY-MM-DD>_<slug>` (e.g., `2026-12-29_kuendigung_mietvertrag`),
    - valid date + empty slug → `<YYYY-MM-DD>_brief`,
    - empty date + non-empty slug → `<slug>`,
    - empty date + empty slug → `brief`.
  - **State preservation:** Completing or canceling the print dialog SHALL NOT alter or clear the in-memory letter state.
  - **Scaling assumption:** Physical `±0.5 mm` accuracy on paper and Save-as-PDF assumes `100%` ("Actual Size") browser print scaling rather than printer "Fit to Page" shrinking.
