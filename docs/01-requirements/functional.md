# Functional Requirements

## REQ-001: Default Base Font Size

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-008]`, `[DOM-023]`
- **Statement:** New letters SHALL default to `11 pt` for `Anschriftzone` and `Textfeld` (other zones follow their own requirements).

## REQ-002: Supported Base Font Sizes

- **Traces to:** `[VIS-003]`, `[CON-004]`
- **Statement:** When selectable, base font size SHALL be restricted to `{10 pt, 11 pt, 12 pt}` only.

## REQ-003: Line Height in Text Area

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[DOM-023]`
- **Statement:** `Textfeld` line height (_Zeilenabstand_) SHALL be `≥ 130%` (`1.3×`) of the active font size, defaulting to `130%` (`13.0`, `14.3`, `15.6 pt` for `10`, `11`, `12 pt`).

## REQ-004: Default Form B Letter Template

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-001]`, `[DOM-003]`
- **Statement:** The system SHALL provide a `Form B` template as the default for new letters.

## REQ-005: Form B Page and Zone Geometry

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **Statement:** `Form B` zones and marks on ISO 216 A4 (`210 × 297 mm`, top-left origin) SHALL match the table and relative rules below within `±0.5 mm`.

| Zone / Mark               |  `x` |     `y` |     W |      H | Notes (all `mm`)                         |
| ------------------------- | ---: | ------: | ----: | -----: | ---------------------------------------- |
| `Heftrand`                |  `0` |     `0` |  `25` |  `297` | Left content margin (`x = 25`)           |
| `Briefkopf`               |  `0` |     `0` | `210` |   `45` | Reserved top band (empty in `[VIS-101]`) |
| `Anschriftfeld`           | `20` |    `45` |  `85` |   `45` | `5 mm` left inset (`y = 45..90`)         |
| `Zusatz- und Vermerkzone` | `25` |    `45` |  `80` | `17.7` | Upper sub-zone (`y = 45.0..62.7`)        |
| `Anschriftzone`           | `25` |  `62.7` |  `80` | `27.3` | Lower sub-zone (`y = 62.7..90.0`)        |
| `Falzmarken` (upper)      |  `5` |   `105` |   `5` |      — | Hairline (`x = 5..10`)                   |
| `Lochmarke`               |  `5` | `148.5` |   `8` |      — | Vertical center (`x = 5..13`)            |
| `Falzmarken` (lower)      |  `5` |   `210` |   `5` |      — | Hairline (`x = 5..10`)                   |

**Relative / Dynamic Zones:**

- **`Informationsblock`:** `(125, 50)`, width `75 mm` (`10 mm` right margin); grows downward (`y_infoBottom = 50 + height`, may pass `90 mm`).
- **`Fußzeile`:** `x = 25`, width `165 mm`, bottom anchored at `y = 292 mm` (`5 mm` print margin); grows upward (empty in `[VIS-101]`).
- **`Seitennummerierung`:** Omitted on single-page letters (`[VIS-101]`). Multi-page: `x = 25`, width `165 mm`, `1` blank line above `Fußzeile`.
- **`Textfeld`:** `x = 25`, width `165 mm` (`20 mm` right margin). Starts `2` blank lines (default) or `3` (sensitive `Betreff` hidden below fold/window) at active `Textfeld` line height below `max(90 mm, y_infoBottom)`. Bottom `y ≤ 277 mm` (`20 mm` bottom margin) and `≥ 1` blank line above `Seitennummerierung` or `Fußzeile`, whichever is higher.

## REQ-006: Form A Page and Zone Geometry

- **Traces to:** `[VIS-003]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-002]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **Statement:** `Form A` on A4 (`210 × 297 mm`, `±0.5 mm`) follows `[REQ-005]` except for the vertical deltas below (all `x`, widths, `Heftrand`, `Lochmarke`, `Fußzeile`, `Seitennummerierung`, and bottom rules unchanged):

| Zone / Mark                  |     `y` (mm) |  H (mm) | Notes                                        |
| ---------------------------- | -----------: | ------: | -------------------------------------------- |
| `Briefkopf`                  |          `0` |    `27` | Raised top band                              |
| `Anschriftfeld`              |         `27` |    `45` | `y = 27..72`                                 |
| `Zusatz- und Vermerkzone`    |         `27` |  `17.7` | `y = 27.0..44.7`                             |
| `Anschriftzone`              |       `44.7` |  `27.3` | `y = 44.7..72.0`                             |
| `Falzmarken` (upper / lower) | `87` / `192` |       — | `x = 5..10`                                  |
| `Informationsblock`          |         `32` | dynamic | `y_infoBottom = 32 + height` (may pass `72`) |

- **`Textfeld` top:** `2` (or `3` sensitive) blank lines below `max(72 mm, y_infoBottom)`.

## REQ-007: Endorsement Zone Typography and Line Rules

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-005]`, `[DOM-006]`, `[DOM-007]`
- **Statement:** `Zusatz- und Vermerkzone` (`80 × 17.7 mm`) SHALL render left-/bottom-aligned at `8 pt` / `10 pt` (`≈ 3.53 mm`) line height, `≤ 5` visual lines (`5 × 10 pt ≈ 17.64 mm ≤ 17.7 mm`), with `Rücksendeangabe` (when present) on `≤ 1` line above endorsements (`≤ 4` lines left for endorsements).
- **Rules:**
  - **Modes:** `off`, `auto` (non-empty sender fields joined by `' · '` for `'·'` `U+00B7` default, or `', '` for `','`), or `custom` (single-line).
  - **Overlong `Rücksendeangabe`:** Shrink `8 pt → 6 pt` to stay single-line. If still `> 80 mm` at `6 pt`: `custom` rejects/caps with German notice; `auto` SHALL NOT block sender editing, warns in German, and clips cleanly within `80 mm`.
  - **Endorsements:** Wrap within `80 mm`, counting visual lines toward `5`; overflow rejected/capped with German notice; zero overflow into `Briefkopf` or `Anschriftzone`.

## REQ-008: Recipient Address Zone Typography and Line Rules

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-005]`, `[DOM-008]`
- **Statement:** `Anschriftzone` (`80 × 27.3 mm`) SHALL render left-/top-aligned at `min(base, 11 pt)` (`10` or `11 pt`) with fixed `4.55 mm` (`≈ 12.90 pt`) line height (`6 × 4.55 = 27.3 mm`), `≤ 6` visual lines, and zero blank lines (including between street and PLZ/city).
- **Overflow:** Lines wrap within `80 mm` toward the `6`-line cap; exceeding input SHALL be rejected/capped with a German notice and never overflow `Anschriftzone`.

## REQ-009: Information Block Content, Typography, and Layout

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`
- **Statement:** `Informationsblock` SHALL use the `Gestalteter Informationsblock [DOM-029]` layout — left-aligned within `75 mm` at `12 pt` (`≈ 4.23 mm`) line height, `8 pt` colon-terminated `Leitwort` labels and `10 pt` values on one line aligned to a shared _neue Fluchtlinie_ `≥ 1` space after the longest rendered label — restricting `[VIS-101]` (`mode: 'standard'`) to the canonical groups below (`mode: 'custom'` deferred):
  1. `Bezugszeichen`: _Ihr Zeichen:_, _Ihre Nachricht vom:_, _Unser Zeichen:_, _Unsere Nachricht vom:_
  2. `Kommunikationsangaben`: _Name:_, _Telefon:_, _Telefax:_, _E-Mail:_
  3. Date: _Datum:_
- **Rules:**
  - **Grouping:** `1` blank line between populated groups; empty fields/groups collapse without blank labels or extra blank lines.
  - **Date-only:** If _Datum_ is the sole populated field in standard mode, omit _Datum:_ and render the ISO 8601 date right-aligned to `x_right = 190 mm` at `y_bottom = 90 mm` (Form B; keeping `Textfeld` `2`/`3` blank lines below) in active base font size. Any other populated field switches to the top-aligned `Informationsblock` from `y = 50 mm`.
  - **Long values:** Shrink `10 pt → 8 pt` on one line; if still wider, wrap in the value column (breaking spaceless tokens) without exceeding `75 mm`.
  - **Dates:** ISO 8601 (`YYYY-MM-DD`, empty or valid calendar date only) for _Datum_, _Ihre Nachricht vom_, _Unsere Nachricht vom_.
  - **Height cap:** `≤ 85 mm` (`≈ 20` lines at `12 pt`, `y_infoBottom ≤ 135 mm` on Form B) and `y ≤ 277 mm`; overflowing input/wrapping rejected/capped with German notice.

## REQ-010: Text Area Core Structure and Vertical Spacing

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** `Textfeld` (`165 mm`, left-aligned) SHALL render elements in the order and spacing below (`1` blank line = `1×` active `Textfeld` line height):

| Element / Transition                            | Rule                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------ |
| `Anschriftfeld`/`Informationsblock` → `Betreff` | `2` blank lines (default) or `3` (sensitive `Betreff` below fold/window) |
| `Betreff`                                       | Bold, no `"Betreff:"` prefix; wrappable                                  |
| `Betreff` → `Anrede`                            | `2` blank lines                                                          |
| `Anrede` → `Brieftext`                          | `1` blank line                                                           |
| Between `Brieftext` paragraphs                  | `1` blank line                                                           |
| `Brieftext` → `Grußformel`                      | `1` blank line                                                           |
| `Grußformel` → printed signer name              | `≥ 3` blank lines (handwritten signature space; more allowed)            |

- **Collapse:** Adjacent blank-line gaps and omitted elements collapse like CSS vertical margins, EXCEPT handwritten signature space always reserves `≥ 3` blank lines whenever `Grußformel` is present and handwritten signature space is active (counting toward `y ≤ 277 mm` even if signer name is empty).

## REQ-011: Small Viewport Notice

- **Traces to:** `[UC-001]`, `[VIS-004]`, `[VIS-101]`, `[CON-007]`
- **Statement:** Below `1024 px` width (load or resize), show a blocking German notice requiring `≥ 1024 px` desktop width while preserving in-memory state, and auto-dismiss at `≥ 1024 px`.

## REQ-012: Single-Page Vertical Capacity Guardrail

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[CON-007]`, `[DOM-009]`, `[DOM-023]`
- **Statement:** Single-page mode (`[VIS-101]`) SHALL enforce `y ≤ 277 mm` across `Informationsblock` and `Textfeld` (including reserved signature space below `Grußformel`), preventing overflow and showing a German notice.
- **Rules:** Reject/cap direct typing/pasting at maximum fitting text. Indirect expansion (`Informationsblock` growth or `Betreff` `2 → 3` spacing) SHALL NOT silently delete or truncate already-entered `Textfeld` content — prevent expansion and notify in German.

## REQ-013: Plain-Text Authoring and Input Normalization

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** `Anschriftfeld`, `Informationsblock`, and core `Textfeld` SHALL accept plain UTF-8 text only, stripping pasted rich formatting and disallowing inline styling.
- **Defaults & breaks:** `Datum` defaults to local today (`YYYY-MM-DD`, editable); `Grußformel` defaults to `"Mit freundlichen Grüßen"` (editable); `Unterschriftenblock` takes plain-text signer name. In `Brieftext`, single `\n` starts a new line and `≥ 1` blank lines collapse to `1` blank line (paragraph break).

## REQ-014: Consistent Bundled Sans-Serif Typeface

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[CON-005]`
- **Statement:** All letter text SHALL use one bundled proportional sans-serif Unicode typeface (`Regular` + `Bold`) identically in preview and print/Save-as-PDF, defaulting to `IBM Plex Sans` with zero external CDN requests.
- **Catalog:** When selectable, restrict to `{IBM Plex Sans, Source Sans 3, Libertinus Sans, Arimo, Noto Sans}` (one per letter), all covering German Latin + ISO/IEC 10646 punctuation and compatible with `AGPL-3.0-or-later`.

## REQ-015: Live A4 Letter Preview

- **Traces to:** `[UC-001]`, `[VIS-003]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[DOM-003]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** Display a live A4 (`210:297`) preview updating on edit, matching `Form B` layout, typography, `Falzmarken`, and `Lochmarke` (on by default in preview and print). Viewport resizing SHALL scale visually only, with zero text reflow or line-break changes vs. physical A4.

## REQ-016: Browser Print and Print-to-PDF Output

- **Traces to:** `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-010]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** Browser print SHALL output `1` A4 portrait page (`210 × 297 mm`, `@page { size: A4 portrait; margin: 0; }`) containing only the letter — excluding all UI chrome, warnings, preview aids, and controls — as crisp non-rasterized DOM/CSS vector text & marks with embedded bundled fonts at `100%` ("Actual Size") scale within `±0.5 mm`.
- **Save-as-PDF filename:** On `beforeprint` (UI button or `Ctrl+P`), temporarily set `document.title` and restore on `afterprint`. Sanitize `Betreff`: `ä/ö/ü/ß → ae/oe/ue/ss` (case-insensitive), NFKD strip remaining diacritics, lowercase, non-`[a-z0-9]` runs → `'_'`, trim `'_'`, cap `60` chars (re-trim trailing `'_'`). Compose:
  - date + slug → `<YYYY-MM-DD>_<slug>` (e.g., `2026-12-29_kuendigung_mietvertrag`),
  - date only → `<YYYY-MM-DD>_brief`, slug only → `<slug>`, neither → `brief`.
- **State:** Completing or canceling print SHALL NOT alter in-memory letter state.
