# Test Plan

## Test Strategy

- **Unit:** `node:test` + `node:assert` on native ESM (`src/letter/`) + `tsc --noEmit` (JSDoc types).
- **Integration:** Playwright via `tests/server.js` (`node:http`) for zone formatting, typography, overflow guards, and live updates.
- **E2E / Visual:** Playwright across desktop engines for `±0.5 mm` geometry, `toHaveScreenshot()`, `pdfjs-dist` PDF checks, zero post-load egress, `< 1024 px` guard, and `@axe-core/playwright` + keyboard WCAG 2.1 AA.
- **Manual:** Physical A4 print at `100%` ("Actual Size") checked with ruler (`±0.5 mm`) and DL/C6 window envelope; Chrome, Firefox, Edge, Safari print/Save-as-PDF smoke checks.
- **Traceability:** Tag automated tests with `// verifies: [REQ-XXX], [TC-XXX]`.

---

## TC-001: New Letter Defaults, Normalization, Date Validation & Print Filename

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-001]`, `[REQ-003]`, `[REQ-004]`, `[REQ-009]`, `[REQ-013]`, `[REQ-014]`, `[REQ-016]`, `[DAT-001]`, `[DAT-002]`, `[DAT-003]`, `[CON-001]`, `[CON-004]`, `[CON-005]` · **Level:** Unit
- **When:** Initialize with a local ISO date; normalize mixed line endings, single-line breaks, consecutive blank lines, and Unicode punctuation; validate dates (`''`, valid ISO, `'2026-02-30'`, `'2026-13-01'`, non-ISO); generate filenames across all 4 date/subject cases; check geometry and font catalog invariants.
- **Then:** Defaults match `[DAT-001]`; normalization matches `[REQ-013]`/`[DAT-001]`; only `''` or valid ISO dates pass; filenames match `[REQ-016]`; `[DAT-002]` invariants hold (`5×10 pt ≤ 17.7 mm`, `6×4.55 = 27.3 mm`, `165 mm`, `85 mm`, `5 mm` edge clearance); all `[DAT-003]` WOFF2 and `OFL.txt` files exist.

## TC-002: Form B Page, Zone & Mark Geometry Fidelity

- **Traces to:** `[UC-001]`, `[REQ-004]`, `[REQ-005]`, `[REQ-015]`, `[DAT-002]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-025]`, `[CON-003]`, `[CON-004]`, `[CON-006]` · **Level:** E2E
- **When:** At `≥ 1024 px`, measure rendered `mm` geometry with sparse (`y_infoBottom ≤ 90 mm`) vs. tall (`> 90 mm`) `Informationsblock` and `2` vs. `3` blank lines above `Betreff`.
- **Then:** All coordinates, sizes, and marks match `[REQ-005]` within `±0.5 mm`, `Seitennummerierung` is omitted, and `Textfeld` shifts dynamically below `max(90 mm, y_infoBottom)`.

## TC-003: Endorsement Zone Typography, Return Address & Overflow Guard

- **Traces to:** `[UC-001]`, `[REQ-007]`, `[DAT-001]`, `[DAT-002]`, `[DOM-006]`, `[DOM-007]`, `[CON-007]` · **Level:** Integration
- **When:** Switch `Rücksendeangabe` across `off`, `auto` (`'·'`, `','`, empty sender), and `custom`; test widths `> 80 mm` at `8 pt` and `6 pt` (`custom` and `auto`); enter wrapping endorsements up to and past `5` visual lines (`≤ 4` with return address).
- **Then:** Layout, `8 → 6 pt` shrink, `custom` reject/cap vs. `auto` non-blocking German warning + clip, `5`-line guard + German notice, and zero overflow into neighbors match `[REQ-007]`.

## TC-004: Recipient Address Zone Typography, Line Order & Capacity Guard

- **Traces to:** `[UC-001]`, `[REQ-008]`, `[DAT-001]`, `[DAT-002]`, `[DOM-008]`, `[CON-007]` · **Level:** Integration
- **When:** Enter domestic `addresseeLines` (with blank lines), `streetOrPoBox`, `postalCode`, `city`, and long wrapping lines pushing past `6` visual lines.
- **Then:** Typography, strict DIN 5008 order (`[DAT-001]`), zero blank lines, `6`-visual-line cap with German notice, and zero overflow match `[REQ-008]`.

## TC-005: Information Block Grouping, Alignment, Long-Value Handling & Height Cap

- **Traces to:** `[UC-001]`, `[REQ-009]`, `[REQ-013]`, `[DAT-001]`, `[DAT-002]`, `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-029]`, `[DOM-030]`, `[CON-007]` · **Level:** Integration
- **When:** Populate subsets of `Bezugszeichen`, `Kommunikationsangaben`, and _Datum_ (valid ISO dates + cleared/keyboard-cleared `<input type="date">`); enter a long spaceless value (e.g., email) exceeding width at `10 pt` and `8 pt`; enter heavily wrapped values pushing past `85 mm`.
- **Then:** Date-only vs. full layout, canonical group order/collapse, _neue Fluchtlinie_, ISO date rendering/omission, `10 → 8 pt → wrap` within `75 mm`, and `85 mm` cap with German notice match `[REQ-009]`.

## TC-006: Text Area Core Structure, Vertical Spacing & Plain-Text Paste

- **Traces to:** `[UC-001]`, `[REQ-001]`, `[REQ-003]`, `[REQ-010]`, `[REQ-013]`, `[DAT-001]`, `[DAT-002]`, `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-023]` · **Level:** Integration
- **When:** Enter wrapped `Betreff`, `Anrede`, multi-paragraph `Brieftext` (including pasted rich text with extra blank lines), `Grußformel`, and signer name; clear optional elements including empty signer name with `Grußformel` present.
- **Then:** Order, typography, spacing, rich-text stripping, blank-line/gap collapse, and reserved `≥ 3`-line signature space with empty signer name match `[REQ-010]` and `[REQ-013]`.

## TC-007: Single-Page Vertical Capacity Guardrail (Direct, Indirect & Recovery)

- **Traces to:** `[UC-001]`, `[REQ-010]`, `[REQ-012]`, `[DAT-002]`, `[DOM-009]`, `[DOM-023]`, `[CON-007]` · **Level:** E2E
- **When:** Fill `Textfeld` (with reserved `3`-line signature space, including empty signer name) near `y = 277 mm`, then: (1) type/paste overflowing `Brieftext`; (2) expand `Informationsblock` or switch `Betreff` spacing `2 → 3`; (3) delete text and enter new fitting text.
- **Then:** (1) direct overflow rejected/capped with German notice; (2) indirect expansion prevented with zero silent truncation + German notice; (3) freeing space clears notice and accepts new text (`[REQ-012]`).

## TC-008: Live A4 Preview Scale Invariance, Visual Fidelity & Bundled Typeface

- **Traces to:** `[UC-001]`, `[REQ-014]`, `[REQ-015]`, `[DAT-003]`, `[NFR-001]`, `[CON-001]` · **Level:** Visual
- **When:** Enter multi-line `Betreff` and `Brieftext` with umlauts, `ß`, and punctuation (`„…“`, `–`, `·`); edit and resize across `1024`, `1280`, and `1680 px`.
- **Then:** Live updates, `210:297` ratio, identical line breaks (zero reflow), bundled `IBM Plex Sans` (`Regular`/`Bold`), and visual baselines match `[REQ-014]`/`[REQ-015]`.

## TC-009: Small Viewport Blocking Notice & State Preservation

- **Traces to:** `[UC-001]`, `[REQ-011]`, `[NFR-001]`, `[CON-007]`, `[DES-002]` · **Level:** E2E
- **When:** Load at `< 1024 px`, and also edit at `≥ 1024 px`, resize `< 1024 px`, then widen back `≥ 1024 px`.
- **Then:** Blocking German notice shows `< 1024 px`, auto-dismisses `≥ 1024 px`, and preserves all in-memory letter state (`[REQ-011]`).

## TC-010: Browser Print & Print-to-PDF Output, Chrome Exclusion & Suggested Filename

- **Traces to:** `[UC-002]`, `[REQ-005]`, `[REQ-014]`, `[REQ-016]`, `[DAT-001]`, `[DAT-002]`, `[DAT-003]`, `[CON-001]`, `[CON-003]`, `[DES-002]` · **Level:** E2E
- **When:** With letter (`'2026-12-29'`, `'Kündigung Mietvertrag'`) and an active UI warning, trigger print/PDF via `Drucken` and `beforeprint`/`afterprint`, cancel print, and test all 4 filename fallbacks (`2026-12-29_kuendigung_mietvertrag`, `2026-12-29_brief`, `kuendigung_mietvertrag`, `brief`).
- **Then:** Single A4 page, zero margins, vector text/marks, no UI chrome/warnings/punch-hole aids, selectable UTF-8 PDF with embedded `IBM Plex Sans`, restored `document.title`, and unchanged state (`[REQ-016]`).

## TC-011: Local-First Privacy & Zero Post-Load Network Egress

- **Traces to:** `[UC-001]`, `[UC-002]`, `[NFR-002]`, `[REQ-014]`, `[REQ-016]`, `[DAT-003]`, `[CON-002]` · **Level:** E2E
- **When:** Monitor network from initial load through full authoring, live preview, and printing.
- **Then:** Same-origin static assets only on load; strictly `0` outbound requests post-load (`[NFR-002]`).

## TC-012: Authoring UI Accessibility (WCAG 2.1 AA) & Legal Compliance

- **Traces to:** `[UC-001]`, `[UC-002]`, `[NFR-003]`, `[CON-005]`, `[CON-007]`, `[DES-002]` · **Level:** E2E
- **When:** At `≥ 1024 px`, audit authoring UI (excluding paper preview) for WCAG 2.1 AA and compose + print via keyboard only.
- **Then:** German UI/labels/notices (`[CON-007]`), WCAG 2.1 AA pass (`[NFR-003]`), and visible AGPL-3.0 Corresponding Source link (`[CON-005]`).

## TC-013: Physical Print Calibration & Cross-Browser Print Smoke Check

- **Traces to:** `[UC-002]`, `[REQ-005]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[NFR-001]`, `[CON-003]`, `[CON-004]` · **Level:** Manual
- **When:** Print a `Form B` letter at `100%` ("Actual Size") on A4 and Save-as-PDF in Chrome, Firefox, Edge, and Safari.
- **Then:** Ruler checks (`Heftrand` `25`, `Anschriftfeld` `y = 45..90`, `Falzmarken` `105`/`210`, `Lochmarke` `148.5 mm`) within `±0.5 mm`; folded in DL/C6 window envelope, address aligns cleanly with `Betreff` hidden; all 4 browsers produce 1-page A4 PDF with embedded `IBM Plex Sans`, selectable UTF-8, and no chrome/headers.

## TC-014: M2 Schema Migration, DIN Date/Address Formatting & Offline Preset Catalogs

- **Traces to:** `[UC-004]`, `[UC-006]`, `[UC-007]`, `[REQ-025]`, `[REQ-026]`, `[REQ-028]`, `[REQ-029]`, `[REQ-031]`, `[REQ-032]`, `[REQ-033]`, `[REQ-035]`, `[REQ-036]`, `[REQ-037]`, `[REQ-038]`, `[REQ-039]`, `[REQ-041]`, `[REQ-042]`, `[DAT-001]`, `[DAT-002]`, `[DAT-004]`, `[DAT-005]`, `[CON-001]`, `[CON-004]`, `[CON-007]` · **Level:** Unit
- **When:** Migrate valid M1 `v1` documents to `v2` and pass unknown future `schemaVersion > 2` or malformed payloads; test Form A/B constants (`[DAT-002]`); format dates across `iso`, `dmy` (leading zeros), `alphanumeric`, and `alphanumericShort` (verifying `März`/`Mai`/`Juni`/`Juli` unshortened and `Sept.`) with and without `Ort` (verifying absence of `"den"`); project domestic (`Ortsteilname`, `//` `unitLocator`, `Herrn`), international (uppercase locality without country prefix, German uppercase final country line), and `Formular ↔ Freitext` transitions; run return-address abbreviation rules; validate `WorkspacePreferences` clamping and frozen `[DAT-005]` registries.
- **Then:** All migrations, projections, formatting rules, clamping fallbacks, and pure-module invariants match `[DAT-001]`, `[DAT-002]`, `[DAT-004]`, and `[DAT-005]` with zero DOM dependencies and zero mutation of source fields.

## TC-015: Workspace Shell, Left Rail, Collapsible/Resizable Sidebar, Theme & Favicon

- **Traces to:** `[UC-003]`, `[REQ-017]`, `[REQ-021]`, `[NFR-001]`, `[NFR-006]`, `[DES-003]`, `[DES-005]`, `[DES-007]`, `[DAT-004]`, `[CON-002]`, `[CON-005]`, `[CON-007]` · **Level:** E2E
- **When:** At `≥ 1024 px`, switch left-rail modes (`Brief` 4 tabs, `Layout & Stil`, `Vorlagen & Dateien`), drag-resize the sidebar past min/max bounds, collapse and reopen the sidebar, toggle Light and Dark themes (plus OS `prefers-color-scheme` default), and inspect favicon asset loading.
- **Then:** Sidebar clamps to `320–560 px` and collapses cleanly while retaining the rail and full-width canvas; both Light and Dark themes pass WCAG 2.1 AA contrast (`[NFR-006]`) while keeping the A4 letter sheet white and print-accurate; favicon resolves from a relative self-hosted path with `0` external requests.

## TC-016: Floating Canvas Dock, Canvas-Only Zoom & Interactive Zone Click-to-Focus

- **Traces to:** `[UC-003]`, `[REQ-018]`, `[REQ-020]`, `[NFR-005]`, `[DES-003]`, `[DES-004]`, `[DAT-004]`, `[CON-003]` · **Level:** E2E
- **When:** Zoom the canvas via dock controls (`-`, `+`, `Fit`) and `Ctrl + Mouse Wheel` across `50%`–`200%`; collapse the sidebar and verify `Drucken / PDF` access; click each editable zone on the A4 preview (`Briefkopf`, `Fußzeile`, `Zusatz- und Vermerkzone`, `Anschriftzone`, `Informationsblock`, `Betreff`, `Brieftext`, `Unterschriftenblock`).
- **Then:** Zoom scales the canvas visually only (zero sidebar scaling, zero line-break drift vs. physical A4); clicking any preview zone expands a collapsed sidebar, activates `Brief` + the mapped tab, and moves keyboard focus to the corresponding input (`[REQ-018]`, `[REQ-020]`).

## TC-017: Print Marks Toggles & Non-Printing Visual Helper Overlays

- **Traces to:** `[UC-003]`, `[UC-004]`, `[REQ-016]`, `[REQ-022]`, `[DAT-002]`, `[DAT-004]`, `[DES-004]`, `[DOM-005]`, `[DOM-019]`, `[DOM-020]`, `[DOM-038]`, `[CON-004]`, `[CON-008]` · **Level:** E2E
- **When:** Toggle `Falzmarken`, `Lochmarke`, and non-printing overlays (`Briefumschlag-Sichtfenster`, DIN zone boundaries, margin guides) in both `Form A` and `Form B`, then generate browser print / PDF output.
- **Then:** `DL`/`C6/5` window mask aligns at `x = 20 mm`, `y = 27..72 mm` (Form A) and `y = 45..90 mm` (Form B) and flags clipped content; `@media print` / PDF honors print-mark toggles while strictly excluding all non-printing overlays (`[REQ-022]`).

## TC-018: Keyboard Shortcuts, Shortcut Help Dialog & Global Command Palette

- **Traces to:** `[UC-003]`, `[REQ-023]`, `[REQ-024]`, `[NFR-006]`, `[DAT-005]`, `[CON-007]` · **Level:** E2E
- **When:** Trigger `Ctrl+K` (fuzzy-search and execute navigation, Form A/B switch, theme/overlay toggles, template load, save, print), `Ctrl+B` (sidebar collapse), `Ctrl+0`/`+`/`-` (canvas zoom), and `?` (both outside and inside focused inputs/textareas), then dismiss modals with `Esc`.
- **Then:** Command palette and help modal operate completely via keyboard with focus trapping and prior-element focus restoration; single-key `?` never fires while editing text fields (`[REQ-023]`, `[REQ-024]`, `[NFR-006]`).

## TC-019: Form A / Form B Switching, Letter Type & Typography Controls

- **Traces to:** `[UC-004]`, `[REQ-002]`, `[REQ-003]`, `[REQ-006]`, `[REQ-014]`, `[REQ-025]`, `[REQ-026]`, `[REQ-029]`, `[DAT-001]`, `[DAT-002]`, `[DAT-003]`, `[DOM-002]`, `[DOM-003]`, `[DOM-031]`, `[DOM-032]`, `[CON-003]`, `[CON-004]`, `[CON-006]` · **Level:** E2E
- **When:** Switch `Form B ↔ Form A` with populated content; toggle `Privatbrief ↔ Geschäftsbrief` with populated business footer; cycle all 5 bundled typefaces, base font sizes `{10, 11, 12 pt}`, line-height presets (`≥ 1.3`), `Flattersatz`/`Blocksatz`, paragraph spacing, and `Betreff` bold toggle.
- **Then:** Form A coordinates (`Briefkopf 27`, `Anschriftfeld 27..72`, `Informationsblock 32`, `Falzmarken 87/192 mm`) match `[REQ-006]` within `±0.5 mm` with DIN envelope compatibility hints; toggling `Privatbrief ↔ Geschäftsbrief` is lossless; `Anschriftzone` stays capped at `min(base, 11 pt)` and `4.55 mm` line height; `Blocksatz` enables German hyphenation (`[REQ-025]`, `[REQ-026]`, `[REQ-029]`).

## TC-020: Multi-Page Flow, Follow-Up Geometry, Page Numbering & Multi-Page PDF Output

- **Traces to:** `[UC-005]`, `[REQ-016]`, `[REQ-027]`, `[REQ-028]`, `[NFR-005]`, `[DAT-001]`, `[DAT-002]`, `[DOM-018]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-035]`, `[CON-003]`, `[CON-004]`, `[CON-006]` · **Level:** E2E
- **When:** Author content spanning `1`, `2`, `3`, and `10` pages (including a closing block near a page boundary); switch between `Seite x von y` (page 1 on/off) and `...` / `- x -`; navigate pages via the floating dock; print / export PDF.
- **Then:** Follow-up pages (`Folgeseiten`) enforce `25/20/20/20 mm` margins, omit page-1-only zones/fold marks, prevent orphaned closing blocks, render exact page numbering (omitted for `N = 1`, `...` never on page `N`), produce exact `N` A4 portrait PDF pages with zero trailing blank pages, and stay responsive (`≤ 100 ms` preview updates, `[REQ-027]`, `[REQ-028]`, `[NFR-005]`).

## TC-021: Header Templates (*Briefkopf*) & Multi-Column Business Footer (*Geschäftsangaben*)

- **Traces to:** `[UC-006]`, `[REQ-030]`, `[DAT-001]`, `[DAT-002]`, `[DOM-004]`, `[DOM-017]`, `[DOM-023]`, `[DOM-024]`, `[CON-004]`, `[CON-006]` · **Level:** Integration
- **When:** Switch `Briefkopf` templates (`Aus`, `Minimal rechts`, `Standard links`, `Zentriert`) in Form A and Form B; populate `1`–`4` `Fußzeile` columns with `Geschäftsangaben` and test overflowing header/footer text.
- **Then:** `Briefkopf` stays strictly within `27 mm` (Form A) / `45 mm` (Form B) and `≥ 5 mm` edge margins; `Fußzeile` renders at `x = 25`, `W = 165 mm`, anchored at `y = 292 mm` (`7–8 pt`), dynamically lifts `Textfeld` bottom boundary (`≥ 1` blank line above `Seitennummerierung`/`Fußzeile`), and caps overflow with a German notice (`[REQ-030]`).

## TC-022: Advanced Domestic/International Address, Formular vs. Freitext & Smart Shortening

- **Traces to:** `[UC-006]`, `[REQ-007]`, `[REQ-008]`, `[REQ-031]`, `[REQ-032]`, `[REQ-033]`, `[DAT-001]`, `[DAT-005]`, `[DOM-007]`, `[DOM-008]`, `[DOM-033]`, `[DOM-034]`, `[CON-004]`, `[CON-007]` · **Level:** Integration
- **When:** Assemble a domestic address in `Formular` mode (`Herrn`, academic/job title, `Ortsteilname`, `street // Whg. 4`, PLZ/Ort), toggle `Formular → Freitext → Formular` (with and without edits); switch to `Auslandsanschrift` (including with `DD.MM.YYYY` date active); enter a long sender street name exceeding `80 mm` at `8 pt` with `Automatische Abkürzung` on vs. off.
- **Then:** Domestic DIN 5008 ordering (`//`, `Ortsteilname`), lossless `Formular → Freitext` serialization + divergence warning on switch-back, international uppercase locality + German uppercase country line + ISO date hint, and non-mutating return-address shortening before `8 → 6 pt` shrinking match `[REQ-031]`, `[REQ-032]`, and `[REQ-033]`.

## TC-023: Custom Information Block, DIN Icons, Date Formats & *Ort, Datum*

- **Traces to:** `[UC-006]`, `[REQ-009]`, `[REQ-034]`, `[REQ-035]`, `[DAT-001]`, `[DAT-005]`, `[DOM-009]`, `[DOM-027]`, `[DOM-029]`, `[DOM-030]`, `[DOM-031]`, `[CON-004]`, `[CON-007]` · **Level:** Integration
- **When:** Switch `Informationsblock` to `mode: 'custom'` and add, reorder, rename, clear, and delete rows/groups; toggle bundled DIN communication icons; cycle all 4 date formats; toggle `Ort` display in date-only and full modes on both Form A and Form B and open the inline `?` rule popover.
- **Then:** Custom groups keep `75 mm` width, *neue Fluchtlinie*, empty-row collapse, and `≤ 85 mm` height cap; DIN icons render via bundled inline SVGs; dates and `<Ort>, <Datum>` (never `"den"`) follow DIN 5008:2020-03 on Form A (`y = 32`/`72`) and Form B (`y = 50`/`90`) (`[REQ-034]`, `[REQ-035]`).

## TC-024: Text Area Formular/Freitext, Multi-Signer, *Anlagen*/*Verteiler*/*PS*, Autocomplete & Micro-Helpers

- **Traces to:** `[UC-006]`, `[REQ-010]`, `[REQ-036]`, `[REQ-037]`, `[REQ-038]`, `[REQ-039]`, `[REQ-040]`, `[NFR-006]`, `[DAT-001]`, `[DAT-005]`, `[DOM-011]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-022]`, `[DOM-023]`, `[CON-004]`, `[CON-007]` · **Level:** Integration
- **When:** Toggle `Textfeld` `Formular ↔ Freitext`; configure `1`, `2`, and `3` signers with `companyName`, `handwrittenSignature` on/off (`3..5` blank lines), and `prefixPosition` (`aboveSignature` vs. `inline`); populate and clear `Anlagen` (bare and list, bold on/off), `Verteiler`, and `PS`; test keyboard autocomplete on `Anrede`, academic/job titles, legal forms, and prefixes (plus free custom text); open contextual `?` micro-helpers.
- **Then:** Serialization, 2-column signer layout, DIN spacing (`i. A.`/`i. V.`/`ppa.`), optional bold headings without colons, zero blank gaps for empty blocks, non-blocking keyboard-accessible autocomplete, and German micro-helpers match `[REQ-036]`..`[REQ-040]`.

## TC-025: Local Auto-Persistence on Reload, `.json` Save/Load & Public Template Gallery

- **Traces to:** `[UC-007]`, `[REQ-019]`, `[REQ-041]`, `[REQ-042]`, `[NFR-002]`, `[NFR-004]`, `[DAT-001]`, `[DAT-004]`, `[DAT-005]`, `[DOM-001]`, `[CON-001]`, `[CON-002]`, `[CON-007]` · **Level:** E2E
- **When:** Edit letter fields and UI preferences (theme, zoom, overlays), reload the browser (and simulate unavailable storage); export `.json` and re-import valid `v1`/`v2`, corrupt JSON, and unknown future schema files onto a dirty draft; search and load bundled public templates.
- **Then:** Reload restores `100%` of letter state and UI preferences within `≤ 300 ms`; storage failure shows a non-blocking German warning; `.json` export excludes UI preferences and uses DIN filename conventions; overwrite prompts protect modified drafts; invalid imports show German errors without mutating state; template loads preserve UI preferences with `0` outbound network requests (`[REQ-019]`, `[REQ-041]`, `[REQ-042]`, `[NFR-002]`, `[NFR-004]`).
