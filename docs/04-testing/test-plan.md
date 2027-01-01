# Test Plan

> **DAG Rule:** `TC-XXX` — Primary: `[UC-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`, `[API-XXX]`/`[DAT-XXX]` | Allowed: `[DOM-XXX]`, `[CON-XXX]`, `[DES-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#04-testing)

## Test Strategy

- **Unit:** Node.js built-in test runner (`node:test` + `node:assert`) on native ES modules for pure letter rules and invariants, paired with `tsc --noEmit` for JSDoc static type checking.
- **Integration:** Playwright against a minimal built-in `node:http` static server verifying zone formatting, typography rules, overflow guards, and live state updates.
- **E2E / Visual:** Playwright across desktop browser engines verifying DIN 5008 `mm` geometry (`±0.5 mm`), visual regression (`toHaveScreenshot()`), Print-to-PDF inspection (`pdfjs-dist`), zero post-load network egress, small-viewport handling, and WCAG 2.1 AA authoring UI checks (`@axe-core/playwright` + keyboard navigation).
- **Manual / Exploratory:** Local static serving via the built-in `node:http` server; physical ISO 216 A4 printout at `100%` ("Actual Size") measured with a ruler (`±0.5 mm`) and checked inside a standard German DL / C6 window envelope; cross-browser print dialog and Save-as-PDF smoke checks (Chrome, Firefox, Edge, Safari).
- **Code Traceability:** Tag automated tests with `// verifies: [REQ-XXX], [TC-XXX]`.

---

## TC-001: New Letter Defaults, Normalization, Date Validation & Print Filename

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-001]`, `[REQ-003]`, `[REQ-004]`, `[REQ-009]`, `[REQ-013]`, `[REQ-014]`, `[REQ-016]`, `[DAT-001]`, `[DAT-002]`, `[DAT-003]`, `[CON-001]`, `[CON-004]`, `[CON-005]`
- **Level:** Unit
- **Given:** A new letter is initialized with a given local calendar date.
- **When:** The initial letter state is inspected, plain-text inputs containing mixed line endings, line breaks in single-line fields, multiple consecutive blank lines, and German/Unicode punctuation are normalized, ISO 8601 calendar-date inputs (valid dates, empty string, impossible dates like `'2026-02-30'` / `'2026-13-01'`, and non-ISO strings) are validated, Save-as-PDF filenames are generated across date/subject combinations, and geometry/font catalog invariants are checked.
- **Then:**
  - The letter uses `Form B [DOM-003]`, `IBM Plex Sans`, `11 pt` base font size, `130%` line height, enabled `Falzmarken [DOM-019]` and `Lochmarke [DOM-020]`, automatic `Rücksendeangabe [DOM-007]` with middle-dot delimiter, the given date in ISO 8601 (`YYYY-MM-DD`) format, and `"Mit freundlichen Grüßen"` as `Grußformel [DOM-013]`.
  - Line endings normalize consistently, single-line fields strip line breaks, consecutive blank lines in `Brieftext [DOM-012]` collapse to a single blank line with leading/trailing blank lines ignored, and all ISO/IEC 10646 UTF-8 characters are preserved.
  - Date validation accepts only `''` or valid ISO 8601 calendar dates (`YYYY-MM-DD`), rejecting impossible calendar dates and non-ISO strings.
  - Print filename generation transliterates German `ä/ö/ü/ß` → `ae/oe/ue/ss`, strips remaining diacritics via NFKD, lowercases, collapses/trims non-`[a-z0-9]` runs to `'_'`, caps slugs at `60` characters, and composes `<YYYY-MM-DD>_<slug>`, `<YYYY-MM-DD>_brief` (empty/symbol-only subject), `<slug>` (empty date with non-empty slug), or `brief` (both empty).
  - Derived geometry invariants hold (`5 × 10 pt ≤ 17.7 mm`, `6 × 4.55 mm = 27.3 mm`, `165 mm` text width, `85 mm` information-block cap, and `5 mm` printable edge clearance for all marks), and every bundled font binary and SIL OFL 1.1 license referenced in `[DAT-003]` exists at its relative path.

## TC-002: Form B Page, Zone & Mark Geometry Fidelity

- **Traces to:** `[UC-001]`, `[REQ-004]`, `[REQ-005]`, `[REQ-015]`, `[DAT-002]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-025]`, `[CON-003]`, `[CON-004]`, `[CON-006]`
- **Level:** E2E
- **Preconditions:** Application is open on a desktop viewport (`≥ 1024 px`).
- **Given:** A letter containing `Anschriftfeld [DOM-005]`, `Informationsblock [DOM-009]`, and `Textfeld [DOM-023]` content.
- **When:** The rendered A4 letter layout is measured in millimeters across both a sparse `Informationsblock [DOM-009]` (`y_infoBottom ≤ 90 mm`) and a tall `Informationsblock [DOM-009]` (`y_infoBottom > 90 mm`), as well as both default (`2` blank lines) and sensitive (`3` blank lines) spacing above `Betreff [DOM-010]`.
- **Then:** Every page, zone, and mark coordinate and dimension matches `Form B [DOM-003]` within `±0.5 mm`:
  - Page: `210 mm × 297 mm`; `Briefkopf [DOM-004]`: `x = 0`, `y = 0`, `210 mm × 45 mm`; `Seitennummerierung [DOM-025]` is omitted on single-page letters.
  - `Anschriftfeld [DOM-005]`: `x = 20 mm`, `y = 45 mm`, `85 mm × 45 mm`; `Zusatz- und Vermerkzone [DOM-006]`: `x = 25 mm`, `y = 45 mm`, `80 mm × 17.7 mm`; `Anschriftzone [DOM-008]`: `x = 25 mm`, `y = 62.7 mm`, `80 mm × 27.3 mm`.
  - `Informationsblock [DOM-009]`: `x = 125 mm`, `y = 50 mm`, width `75 mm`.
  - `Falzmarken [DOM-019]`: `x = 5..10 mm` at `y = 105 mm` and `y = 210 mm`; `Lochmarke [DOM-020]`: `x = 5..13 mm` at `y = 148.5 mm`.
  - `Textfeld [DOM-023]`: `x = 25 mm`, width `165 mm`, anchored `2` (or `3` when sensitive) blank lines below `y = 90 mm` when `Informationsblock [DOM-009]` is sparse and pushed dynamically below `y_infoBottom` when `Informationsblock [DOM-009]` extends past `90 mm`.

## TC-003: Endorsement Zone Typography, Return Address & Overflow Guard

- **Traces to:** `[UC-001]`, `[REQ-007]`, `[DAT-001]`, `[DAT-002]`, `[DOM-006]`, `[DOM-007]`, `[CON-007]`
- **Level:** Integration
- **Given:** An active letter in the authoring workspace.
- **When:** The user switches `Rücksendeangabe [DOM-007]` between disabled, automatic (middle dot and comma delimiters), and custom single-line text, enters return addresses exceeding `80 mm` at `8 pt` and still exceeding `80 mm` at `6 pt` (both in custom mode and via long sender details in auto mode), and enters long/multi-line postal endorsements wrapping within `80 mm` up to and beyond `5` rendered visual lines total.
- **Then:**
  - `Zusatz- und Vermerkzone [DOM-006]` renders left-aligned and bottom-aligned within `80 mm × 17.7 mm` at `8 pt` font size and `10 pt` line height.
  - Automatic mode composes non-empty sender fields with `' · '` or `', '` on `1` single line above endorsements, and renders no line when sender fields are empty.
  - An overlong return address scales down as far as `6 pt` to remain on a single line; if it still exceeds `80 mm` at `6 pt`, custom mode rejects/caps additional input with a German notice, while auto mode does not block sender editing, warns in German, and cleanly clips within `80 mm`.
  - Long endorsement lines wrap within `80 mm` and count rendered visual lines toward the `5`-line cap (`≤ 4` visual lines when a return address is shown); input exceeding `5` rendered visual lines is rejected/capped with a German notice, and no content overflows into `Briefkopf [DOM-004]` or `Anschriftzone [DOM-008]`.

## TC-004: Recipient Address Zone Typography, Line Order & Capacity Guard

- **Traces to:** `[UC-001]`, `[REQ-008]`, `[DAT-001]`, `[DAT-002]`, `[DOM-008]`, `[CON-007]`
- **Level:** Integration
- **Given:** An active letter in the authoring workspace.
- **When:** The user enters domestic recipient address details (`addresseeLines` including blank lines, `streetOrPoBox`, `postalCode`, `city`) including long lines wrapping within `80 mm`, and attempts to push total rendered visual lines past `6`.
- **Then:**
  - `Anschriftzone [DOM-008]` renders left-aligned and top-aligned within `80 mm × 27.3 mm` at the active base font size capped at `11 pt` and a fixed `4.55 mm` line height.
  - Non-empty address lines appear strictly in DIN 5008 order with zero blank lines between lines (including between street and postal code/city).
  - Long lines wrap within `80 mm` and count rendered visual lines toward the `6`-line cap; input pushing rendered visual lines past `6` is rejected/capped with a German capacity notice, and content never overflows outside `Anschriftzone [DOM-008]`.

## TC-005: Information Block Grouping, Alignment, Long-Value Handling & Height Cap

- **Traces to:** `[UC-001]`, `[REQ-009]`, `[REQ-013]`, `[DAT-001]`, `[DAT-002]`, `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-029]`, `[DOM-030]`, `[CON-007]`
- **Level:** Integration
- **Given:** An active letter with the canonical `Informationsblock [DOM-009]` fields rendered in the `Gestalteter Informationsblock [DOM-029]` layout.
- **When:** The user populates subsets of `Bezugszeichen [DOM-026]`, `Kommunikationsangaben [DOM-027]`, and *Datum* (testing valid ISO 8601 dates and cleared/empty dates via the native date controls), enters a long spaceless value (e.g., long email address) exceeding the value column at `10 pt` and `8 pt`, and enters heavily wrapped values that would push the block past `85 mm`.
- **Then:**
  - When *Datum* is the sole populated field, it renders without a *Datum:* `Leitwort [DOM-030]` in the active base font size, right-aligned to the `Textfeld [DOM-023]` right margin (`x_right = 190 mm`) at `y_bottom = 90 mm` (`2` blank lines above `Betreff [DOM-010]`); once any `Bezugszeichen [DOM-026]` or `Kommunikationsangaben [DOM-027]` field is populated, the full `Informationsblock [DOM-009]` layout renders from `y = 50 mm`.
  - Populated groups render in canonical order (`Bezugszeichen` → `Kommunikationsangaben` → *Datum*) separated by `1` blank line; empty fields and empty groups collapse without blank labels or extra blank lines.
  - `8 pt` colon-terminated German `Leitwort [DOM-030]` labels (e.g., *Ihr Zeichen:*, *Name:*, *Datum:*) and `10 pt` values share a `12 pt` line height and align to a common secondary alignment line (*neue Fluchtlinie*) at least one whitespace after the longest rendered label.
  - Populated dates render strictly in ISO 8601 (`YYYY-MM-DD`) format, and cleared dates (including keyboard-cleared date controls) update the model and omit their row.
  - Overlong values scale down as far as `8 pt` to fit on one line, then wrap within the value column without exceeding the `75 mm` block width.
  - Input that would push total block height past `85 mm` is rejected/capped with a German capacity notice, and block height never exceeds `85 mm`.

## TC-006: Text Area Core Structure, Vertical Spacing & Plain-Text Paste

- **Traces to:** `[UC-001]`, `[REQ-001]`, `[REQ-003]`, `[REQ-010]`, `[REQ-013]`, `[DAT-001]`, `[DAT-002]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]`
- **Level:** Integration
- **Given:** An active letter in the authoring workspace.
- **When:** The user enters a multi-line wrapped `Betreff [DOM-010]`, `Anrede [DOM-011]`, multi-paragraph `Brieftext [DOM-012]` (including pasting rich formatted text with extra blank lines), `Grußformel [DOM-013]`, and a printed signer name, and also clears optional elements (including clearing the printed signer name while keeping `Grußformel [DOM-013]`) to test collapsing.
- **Then:**
  - `Textfeld [DOM-023]` renders left-aligned at `11 pt` with `130%` (`14.3 pt`) line height in the order: bold `Betreff [DOM-010]` (wrapping cleanly across lines without a `"Betreff:"` prefix) → `2` blank lines below its last line → `Anrede [DOM-011]` → `1` blank line → `Brieftext [DOM-012]` (`1` blank line between paragraphs) → `1` blank line → `Grußformel [DOM-013]` → at least `3` blank lines → printed signer name.
  - Pasted rich formatting is stripped to plain UTF-8 text with no manual inline styling, and multiple consecutive blank lines collapse to `1` blank line.
  - Omitted optional elements collapse adjacent vertical gaps without stacking empty space, while handwritten signature space after `Grußformel [DOM-013]` always reserves at least `3` blank lines even when the printed signer name is empty.

## TC-007: Single-Page Vertical Capacity Guardrail (Direct, Indirect & Recovery)

- **Traces to:** `[UC-001]`, `[REQ-010]`, `[REQ-012]`, `[DAT-002]`, `[DOM-009]`, `[DOM-023]`, `[CON-007]`
- **Level:** E2E
- **Given:** A letter whose `Textfeld [DOM-023]` content (including reserved `3`-line handwritten signature space below `Grußformel [DOM-013]`, even when the printed signer name is empty) is filled close to the single-page bottom boundary (`y = 277 mm`).
- **When:**
  1. The user types or pastes additional text into `Brieftext [DOM-012]` that would push content past `y = 277 mm`.
  2. With `Textfeld [DOM-023]` near capacity, the user attempts to expand `Informationsblock [DOM-009]` or increase the spacing above `Betreff [DOM-010]` from `2` to `3` blank lines so that `Textfeld [DOM-023]` would be pushed past `y = 277 mm`.
  3. After hitting the limit, the user deletes text to free vertical space and enters new text.
- **Then:**
  - In case 1, overflowing input is rejected or capped at the maximum fitting text so content (including reserved signature space) stays within `y ≤ 277 mm`, and a visible German notice informs the user that the single-page limit has been reached.
  - In case 2, the layout expansion is prevented, already-entered `Textfeld [DOM-023]` content remains completely intact with zero silent truncation or deletion, content stays within `y ≤ 277 mm`, and the user is notified in German.
  - In case 3, once vertical space is freed, the capacity notice clears and further fitting input is accepted normally.

## TC-008: Live A4 Preview Scale Invariance, Visual Fidelity & Bundled Typeface

- **Traces to:** `[UC-001]`, `[REQ-014]`, `[REQ-015]`, `[DAT-003]`, `[NFR-001]`, `[CON-001]`
- **Level:** Visual
- **Given:** A letter containing multi-line `Betreff [DOM-010]` and `Brieftext [DOM-012]` with German umlauts, `ß`, and ISO/IEC 10646 typographic punctuation (`„…“`, `–`, `·`).
- **When:** The user edits fields and resizes the desktop viewport across supported desktop widths (`1024 px`, `1280 px`, `1680 px`).
- **Then:**
  - The preview updates automatically on each edit and preserves an exact ISO 216 A4 (`210:297`) aspect ratio.
  - Text line breaks remain identical across all desktop viewport widths (visual scaling only, zero reflow).
  - All letter text renders in the bundled `IBM Plex Sans` typeface (regular and bold weights) with visually accurate layout, marks, and typography matching the visual baseline.

## TC-009: Small Viewport Blocking Notice & State Preservation

- **Traces to:** `[UC-001]`, `[REQ-011]`, `[NFR-001]`, `[CON-007]`, `[DES-002]`
- **Level:** E2E
- **Given:** A user opens the application on a narrow viewport (`< 1024 px`), and separately enters letter content on a desktop viewport (`≥ 1024 px`).
- **When:** The viewport is narrower than `1024 px` (initial load or resize) and is then widened to at least `1024 px`.
- **Then:**
  - Below `1024 px`, a visible blocking German notice informs the user that a desktop viewport of at least `1024 px` width is required.
  - At `≥ 1024 px`, the notice disappears automatically and all previously entered letter content is preserved intact.

## TC-010: Browser Print & Print-to-PDF Output, Chrome Exclusion & Suggested Filename

- **Traces to:** `[UC-002]`, `[REQ-005]`, `[REQ-014]`, `[REQ-016]`, `[DAT-001]`, `[DAT-002]`, `[DAT-003]`, `[CON-001]`, `[CON-003]`, `[DES-002]`
- **Level:** E2E
- **Given:** A complete single-page letter with date `'2026-12-29'` and `Betreff [DOM-010]` `'Kündigung Mietvertrag'`, including a state where a capacity warning notice is visible in the authoring UI.
- **When:** The user initiates printing / Save-as-PDF (both via the `Drucken` action and browser-initiated `beforeprint`/`afterprint` events, and also tests canceling print, empty/symbol-only subject, empty date with subject, and empty date with empty subject).
- **Then:**
  - Output is exactly `1` ISO 216 A4 portrait page (`210 mm × 297 mm`) with zero outer print-page margins, rendering the letter, `Falzmarken [DOM-019]`, and `Lochmarke [DOM-020]` as vector text and graphics matching the preview.
  - All application UI chrome, warnings, interactive controls, and preview-only punch-hole aids are excluded from print output.
  - Saved PDF output contains selectable UTF-8 text and embedded `IBM Plex Sans` fonts.
  - The suggested Save-as-PDF filename follows the sanitization and fallback matrix (`2026-12-29_kuendigung_mietvertrag`, `2026-12-29_brief` when subject is empty/symbol-only, `kuendigung_mietvertrag` when date is empty with subject, and `brief` when both are empty), and the original page title is restored afterward.
  - Completing or canceling print leaves the in-memory letter state unchanged.

## TC-011: Local-First Privacy & Zero Post-Load Network Egress

- **Traces to:** `[UC-001]`, `[UC-002]`, `[NFR-002]`, `[REQ-014]`, `[REQ-016]`, `[DAT-003]`, `[CON-002]`
- **Level:** E2E
- **Given:** Network traffic is observed from initial application load onward.
- **When:** Initial static asset loading finishes, and the user composes a complete letter across all zones and triggers print.
- **Then:**
  - Initial load fetches only same-origin static assets (zero third-party font CDNs, analytics, or external hosts).
  - After initial static asset load, strictly `0` outbound network requests occur during authoring, live preview, and printing.

## TC-012: Authoring UI Accessibility (WCAG 2.1 AA) & Legal Compliance

- **Traces to:** `[UC-001]`, `[UC-002]`, `[NFR-003]`, `[CON-005]`, `[CON-007]`, `[DES-002]`
- **Level:** E2E
- **Given:** The application is open on a desktop viewport (`≥ 1024 px`).
- **When:** The authoring UI (excluding the DIN 5008 letter paper preview) is audited against WCAG 2.1 AA and operated exclusively via keyboard to author a letter and trigger print.
- **Then:**
  - The document language and all UI labels, controls, and notifications are in German.
  - The authoring UI passes WCAG 2.1 AA for text contrast, accessible form labels, and visible focus indicators.
  - A keyboard-only user can navigate all authoring sections, edit fields, and initiate printing without pointer input.
  - A visible link to the AGPL-3.0 Corresponding Source is present in the UI.

## TC-013: Physical Print Calibration & Cross-Browser Print Smoke Check

- **Traces to:** `[UC-002]`, `[REQ-005]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[NFR-001]`, `[CON-003]`, `[CON-004]`
- **Level:** Manual
- **Given:** A complete `Form B [DOM-003]` letter opened in current desktop Chrome, Firefox, Edge, and Safari.
- **When:** The letter is printed on ISO 216 A4 paper at `100%` ("Actual Size") scaling and saved via each browser's Save-as-PDF dialog.
- **Then:**
  - Physical ruler measurements of `Heftrand [DOM-018]` (`25 mm`), `Anschriftfeld [DOM-005]` (`y = 45..90 mm`), `Falzmarken [DOM-019]` (`y = 105 mm, 210 mm`), and `Lochmarke [DOM-020]` (`y = 148.5 mm`) fall within `±0.5 mm`.
  - When folded along `Falzmarken [DOM-019]` and placed in a standard German DL or C6 window envelope, `Zusatz- und Vermerkzone [DOM-006]` and `Anschriftzone [DOM-008]` align cleanly inside the envelope window while `Betreff [DOM-010]` stays hidden.
  - Save-as-PDF across all four browsers produces a single A4 page with embedded `IBM Plex Sans`, selectable UTF-8 text, and zero UI chrome or browser-injected headers/footers.
