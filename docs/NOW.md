# NOW

**Updated:** 2027-01-01 · **Branch:** `main` · **Milestone:** `[VIS-101]` (M1: Minimal Single-Page Letter)  
**Phase:** M1 implementation & automated verification suite (`#12..21`, `TC-001..012`) complete → manual print calibration & M1 release (`#22`) next

## Done (M1)

- Specs (`00-context`..`04-testing`), bundled static WOFF2 fonts (`src/fonts/`), and dev verification harness (`node:test`, Playwright, `tsc --noEmit`).
- `#12`–`#18`: Domain core (`src/letter/`, `src/store.js`), desktop shell + `< 1024 px` guard (`[TC-009]`), Form B A4 sheet + live preview (`[TC-002]`/`[TC-008]`), `Anschrift` tab (`[TC-003]`/`[TC-004]`), `Info` tab (`[TC-005]`), and `Text` tab (`[TC-006]`).
- Behavior-preserving SRP & deduplication refactor across `src/components/` (`dom.js`, `letter-element.js`, `form-fields.js`, `capacity-guard.js`), `src/letter/`, `src/styles/`, and `tests/` (`tests/e2e/helpers.js`).
- `#19`: Single-page vertical capacity guardrail (`y ≤ 277 mm`, `[REQ-012]`, `[TC-007]`) across `Textfeld` (direct typing/`Enter`/paste + `subjectTopBlankLines` `2 → 3`) and `Informationsblock` (indirect overflow protection + cross-tab recovery).
- `#20`: Browser print & Save-as-PDF output (`@media print`, `@page`, chrome/warning/aid exclusion, `beforeprint`/`afterprint` DIN 5008 suggested filename, `[REQ-016]`, `[TC-010]`).
- `#21`: Complete automated M1 verification suite across Chromium, Firefox, and WebKit — full `TC-002` Form B `mm` matrix, `TC-008` visual regression baselines + bundled `IBM Plex Sans` + zero-reflow checks, `TC-011` same-origin load + zero post-load network egress, `TC-012` WCAG 2.1 AA + keyboard-only authoring/print + German/AGPL compliance, and smoke test cleanup.

## Next

1. `#22` — Manual physical print calibration, 4-browser smoke check (`[TC-013]`), and `As-Built` doc promotion.
2. Post-M1: CI + GitHub Pages deployment (`[ARC-101]`), `#23` (self-hosted SVG favicon).
