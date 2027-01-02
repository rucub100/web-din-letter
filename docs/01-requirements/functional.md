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
| `Briefkopf`               |  `0` |     `0` | `210` |   `45` | Reserved top band (empty in `[VIS-101]`; editable in `[VIS-102]`) |
| `Anschriftfeld`           | `20` |    `45` |  `85` |   `45` | `5 mm` left inset (`y = 45..90`)         |
| `Zusatz- und Vermerkzone` | `25` |    `45` |  `80` | `17.7` | Upper sub-zone (`y = 45.0..62.7`)        |
| `Anschriftzone`           | `25` |  `62.7` |  `80` | `27.3` | Lower sub-zone (`y = 62.7..90.0`)        |
| `Falzmarken` (upper)      |  `5` |   `105` |   `5` |      — | Hairline (`x = 5..10`)                   |
| `Lochmarke`               |  `5` | `148.5` |   `8` |      — | Vertical center (`x = 5..13`)            |
| `Falzmarken` (lower)      |  `5` |   `210` |   `5` |      — | Hairline (`x = 5..10`)                   |

**Relative / Dynamic Zones:**

- **`Informationsblock`:** `(125, 50)`, width `75 mm` (`10 mm` right margin); grows downward (`y_infoBottom = 50 + height`, may pass `90 mm`).
- **`Fußzeile`:** `x = 25`, width `165 mm`, bottom anchored at `y = 292 mm` (`5 mm` print margin); grows upward (empty in `[VIS-101]`; editable in `[VIS-102]`).
- **`Seitennummerierung`:** Omitted on single-page letters (`[VIS-101]`). Multi-page (`[VIS-102]`): `x = 25`, width `165 mm`, `1` blank line above `Fußzeile` (or centered top header on `Folgeseiten` in continuation-dot mode).
- **`Textfeld`:** `x = 25`, width `165 mm` (`20 mm` right margin). Starts `2` blank lines (default) or `3` (sensitive `Betreff` hidden below fold/window) at active `Textfeld` line height below `max(90 mm, y_infoBottom)`. Bottom `y ≤ 277 mm` (`20 mm` bottom margin) and `≥ 1` blank line above `Seitennummerierung` or `Fußzeile`, whichever is higher.

## REQ-006: Form A Page and Zone Geometry

- **Traces to:** `[VIS-003]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-002]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-010]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **Statement:** `Form A` on A4 (`210 × 297 mm`, `±0.5 mm`) follows Form B geometry except for the vertical deltas below (all `x`, widths, `Heftrand`, `Lochmarke`, `Fußzeile`, `Seitennummerierung`, and bottom rules unchanged):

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
- **Statement:** `Informationsblock` SHALL use the `Gestalteter Informationsblock [DOM-029]` layout — left-aligned within `75 mm` at `12 pt` (`≈ 4.23 mm`) line height, `8 pt` colon-terminated `Leitwort` labels and `10 pt` values on one line aligned to a shared _neue Fluchtlinie_ `≥ 1` space after the longest rendered label — restricting `[VIS-101]` (`mode: 'standard'`) to the canonical groups below (`mode: 'custom'` enabled in `[VIS-102]`):
  1. `Bezugszeichen`: _Ihr Zeichen:_, _Ihre Nachricht vom:_, _Unser Zeichen:_, _Unsere Nachricht vom:_
  2. `Kommunikationsangaben`: _Name:_, _Telefon:_, _Telefax:_, _E-Mail:_
  3. Date: _Datum:_
- **Rules:**
  - **Grouping:** `1` blank line between populated groups; empty fields/groups collapse without blank labels or extra blank lines.
  - **Date-only:** If _Datum_ is the sole populated field in standard mode, omit _Datum:_ and render the formatted date (ISO 8601 in `[VIS-101]`; active date/place format in `[VIS-102]`) right-aligned to `x_right = 190 mm` at `y_bottom = y_addressBottom` (`90 mm` Form B; `72 mm` Form A in `[VIS-102]`, keeping `Textfeld` `2`/`3` blank lines below) in active base font size. Any other populated field switches to the top-aligned `Informationsblock` from `y = 50 mm` (Form B) or `y = 32 mm` (Form A in `[VIS-102]`).
  - **Long values:** Shrink `10 pt → 8 pt` on one line; if still wider, wrap in the value column (breaking spaceless tokens) without exceeding `75 mm`.
  - **Dates:** ISO 8601 (`YYYY-MM-DD`, empty or valid calendar date only) for _Datum_, _Ihre Nachricht vom_, _Unsere Nachricht vom_ in `[VIS-101]` (extended with additional DIN 5008 formats in `[VIS-102]`).
  - **Height cap:** `≤ 85 mm` (`≈ 20` lines at `12 pt`, `y_infoBottom ≤ 135 mm` on Form B, `≤ 117 mm` on Form A) and `y ≤ 277 mm`; overflowing input/wrapping rejected/capped with German notice.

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
- **Statement:** Single-page mode (`[VIS-101]`) SHALL enforce `y ≤ 277 mm` across `Informationsblock` and `Textfeld` (including reserved signature space below `Grußformel`), preventing overflow and showing a German notice. (Superseded by automatic multi-page pagination in `[VIS-102]`.)
- **Rules:** Reject/cap direct typing/pasting at maximum fitting text. Indirect expansion (`Informationsblock` growth or `Betreff` `2 → 3` spacing) SHALL NOT silently delete or truncate already-entered `Textfeld` content — prevent expansion and notify in German.

## REQ-013: Plain-Text Authoring and Input Normalization

- **Traces to:** `[UC-001]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** `Anschriftfeld`, `Informationsblock`, and core `Textfeld` SHALL accept plain UTF-8 text only, stripping pasted rich formatting and disallowing inline styling in `[VIS-101]`–`[VIS-102]` (rich-text structures and inline formatting enabled for `Brieftext`/`Betreff` in `[VIS-103]`, while structured address and info fields remain plain text).
- **Defaults & breaks:** `Datum` defaults to local today (`YYYY-MM-DD`, editable); `Grußformel` defaults to `"Mit freundlichen Grüßen"` (editable); `Unterschriftenblock` takes plain-text signer name. In `Brieftext`, single `\n` starts a new line and `≥ 1` blank lines collapse to `1` blank line (paragraph break).

## REQ-014: Consistent Bundled Sans-Serif Typeface

- **Traces to:** `[UC-001]`, `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-004]`, `[CON-005]`
- **Statement:** All letter text SHALL use one bundled proportional sans-serif Unicode typeface (`Regular` + `Bold`; adding `Italic` and upstream `Bold Italic` in `[VIS-103]`) identically in preview and print/Save-as-PDF, defaulting to `IBM Plex Sans` with zero external CDN requests.
- **Catalog:** When selectable, restrict to `{IBM Plex Sans, Source Sans 3, Libertinus Sans, Arimo, Noto Sans}` (one per letter), all covering German Latin + ISO/IEC 10646 punctuation and compatible with `AGPL-3.0-or-later`.

## REQ-015: Live A4 Letter Preview

- **Traces to:** `[UC-001]`, `[VIS-003]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[DOM-003]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** Display a live A4 (`210:297`) preview updating on edit, matching `Form B` (`Form A` or `Form B` across `N` pages in `[VIS-102]`) layout, typography, `Falzmarken`, and `Lochmarke` (on by default in preview and print). Viewport resizing SHALL scale visually only, with zero text reflow or line-break changes vs. physical A4.

## REQ-016: Browser Print and Print-to-PDF Output

- **Traces to:** `[UC-002]`, `[VIS-003]`, `[VIS-101]`, `[CON-001]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-010]`, `[DOM-019]`, `[DOM-020]`
- **Statement:** Browser print SHALL output `1` A4 portrait page (`N` A4 portrait pages in `[VIS-102]`; envelope dimensions in `[VIS-103]` envelope mode; `210 × 297 mm`, `@page { size: A4 portrait; margin: 0; }`) containing only the document — excluding all UI chrome, warnings, preview aids, and controls — as crisp non-rasterized DOM/CSS vector text & marks with embedded bundled fonts at `100%` ("Actual Size") scale within `±0.5 mm`.
- **Save-as-PDF filename:** On `beforeprint` (UI button or `Ctrl+P`), temporarily set `document.title` and restore on `afterprint`. Sanitize `Betreff`: `ä/ö/ü/ß → ae/oe/ue/ss` (case-insensitive), NFKD strip remaining diacritics, lowercase, non-`[a-z0-9]` runs → `'_'`, trim `'_'`, cap `60` chars (re-trim trailing `'_'`). Compose:
  - date + slug → `<YYYY-MM-DD>_<slug>` (e.g., `2026-12-29_kuendigung_mietvertrag`),
  - date only → `<YYYY-MM-DD>_brief`, slug only → `<slug>`, neither → `brief`.
- **State:** Completing or canceling print SHALL NOT alter in-memory letter state.

## REQ-017: Workspace Shell — Slim Left Rail, Collapsible/Resizable Sidebar & Favicon

- **Traces to:** `[UC-003]`, `[VIS-102]`, `[CON-005]`, `[CON-007]`
- **Statement:** The system SHALL provide a fixed slim left navigation rail (`~52 px`) switching sidebar modes (`Brief`, `Layout & Stil`, `Vorlagen & Dateien`; and in `[VIS-103]` `Briefumschlag`, `DIN-Referenz`) plus bottom utility triggers (`Ctrl+K`, Shortcuts, Theme, Sidebar Collapse), a collapsible and horizontally resizable main sidebar, and a self-hosted bundled SVG/PNG app favicon.
- **Rules / Edge Cases:** `Brief` mode organizes authoring into 4 horizontal tabs (`Kopf / Fuß`, `Anschrift`, `Info`, `Text`). Sidebar resizing clamps within desktop-safe bounds (e.g., `320 px`–`560 px`) while keeping the preview canvas usable; collapsing hides the sidebar panel while retaining the left rail and full-width preview canvas. All icon and favicon paths MUST be relative with zero external requests.

## REQ-018: Floating Canvas Control Dock & Dedicated Canvas-Only Zoom

- **Traces to:** `[UC-003]`, `[UC-005]`, `[VIS-102]`, `[CON-003]`
- **Statement:** The system SHALL render a floating control dock over the preview canvas containing zoom controls (`-`, percentage, `+`, `Fit`), page navigation (`< x / y >` when page count `> 1`), a visual-overlays menu trigger, and the primary `Drucken / PDF` action; `Ctrl + Mouse Wheel` over the preview canvas SHALL zoom only the canvas (`50%`–`200%`) without scaling the sidebar or triggering native browser page zoom.
- **Rules / Edge Cases:** Zoom scales visually only (CSS transform/scale) with zero text reflow or line-break drift vs. physical A4. `Drucken / PDF` remains accessible when the sidebar is collapsed.

## REQ-019: Automatic Local Draft Persistence Across Page Reloads

- **Traces to:** `[UC-007]`, `[VIS-102]`, `[CON-001]`, `[CON-002]`
- **Statement:** The system SHALL automatically persist the active letter state and UI view preferences (theme, sidebar width/collapsed state, overlay flags) to local browser storage on edit and restore them automatically on page refresh.
- **Rules / Edge Cases:** Writes are debounced (`≤ 500 ms`); schema version is stored for safe forward migration; storage quota or unavailability errors surface a non-blocking German warning without crashing authoring or discarding in-memory edits.

## REQ-020: Interactive Preview Zone Click-to-Focus

- **Traces to:** `[UC-003]`, `[VIS-102]`, `[DOM-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-023]`, `[DOM-024]`
- **Statement:** Hovering an editable DIN 5008 zone on the preview canvas SHALL display a subtle non-printing highlight, and clicking it SHALL expand the sidebar (if collapsed), switch to `Brief`, activate the matching tab, and focus the corresponding form control.
- **Rules / Edge Cases:** Mapped zones: `Briefkopf`/`Fußzeile` → `Kopf / Fuß`; `Zusatz- und Vermerkzone`/`Anschriftzone` → `Anschrift`; `Informationsblock` → `Info`; `Betreff`/`Anrede`/`Brieftext`/`Unterschriftenblock`/`Anlagen`/`Verteiler`/`PS` → `Text`.

## REQ-021: Light and Dark UI Theme with A4 Paper Fidelity

- **Traces to:** `[UC-003]`, `[VIS-102]`
- **Statement:** The system SHALL support switchable Light and Dark UI themes (defaulting to OS `prefers-color-scheme` on first visit, overridable via rail toggle) while keeping the A4 letter sheet background white and ink colors print-accurate in both themes.
- **Rules / Edge Cases:** Only application chrome (rail, sidebar, dialogs, popovers, canvas backdrop) switches color tokens; print output is unaffected by the active UI theme.

## REQ-022: Print Marks & Non-Printing Visual Helper Overlays

- **Traces to:** `[UC-003]`, `[UC-004]`, `[VIS-102]`, `[CON-004]`, `[CON-008]`, `[DOM-005]`, `[DOM-019]`, `[DOM-020]`, `[DOM-038]`
- **Statement:** The system SHALL provide independent boolean toggles for (a) printable marks (`Falzmarken`, `Lochmarke`) and (b) non-printing preview overlays (`Briefumschlag-Sichtfenster` mask for `DL`/`C6/5`, DIN zone boundaries with labels/dimensions, and margin/type-area guides).
- **Rules / Edge Cases:** Non-printing overlays MUST be excluded from `@media print` output. The `DL`/`C6/5` envelope window mask aligns to `x = 20 mm` (`85 × 45 mm` DIN 5008 `Anschriftfeld` safe zone within the `90 × 45 mm` DIN 680 window), adapts vertically to `Form A` (`y = 27..72 mm`) vs. `Form B` (`y = 45..90 mm`), and visually flags content risking clipping or visibility across the upper fold line.

## REQ-023: Keyboard Shortcuts & Shortcut Help Dialog

- **Traces to:** `[UC-003]`, `[VIS-102]`, `[CON-007]`
- **Statement:** The system SHALL provide keyboard shortcuts for core navigation, view toggles, and actions (`Ctrl+K` command palette, `Ctrl+B` collapse sidebar, `Ctrl+P` print, `Ctrl+S` save `.json`, `Ctrl+0/+/-` canvas zoom, `?` open help dialog) and a searchable German shortcut reference modal.
- **Rules / Edge Cases:** Single-key shortcuts (such as `?`) MUST NOT fire when an input, textarea, select, or rich-text editor has focus; OS-aware modifier labels (`Strg` / `⌘`) are displayed in the help dialog.

## REQ-024: Global Command Palette

- **Traces to:** `[UC-003]`, `[VIS-102]`, `[CON-007]`
- **Statement:** Pressing `Ctrl+K` (or clicking the rail trigger) SHALL open a fuzzy-searchable German command palette providing keyboard-driven execution of workspace navigation, Form A/B switching, theme/overlay toggles, template loading, save/load, print, and (in `[VIS-103]`) special-character and special-data insertion.
- **Rules / Edge Cases:** Closes on `Esc` or outside click and restores focus to the prior element when dismissed without navigation.

## REQ-025: Letter Form Selection (Form A / Form B) with Envelope Hints

- **Traces to:** `[UC-004]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-002]`, `[DOM-003]`, `[DOM-019]`, `[DOM-038]`
- **Statement:** Users SHALL be able to switch any letter between `Form A` (`27 mm` header, fold marks `87 / 192 mm`) and `Form B` (`45 mm` header, fold marks `105 / 210 mm`, default) in `Layout & Stil`, displaying German compatibility hints for DIN 678-1 envelopes (`Form B` fits `DL`, `C6/5`, `C5`, and `C4` window envelopes; `Form A` is intended primarily for `DL` and `C6/5` because its raised address zone can misalign with `C5`/`C4` windows).
- **Rules / Edge Cases:** Switching forms preserves all letter content and immediately recalculates Form A or Form B page coordinates within `±0.5 mm`.

## REQ-026: Private Letter vs. Business Letter Mode

- **Traces to:** `[UC-004]`, `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-004]`, `[DOM-009]`, `[DOM-017]`, `[DOM-024]`, `[DOM-031]`, `[DOM-032]`
- **Statement:** The system SHALL provide a `Privatbrief` vs. `Geschäftsbrief` letter-type switch that adapts visible UI defaults: `Privatbrief` simplifies `Kopf / Fuß` (hides commercial `Geschäftsangaben` footer by default) and offers compact `Ort, Datum` placement; `Geschäftsbrief` enables full business header, `Informationsblock`, and multi-column `Fußzeile`.
- **Rules / Edge Cases:** Switching letter type preserves entered data in memory (hiding rather than deleting business fields) so toggling back is lossless.

## REQ-027: Multi-Page Letter Flow & Follow-Up Page Geometry

- **Traces to:** `[UC-005]`, `[VIS-102]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-018]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-035]`
- **Statement:** When `Textfeld` exceeds page 1 vertical capacity (`y > 277 mm` or above `Seitennummerierung`/`Fußzeile`), the system SHALL automatically paginate content across `N` A4 portrait pages (`210 × 297 mm`), applying `25 mm` left (`Heftrand`), `20 mm` right, `20 mm` top (or `≥ 1` blank line below optional continuation header / top page number), and `20 mm` bottom margins on follow-up pages (`Folgeseiten`).
- **Rules / Edge Cases:** `Anschriftfeld`, `Informationsblock`, and `Falzmarken` appear on page 1 only (`Lochmarke` optional on follow-up pages); optional continuation header/footer repeats cleanly; `Grußformel` and reserved signature space avoid being orphaned alone from the preceding line; print output generates exact `N` A4 pages with zero blank trailing pages.

## REQ-028: Multi-Page Numbering Styles

- **Traces to:** `[UC-005]`, `[VIS-102]`, `[CON-004]`, `[CON-006]`, `[DOM-024]`, `[DOM-025]`, `[DOM-035]`
- **Statement:** On multi-page letters (`N ≥ 2`), the system SHALL support both DIN 5008:2020-03 page numbering styles, selectable in `Layout & Stil`:
  1. **`Seite x von y`:** Right-aligned in the bottom area (`x = 25..190 mm`), `≥ 1` blank line below `Textfeld` and `≥ 1` blank line above `Fußzeile`, shown on all pages (or optionally from page 2 onward).
  2. **`...` / `- x -`:** Continuation dots (`...`) right-aligned at the bottom of pages `1..N-1` (above `Fußzeile`, never on page `N`), paired with centered `- x -` (spaces around dash) at the top of pages `2..N` (`≥ 1` blank line above continued text).
- **Rules / Edge Cases:** Automatically omitted when `N = 1`.

## REQ-029: Typography, Line-Height, Alignment & Paragraph Spacing Controls

- **Traces to:** `[UC-004]`, `[VIS-102]`, `[CON-004]`, `[CON-006]`, `[DOM-008]`, `[DOM-010]`, `[DOM-023]`
- **Statement:** In `Layout & Stil`, the system SHALL allow selecting:
  - Typeface from the bundled catalog (`IBM Plex Sans`, `Source Sans 3`, `Libertinus Sans`, `Arimo`, `Noto Sans`),
  - Base font size from `{10 pt, 11 pt, 12 pt}`,
  - `Textfeld` line height from DIN-compliant presets (`≥ 130%`, e.g., `1.30`, `1.35`, `1.40`, `1.50`),
  - Text alignment: `Flattersatz` (left-aligned, default) or `Blocksatz` (justified, enabling `hyphens: auto` with `lang="de"` to prevent word-spacing rivers),
  - Default paragraph spacing (`1` blank line default for DIN 5008 compatibility, with optional reduced/custom global paragraph spacing in lines/`pt`),
  - `Betreff` bold toggle (on by default).
- **Rules / Edge Cases:** `Anschriftzone` remains capped at `min(base, 11 pt)` with fixed `4.55 mm` line height regardless of base font size or `Textfeld` line height.

## REQ-030: Header Templates (*Briefkopf*) & Business Footer (*Geschäftsangaben*)

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-006]`, `[DOM-004]`, `[DOM-017]`, `[DOM-023]`, `[DOM-024]`
- **Statement:** In `Brief → Kopf / Fuß`, the system SHALL support selectable simple `Briefkopf` templates (e.g., *Aus*, *Minimal rechts*, *Standard links*, *Zentriert*) constrained strictly within `Briefkopf` height (`27 mm` Form A / `45 mm` Form B) and the `5 mm` printable edge margin (`y ≥ 5 mm`, `x ∈ [5, 205]`), plus an optional `Fußzeile` (`x = 25 mm`, width `165 mm`, bottom anchored at `y = 292 mm`, `7–8 pt`) supporting 1–4 configurable columns for statutory business details (*Geschäftsangaben*: address, bank/IBAN, tax/VAT ID, *Handelsregister*, managing directors).
- **Rules / Edge Cases:** `Fußzeile` grows upward cleanly and dynamically reduces available `Textfeld` bottom boundary (`≥ 1` blank line gap above `Fußzeile` or `Seitennummerierung`); overflowing `Briefkopf` or `Fußzeile` content is capped with a German notice.

## REQ-031: Domestic Address (*Inlandsanschrift*) Formular Assembler vs. Freitext Mode

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-008]`, `[DOM-033]`
- **Statement:** `Brief → Anschrift` SHALL provide a toggle between **Formular** (guided part assembler) and **Freitext** (direct multi-line input) for `Anschriftzone`; in Formular mode, users SHALL assemble domestic German addresses from optional DIN 5008 / Deutsche Post parts (recipient type private/organization, company/authority, department, salutation `Herrn`/`Frau`/none, academic title, job/office title, name, `Ortsteilname`, street + house number, `Wohnungsnummer`/`Gebäude`, `Postfach`/`Packstation`, PLZ + city) and the system SHALL automatically order and format lines per DIN 5008 without blank lines.
- **Rules / Edge Cases:** `Ortsteilname` renders on its own line directly above street/house number; `Wohnungsnummer`/`Gebäude` appends after the house number separated by ` // ` (e.g., `Musterstraße 12 // Whg. 4`); male salutation uses accusative `Herrn`. Switching `Formular → Freitext` serializes assembled lines losslessly; switching `Freitext → Formular` warns if custom free-text lines cannot be parsed 1:1. Enforces the 6-line / `80 mm` cap of `Anschriftzone`.

## REQ-032: Smart Return Address (*Rücksendeangabe*) Auto-Shortening

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[DOM-006]`, `[DOM-007]`
- **Statement:** When `Rücksendeangabe` in `auto` mode exceeds `80 mm` width at `8 pt`, the system SHALL optionally apply standard German postal abbreviations (e.g., `Straße`/`straße` → `Str.`/`str.`, `Platz`/`platz` → `Pl.`/`pl.`, `Postfach` → `Postf.`, `Sankt` → `St.`, while preserving legal forms such as `GmbH & Co. KG`) before shrinking font size (`8 pt → 6 pt`).
- **Rules / Edge Cases:** Controlled by an on-by-default toggle (`Automatische Abkürzung`); shows a subtle indicator when shortening was applied; never mutates the underlying sender fields. If still `> 80 mm` after shortening, applies `8 pt → 6 pt` shrinking and existing overflow handling.

## REQ-033: International Address (*Auslandsanschrift*) Formatting

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-008]`, `[DOM-034]`
- **Statement:** Enabling `Auslandsanschrift` in `Anschrift` SHALL provide a destination country selector/input and render the destination locality line in uppercase in the destination country's postal format (without a country prefix such as `A-`, `F-`, or `CH-` before the postal code) followed immediately (zero blank lines) by the destination country name in German uppercase (e.g., `ÖSTERREICH`, `FRANKREICH`, `SCHWEIZ`) as the final line of `Anschriftzone` within the 6-line cap.
- **Rules / Edge Cases:** When `Auslandsanschrift` is active and domestic dot-date (`DD.MM.YYYY`) is selected, the system displays a non-blocking German DIN hint recommending ISO 8601 (`YYYY-MM-DD`) for international correspondence.

## REQ-034: Flexible Information Block (*Informationsblock*) — Custom Groups, Rows & DIN Icons

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-006]`, `[DOM-009]`, `[DOM-027]`, `[DOM-029]`, `[DOM-030]`
- **Statement:** `Brief → Info` SHALL extend `Informationsblock` with `mode: 'custom'` allowing users to add, reorder, rename, and remove custom `Leitwort`/value rows and custom groups (separated by `1` blank line), plus an optional toggle to display bundled monochrome DIN 5008 inline SVG icons (telephone, mobile, fax, email, web) alongside or in place of standard communication labels.
- **Rules / Edge Cases:** Preserves `75 mm` width, `8 pt` label / `10 pt` value *neue Fluchtlinie* alignment, `12 pt` line height, and `≤ 85 mm` height cap. Empty rows/groups collapse automatically.

## REQ-035: Permitted DIN 5008 Date Formats & *Ort, Datum* Rules

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-009]`, `[DOM-031]`
- **Statement:** The system SHALL support all DIN 5008:2020-03 permitted date formats (selectable globally for the letter, defaulting to `YYYY-MM-DD`):
  - **International numeric (recommended):** `YYYY-MM-DD` (e.g., `2027-01-02`),
  - **Domestic numeric (*Inland* only):** `DD.MM.YYYY` with mandatory leading zeros (e.g., `02.01.2027`, never `2.1.2027`),
  - **Alphanumeric:** `D. Monat YYYY` without leading zero on day (e.g., `2. Januar 2027`) and optional abbreviated month per DIN 5008 (`Jan.`, `Feb.`, `März`, `Apr.`, `Mai`, `Juni`, `Juli`, `Aug.`, `Sept.`, `Okt.`, `Nov.`, `Dez.` — no period/abbreviation on `März`, `Mai`, `Juni`, `Juli`).
- **Rules / Edge Cases (*Ort, Datum*):**
  - Per DIN 5008:2020-03, **place (`Ort`) is omitted** in `Informationsblock` when the sender's location is already stated in `Briefkopf` or `Rücksendeangabe`.
  - When `Ort` is explicitly enabled (in `Privatbrief` without letterhead or when writing from a differing location), render `<Ort>, <Datum>` (e.g., `Berlin, 2. Januar 2027` or `Berlin, 2027-01-02`) **without** `"den"` or `"am"`.
  - Provide an inline `?` info popover explaining these DIN 5008 rules in German.

## REQ-036: Text Area (*Textfeld*) Formular vs. Freitext Mode

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Statement:** `Brief → Text` SHALL provide a toggle between **Formular** (separate guided inputs for `Betreff`, `Anrede`, `Brieftext`, `Grußformel`, `Unterschriftenblock`, `Anlagen`, `Verteiler`, `PS`) and **Freitext** (single continuous editor for composing `Textfeld` directly while preserving DIN 5008 `165 mm` margins, typography, and pagination).
- **Rules / Edge Cases:** Switching `Formular → Freitext` serializes the populated `Textfeld` sections in DIN 5008 blank-line order losslessly; switching `Freitext → Formular` warns before discarding unmapped custom structure or maps recognizable sections cleanly without silent data loss.

## REQ-037: Multi-Signer Signature Block & Representation Prefixes

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[DOM-013]`, `[DOM-014]`
- **Statement:** `Unterschriftenblock` SHALL support `1..N` signers (arranged side-by-side in 2 columns when `2` signers, or stacked cleanly when `> 2`), optional company/organization line above the signature space, a toggle for handwritten signature space (`3..5` blank lines when enabled; omitted when disabled for unsigned electronic letters), and per-signer representation prefix (`i. A.`, `i. V.` with non-breaking/narrow space, or `ppa.` without space), printed full name, and optional function/title below.
- **Rules / Edge Cases:** Representation prefix placement SHALL be configurable between `aboveSignature` (above handwritten signature space) and `inline` (prefixed before printed name), applied uniformly across signers.

## REQ-038: Post-Signature Enclosures (*Anlagen*), Distribution (*Verteiler*) & Promotional Postscript (*Werbliche Elemente / PS*)

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-022]`, `[DOM-023]`
- **Statement:** Below `Unterschriftenblock`, `Brief → Text` SHALL provide collapsible optional blocks for:
  - **`Anlagenvermerk`:** Heading `Anlage` (1 item or bare notice) or `Anlagen` (`> 1` items; optionally bold — default on — and no colon) separated by `≥ 1` blank line from `Unterschriftenblock`, supporting either bare `Anlage`/`Anlagen` notice or line-by-line attachment listing,
  - **`Verteilvermerk`:** Heading `Verteiler` (optionally bold — default on — and no colon) separated by `≥ 1` blank line below `Anlagenvermerk` (or `Unterschriftenblock`), listing copy recipients,
  - **`Werbliche Elemente` (`PS`):** Optional postscript block (`PS` or `PS:`, never `P.S.`) separated by `≥ 1` blank line after closing/attachments.
- **Rules / Edge Cases:** Inactive/empty blocks render nothing and add zero blank lines.

## REQ-039: Domain Input Autocomplete & Salutation (*Anrede*) Templates

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-008]`, `[DOM-011]`, `[DOM-014]`
- **Statement:** The system SHALL provide offline, keyboard-accessible autocomplete suggestions and quick-select presets on domain fields:
  - `Anrede` (letter & address): standard templates (`Sehr geehrte Damen und Herren,`, `Sehr geehrte Frau …`, `Sehr geehrter Herr …`, gender-neutral `Guten Tag …`, plus user-configurable default `Anrede`),
  - *Akademische Grade* (`Dr.`, `Prof.`, `Prof. Dr.`, `Dipl.-Ing.`, `M. Sc.` with DIN spacing),
  - *Berufs- oder Amtsbezeichnungen* (`Rechtsanwältin`, `Steuerberater`, `Geschäftsführer`, etc.),
  - *Unternehmens-Rechtsformen* (Handelsregister prefixes/suffixes: `GmbH`, `UG (haftungsbeschränkt)`, `AG`, `GmbH & Co. KG`, `e. V.`, `GbR`, `OHG`, `KG`, `e. K.`),
  - *Unterschriftszusätze* (`i. A.`, `i. V.`, `ppa.`).
- **Rules / Edge Cases:** Users can always enter arbitrary custom values; suggestions never block free input.

## REQ-040: Contextual Field Micro-Helpers & DIN Zone Examples

- **Traces to:** `[UC-006]`, `[VIS-102]`, `[CON-004]`, `[CON-007]`
- **Statement:** Each major form group and non-trivial field SHALL provide a lightweight, non-intrusive micro-helper (`?` popover or subtle inline hint) showing concise German DIN 5008 guidance and clickable/copyable concrete examples (e.g., `Vermerkzone`, `Inlandsanschrift`, `Auslandsanschrift`, `Betreff`, `Anrede`, `Ort, Datum`, `Telefon`).

## REQ-041: Local Letter File Save & Load (`.json`)

- **Traces to:** `[UC-007]`, `[VIS-102]`, `[CON-001]`, `[CON-002]`
- **Statement:** In `Vorlagen & Dateien`, the system SHALL export the complete letter document (with explicit `schemaVersion`) as a UTF-8 `.json` download (using the same sanitized filename convention as Save-as-PDF) and import `.json` files via file picker or drag-and-drop with schema validation.
- **Rules / Edge Cases:** Unknown future schema versions or malformed JSON show an actionable German error without mutating active state; importing over a modified draft prompts for confirmation first.

## REQ-042: Built-In Public Letter Template Gallery

- **Traces to:** `[UC-007]`, `[VIS-102]`, `[CON-002]`, `[CON-004]`, `[CON-007]`, `[DOM-001]`
- **Statement:** `Vorlagen & Dateien` SHALL bundle searchable, categorized public DIN 5008 letter templates (e.g., *Kündigungen* — Strom/Mietvertrag/Abo; *Geschäftlich* — Rechnung/Mahnung/Angebot; *Bewerbung*; *Behörden & Ämter* — Widerspruch/Antrag) with clearly marked editable placeholders.
- **Rules / Edge Cases:** Loading a template onto a modified draft prompts for confirmation first; all templates are bundled statically with zero network requests.

## REQ-043: Rich-Text Body Block Structures

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-004]`, `[CON-006]`, `[DOM-012]`, `[DOM-021]`, `[DOM-023]`, `[DOM-036]`
- **Statement:** The `Brieftext` editor SHALL support DIN 5008-guarded block structures via a compact contextual toolbar and `/` slash menu:
  - Standard paragraphs (with optional per-paragraph spacing override, defaulting to `1` blank line),
  - Section headings and `Teilbetreff` (sub-subject lines within body),
  - `Freistehende Textzeile` (standalone single line separated by blank lines with no trailing period),
  - Unordered (`–` / `•`) and ordered (`1.`, `a)`) enumerations/lists with DIN hanging indents,
  - Block left indentation and centered blocks,
  - 2-column text blocks constrained within `165 mm` with DIN-safe gutter spacing.
- **Rules / Edge Cases:** Pasting external rich text sanitizes disallowed styles (arbitrary fonts, raw HTML, negative margins, unpermitted colors) into supported semantic blocks.

## REQ-044: Inline Emphasis & Enhanced Subject (*Betreff*) Formatting

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-004]`, `[DOM-010]`, `[DOM-012]`, `[DOM-023]`
- **Statement:** Inline formatting in `Brieftext` (and selectable accents in `Betreff`, plus basic emphasis in `Briefkopf`/`Fußzeile`) SHALL support **Bold** (*Fett*), *Italic* (*Kursiv*), **Uppercase** (*Großbuchstaben*), **Small Caps** (*Kapitälchen*, via OpenType `smcp` or metric-matched scaling), and subtle DIN *Hervorhebungen* (muted accent color or underline with a DIN hint discouraging excessive underlining).
- **Rules / Edge Cases:** `Betreff` continues to forbid a `"Betreff:"` prefix and trailing period (`!` and `?` remain allowed); bundled fonts in `[VIS-103]` SHALL include static `Italic` (and upstream `Bold Italic` where available) WOFF2 faces alongside `Regular` and `Bold`.

## REQ-045: Body Footnotes (*Fußnoten*)

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-004]`, `[CON-006]`, `[DOM-012]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-037]`
- **Statement:** Users SHALL be able to insert auto-numbered superscript footnotes (`1`, `2`, …) in `Brieftext` that render at the bottom of the referencing page (separated from body text by a short horizontal rule, `8–9 pt` font size, above `Seitennummerierung` and `Fußzeile`).
- **Rules / Edge Cases:** Footnote area height dynamically reserves vertical space on the same page so body text never collides with footnotes, page numbering, or `Fußzeile`.

## REQ-046: DIN 5008 Text and Numeric Tables

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-004]`, `[CON-006]`, `[DOM-012]`, `[DOM-023]`
- **Statement:** Users SHALL be able to insert and edit tables (`≤ 165 mm` total width) inside `Brieftext` supporting column types (`Text` left-aligned; `Zahlen`/currency right-aligned with tabular numerals `font-variant-numeric: tabular-nums`), header rows, DIN-compliant minimal borders, and multi-page row continuation (repeating header row across page breaks).
- **Rules / Edge Cases:** Column width clamping and cell wrapping prevent horizontal overflow beyond `165 mm`.

## REQ-047: Embedded Images in Header and Letter Body

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-002]`, `[CON-004]`, `[CON-006]`, `[DOM-004]`, `[DOM-012]`, `[DOM-023]`
- **Statement:** Users SHALL be able to embed local images (`PNG`, `JPEG`, sanitized `SVG`) as a `Briefkopf` logo (auto-scaled to stay strictly within `Briefkopf` height and `5 mm` edge margins) or as a body figure in `Brieftext` (width clamped to `≤ 165 mm`, optional left/center/right alignment and caption).
- **Rules / Edge Cases:** Images stay strictly local (embedded data URL / local storage and `.json` export) with zero external upload; uploaded SVGs MUST be sanitized against script/event-handler injection before rendering.

## REQ-048: DIN 5008 Special Characters Picker

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-001]`, `[CON-004]`, `[CON-007]`
- **Statement:** The editor toolbar and `Ctrl+K` palette SHALL include a categorized DIN 5008 special-character picker inserting exact ISO/IEC 10646 Unicode characters at the cursor, covering at minimum:
  - Soft hyphen / *Bedingter Trennstrich* (`U+00AD`),
  - Non-breaking hyphen / *Geschützter Bindestrich* (`U+2011`),
  - Non-breaking space / *Geschütztes Leerzeichen* (`U+00A0`) and narrow NBSP (`U+202F`),
  - Typographic apostrophe (`’` `U+2019`), German quotation marks (`„ “` `U+201E`/`U+201C`, `‚ ‘` `U+201A`/`U+2018`, `» «` `U+00BB`/`U+00AB`), en-dash/Bis-Strich (`–` `U+2013`), minus (`−` `U+2212`), multiplication (`×` `U+00D7`), ellipsis (`…` `U+2026`),
  - Genealogical symbols: born `*` (`U+002A`), died `†` (`U+2020`), married `⚭` (`U+26AD`), divorced `⚮` (`U+26AE`).
- **Rules / Edge Cases:** Invisible formatting characters (soft hyphen, NBSP, narrow NBSP, non-breaking hyphen) SHALL be visually indicated inside the editor when a non-printing formatting-marks toggle is enabled, and never printed as visible glyphs.

## REQ-049: Validated & Auto-Formatted Special Data Inserter

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-001]`, `[CON-004]`, `[CON-007]`
- **Statement:** The system SHALL provide a compact popover/dialog to validate and insert DIN 5008-formatted structured data at the cursor using non-breaking spaces (`U+00A0` / `U+202F`) to prevent awkward line wraps:
  - **IBAN:** Validates country length and ISO 7064 MOD-97-10 checksum; formats in 4-character groups (`DE89 3704 0044 0532 0130 00`),
  - **Currency (*Geldbeträge*):** Formats German decimal comma, thousands NBSP grouping (optional dot grouping for fraud-resistant monetary amounts), and post-amount currency symbol or ISO 4217 code in running text (`1 234,56 €`, `1 234,56 EUR`; optional pre-amount `EUR 1 234,56` for tables/banking),
  - **Physical Units (*Einheiten*):** Separates numeric value and SI/unit symbol with NBSP (`12 345 kWh`, `21,5 °C`, `50 %`),
  - **Geo Coordinates:** Validates latitude/longitude ranges and formats per DIN/ISO without spaces before angle symbols (`51° 20′ 15″ N, 6° 33′ 45″ E` using `U+00B0`, `U+2032`, `U+2033`, or decimal degrees `51,3375° N, 6,5625° E`).
- **Rules / Edge Cases:** Displays inline German validation feedback before insertion; never mutates existing user text without an explicit insert action.

## REQ-050: DIN 5008 Abbreviation Dictionary & Inline Micro-Suggestions

- **Traces to:** `[UC-008]`, `[VIS-103]`, `[CON-004]`, `[CON-007]`
- **Statement:** The system SHALL bundle an offline German DIN 5008 abbreviation dictionary (including multi-word abbreviations with narrow/non-breaking spaces such as `z. B.`, `u. a.`, `d. h.`, `u. Ä.`, and single-word abbreviations such as `bzw.`, `usw.`, `inkl.`, `zzgl.`) and offer non-intrusive inline micro-suggestions when common spacing/abbreviation errors are detected (e.g., `z.B.` → `z. B.` with NBSP/narrow NBSP).
- **Rules / Edge Cases:** Suggestions are dismissible and never auto-replace without explicit user action (or an opt-in auto-correct toggle).

## REQ-051: Envelope (*Briefhülle*) Authoring, Auto-Sync & Print Mode

- **Traces to:** `[UC-009]`, `[VIS-103]`, `[CON-004]`, `[CON-006]`, `[CON-008]`, `[DOM-005]`, `[DOM-007]`, `[DOM-038]`, `[DOM-039]`
- **Statement:** Selecting `Briefumschlag` in the left rail SHALL switch the canvas to an envelope preview supporting DIN 678-1 formats `DL (220 × 110 mm)`, `C6/5 (229 × 114 mm)`, `C5 (229 × 162 mm)`, and `C4 (229 × 324 mm)` in windowed (`Mit Sichtfenster`, DIN 680 format-specific window check — e.g., `90 × 45 mm` at `x = 20 mm`, `15 mm` from bottom for `DL`/`C6/5`, and DIN 680 top-referenced window positions for `C5`/`C4`) and non-windowed (`Ohne Sichtfenster`, direct print) variants, auto-synced with the active letter's sender, endorsements, and recipient data (with an option to detach sync) while reserving the DIN `Frankierzone` top-right.
- **Rules / Edge Cases:** Direct-print output sets `@page` to the selected envelope dimensions within `±0.5 mm` and excludes UI chrome and visual franking-zone helper boxes; windowed mode clearly indicates alignment-check preview unless direct printing is selected.

## REQ-052: Searchable DIN 5008 Reference & Copyable Cheat-Sheet Panel

- **Traces to:** `[UC-010]`, `[VIS-103]`, `[CON-004]`, `[CON-007]`
- **Statement:** Selecting `DIN-Referenz` in the left rail SHALL display a searchable offline reference panel organized into collapsible categories — **Zonen & Maße**, **Abkürzungen**, **Zonen-Beispiele**, **Sonderdaten-Formate** (IBAN, Telefon, Geldbeträge, Einheiten, Geo-Koordinaten), and **Ländercodes (ISO 3166)** — with one-click copy-to-clipboard (and optional insert into active field) buttons on every entry.
- **Rules / Edge Cases:** Opening `DIN-Referenz` preserves the active letter canvas and offers a quick toggle to show DIN zone overlays on the canvas for visual cross-referencing.
