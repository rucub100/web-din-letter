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

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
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
  - **`Textfeld [DOM-023]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (`20 mm` right margin). Top edge starts `2` blank lines (at the active `Textfeld [DOM-023]` line height) below the lower of `Anschriftfeld [DOM-005]` (`y = 90 mm`) and `Informationsblock [DOM-009]` (`y_infoBottom`). Bottom edge stays at least `20 mm` above the bottom paper edge (`y <= 277 mm`) and ends at least `1` blank line above `Seitennummerierung [DOM-025]` or `Fußzeile [DOM-024]`, whichever is higher.

## REQ-006: Form A Page and Zone Geometry

- **Traces to:** `[VIS-003]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-002]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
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
  - **`Textfeld [DOM-023]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (`20 mm` right margin). Top edge starts `2` blank lines (at the active `Textfeld [DOM-023]` line height) below the lower of `Anschriftfeld [DOM-005]` (`y = 72 mm`) and `Informationsblock [DOM-009]` (`y_infoBottom`). Bottom edge stays at least `20 mm` above the bottom paper edge (`y <= 277 mm`) and ends at least `1` blank line above `Seitennummerierung [DOM-025]` or `Fußzeile [DOM-024]`, whichever is higher.

## REQ-007: Endorsement Zone Typography and Line Rules

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`
- **Statement:** The system SHALL format `Zusatz- und Vermerkzone [DOM-006]` left-aligned and bottom-aligned within its `80 mm × 17.7 mm` bounds at `8 pt` font size and `10 pt` (`≈ 3.53 mm`) line height, permitting at most `5` lines total, with `Rücksendeangabe [DOM-007]` (when present) occupying at most `1` single line above any postal endorsements.
- **Notes / Edge Cases:** `5 × 10 pt ≈ 17.64 mm ≤ 17.7 mm`. Bottom alignment places occupied lines immediately above `Anschriftzone [DOM-008]` with unused lines remaining blank at the top. Content exceeding `5` lines or the `80 mm` line width SHALL NOT overflow into `Briefkopf [DOM-004]` or `Anschriftzone [DOM-008]`.

## REQ-008: Recipient Address Zone Typography and Line Rules

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[DOM-005]`, `[DOM-008]`
- **Statement:** The system SHALL format `Anschriftzone [DOM-008]` left-aligned and top-aligned within its `80 mm × 27.3 mm` bounds using the active base font size capped at `11 pt` (`10 pt` or `11 pt`) and a fixed line height of `4.55 mm` (`≈ 12.90 pt`), permitting at most `6` lines and disallowing blank lines within the recipient address.
- **Notes / Edge Cases:** `6 × 4.55 mm = 27.3 mm` fills `Anschriftzone [DOM-008]` without overflowing `Anschriftfeld [DOM-005]`. Disallowing blank lines enforces the DIN 5008:2020-03 rule against empty lines between street and postal code/city. Content exceeding `6` lines or the `80 mm` line width SHALL NOT overflow outside `Anschriftzone [DOM-008]`.

## REQ-009: Information Block Content, Typography, and Layout

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[DOM-009]`, `[DOM-026]`, `[DOM-027]`
- **Statement:** The system SHALL format `Informationsblock [DOM-009]` left-aligned within its `75 mm` width at `12 pt` (`≈ 4.23 mm`) line height, placing `8 pt` labels (*Leitwörter*) and `10 pt` values on the same line aligned to a shared secondary alignment line (*neue Fluchtlinie*) positioned at least one whitespace after the longest rendered label.
- **Notes / Edge Cases:**
  - **Grouping & collapse:** Optional `Bezugszeichen [DOM-026]`, optional `Kommunikationsangaben [DOM-027]`, and the letter date appear in that vertical order with `1` blank line between populated groups; empty fields and empty groups SHALL collapse without blank labels or extra blank lines.
  - **Long values:** If a value (e.g., a long email address) exceeds the remaining width at `10 pt`, the system SHALL scale that value down as far as `8 pt` to fit on one line; if it still exceeds the available width at `8 pt`, it SHALL wrap within the value column and SHALL NOT overflow the `75 mm` width.
  - **Standard labels:** `Bezugszeichen [DOM-026]` (*Ihr Zeichen*, *Ihre Nachricht vom*, *Unser Zeichen*, *Unsere Nachricht vom*); `Kommunikationsangaben [DOM-027]` (*Name*, *Telefon*, *E-Mail*, *Internet* / *Telefax*).
  - **Date format:** ISO 8601 (`YYYY-MM-DD`).

## REQ-010: Text Area Core Structure and Vertical Spacing

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** The system SHALL render the core `Textfeld [DOM-023]` elements left-aligned within its `165 mm` width in the vertical order `Betreff [DOM-010]`, `Anrede [DOM-011]`, `Brieftext [DOM-012]`, `Grußformel [DOM-013]`, and `Unterschriftenblock [DOM-014]`, enforcing the blank-line spacing below (where `1` blank line equals `1×` the active `Textfeld [DOM-023]` line height).
- **Notes / Edge Cases:**

  | Element / Transition | Spacing / Rule |
  | --- | --- |
  | `Betreff [DOM-010]` | Rendered in bold without a `"Betreff:"` prefix; may wrap to multiple lines |
  | `Betreff [DOM-010]` → `Anrede [DOM-011]` | `2` blank lines |
  | `Anrede [DOM-011]` → `Brieftext [DOM-012]` | `1` blank line |
  | Between paragraphs in `Brieftext [DOM-012]` | `1` blank line |
  | `Brieftext [DOM-012]` → `Grußformel [DOM-013]` | `1` blank line |
  | `Grußformel [DOM-013]` → printed signer name in `Unterschriftenblock [DOM-014]` | `3` blank lines (handwritten signature space) |

## REQ-011: Small Viewport Warning

- **Traces to:** `[UC-001]`, `[VIS-004]`, `[VIS-101]`
- **Statement:** When the browser viewport width is below `1024 px`, the system SHALL display a visible, non-blocking warning informing the user that the current viewport is not supported and a wider desktop screen is recommended.
- **Notes / Edge Cases:** The warning SHALL react to both initial load and viewport resize, clearing automatically once the viewport width is at least `1024 px`. Keeping the warning non-blocking ensures users who temporarily snap a desktop window to a narrow width are not locked out of unsaved work.

## REQ-012: Single-Page Vertical Capacity Guardrail

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-009]`, `[DOM-023]`
- **Statement:** In single-page mode (`[VIS-101]`), the system SHALL enforce the `Textfeld [DOM-023]` bottom boundary (`y ≤ 277 mm`) by preventing input or layout changes that would push content beyond one page, and SHALL notify the user when the single-page limit is reached.
- **Notes / Edge Cases:**
  - **Typing / pasting:** Additional input (including pasted text) that would push `Textfeld [DOM-023]` content past `y = 277 mm` SHALL be rejected or capped at the maximum fitting text without overflowing the page.
  - **Indirect overflow (no silent data loss):** The system SHALL NOT silently delete or truncate already-entered content if expanding `Informationsblock [DOM-009]` would push `Textfeld [DOM-023]` past `y = 277 mm`; instead, it SHALL prevent that expansion and inform the user that the single-page capacity would be exceeded.

## REQ-013: Plain-Text Authoring and Input Normalization

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-012]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** The system SHALL provide plain-text authoring for `Anschriftfeld [DOM-005]`, `Informationsblock [DOM-009]`, and the core `Textfeld [DOM-023]` elements, stripping any pasted rich-text formatting to plain UTF-8 text and disallowing manual inline styling.
- **Notes / Edge Cases:**
  - **Default date:** New letters SHALL initialize the `Informationsblock [DOM-009]` date to the user's current local date in ISO 8601 (`YYYY-MM-DD`) format, remaining editable by the user.
  - **Paragraph spacing in `Brieftext [DOM-012]`:** Consecutive blank lines SHALL be collapsed or prevented so paragraph breaks always render as a single blank line.
  - **`Unterschriftenblock [DOM-014]`:** Accepts the printed signer name as plain text.

## REQ-014: Consistent Bundled Sans-Serif Typeface

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[CON-005]`
- **Statement:** The system SHALL render all letter text using a single bundled, proportional, sans-serif Unicode typeface (regular and bold weights) consistently across the live preview, browser print output, and downloaded document.
- **Notes / Edge Cases:**
  - Bundling the typeface locally ensures identical glyph metrics and line wrapping across operating systems, browsers, print, and exported files, with zero external font-CDN requests.
  - The bundled typeface SHALL cover German Latin characters and standard ISO/IEC 10646 typographic punctuation (`[CON-001]`) and SHALL be license-compatible with `AGPL-3.0-or-later` (`[CON-005]`).

## REQ-015: Live A4 Letter Preview

- **Traces to:** `[UC-001]`, `[VIS-003]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[DOM-003]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** The system SHALL display a live, proportionally accurate ISO 216 A4 (`210:297` aspect ratio) preview of the letter that updates automatically as the user edits, rendering the exact `Form B [DOM-003]` layout, typography, `Falzmarken [DOM-019]`, and `Lochmarke [DOM-020]` matching the printed and exported output.
- **Notes / Edge Cases:**
  - **Scale invariance:** Viewport scaling of the preview SHALL only scale the rendered page visually and SHALL NOT reflow text or alter line breaks relative to the physical A4 layout.
  - **Marks:** `Falzmarken [DOM-019]` and `Lochmarke [DOM-020]` are rendered by default in preview, print, and exported output.

## REQ-016: Browser Print Output

- **Traces to:** `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`
- **Statement:** The system SHALL provide a print capability that invokes the browser's print dialog with an ISO 216 A4 portrait (`210 mm × 297 mm`) print representation containing only the letter — excluding all application UI chrome, warnings, and interactive controls — at `100%` physical scale within `±0.5 mm` tolerance.
- **Notes / Edge Cases:**
  - The print representation SHALL use zero outer print-page margins so zone coordinates map directly to physical paper coordinates and browser-injected headers/footers do not shift content.
  - Completing or canceling the print dialog SHALL NOT alter or clear the in-memory letter state.
  - Physical `±0.5 mm` accuracy on paper assumes `100%` ("Actual Size") browser print scaling rather than printer "Fit to Page" shrinking.

## REQ-017: Client-Side PDF Download

- **Traces to:** `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-002]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-010]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** The system SHALL generate and download a single-page ISO 216 A4 portrait (`210 mm × 297 mm`) PDF document entirely locally in the browser, containing selectable UTF-8 text with the bundled typeface embedded and matching the live preview's DIN 5008 layout within `±0.5 mm` tolerance.
- **Notes / Edge Cases:**
  - **Vector text, not rasterized image:** Letter text and marks (`Falzmarken [DOM-019]`, `Lochmarke [DOM-020]`) SHALL be rendered as crisp vector/text PDF objects rather than a rasterized bitmap screenshot.
  - **Default filename:** Derived from the letter date (`YYYY-MM-DD`) and sanitized `Betreff [DOM-010]` (e.g., `2026-12-26_kuendigung.pdf`), falling back to `YYYY-MM-DD_brief.pdf` (or `brief.pdf` if date is empty).
  - **Error handling:** If PDF generation fails, the system SHALL notify the user and preserve the in-memory letter state.
