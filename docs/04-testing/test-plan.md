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
