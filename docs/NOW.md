# NOW

**Updated:** 2027-01-02 · **Branch:** `main` · **Milestone:** `[VIS-101]` (M1 complete) → `[VIS-102]` (M2: Structured Multi-Page Letter & Refactored Workspace)  
**Phase:** M1 complete; M2 & M3 specs (`VIS-102..103`, `DOM-031..039`, `CON-008`, `UC-003..010`, `REQ-017..052`, `NFR-004..006`, `DES-003..007`) plus M2 architecture (`ARC-001..002`), data contracts (`DAT-001..005`), and test plan (`TC-014..025`) complete → ready to define M2 GitHub issues & design assets

## Done (M1)

- Specs (`00-context`..`04-testing`), bundled static WOFF2 fonts (`src/fonts/`), and dev verification harness (`node:test`, Playwright, `tsc --noEmit`).
- `#12`–`#18`: Domain core (`src/letter/`, `src/store.js`), desktop shell + `< 1024 px` guard (`[TC-009]`), Form B A4 sheet + live preview (`[TC-002]`/`[TC-008]`), `Anschrift` tab (`[TC-003]`/`[TC-004]`), `Info` tab (`[TC-005]`), and `Text` tab (`[TC-006]`).
- Behavior-preserving SRP & deduplication refactor across `src/components/` (`dom.js`, `letter-element.js`, `form-fields.js`, `capacity-guard.js`), `src/letter/`, `src/styles/`, and `tests/` (`tests/e2e/helpers.js`).
- `#19`: Single-page vertical capacity guardrail (`y ≤ 277 mm`, `[REQ-012]`, `[TC-007]`) across `Textfeld` (direct typing/`Enter`/paste + `subjectTopBlankLines` `2 → 3`) and `Informationsblock` (indirect overflow protection + cross-tab recovery).
- `#20`: Browser print & Save-as-PDF output (`@media print`, `@page`, chrome/warning/aid exclusion, `beforeprint`/`afterprint` DIN 5008 suggested filename, `[REQ-016]`, `[TC-010]`).
- `#21`: Complete automated M1 verification suite across Chromium, Firefox, and WebKit — full `TC-002` Form B `mm` matrix, `TC-008` visual regression baselines + bundled `IBM Plex Sans` + zero-reflow checks, `TC-011` same-origin load + zero post-load network egress, `TC-012` WCAG 2.1 AA + keyboard-only authoring/print + German/AGPL compliance, and smoke test cleanup.

## Next

1. Define `[VIS-102]` (M2) GitHub `Task` (wireframes for `DES-003`/`DES-004`) and vertical-slice `Story` issues tracing to `UC-003..007`, `REQ-017..042`, `DAT-001..005`, and `TC-014..025`.
2. Start M2 implementation slices (domain core `v1 → v2` + Form A, local persistence, workspace shell/theme/favicon `#23`, multi-page pagination, advanced zones, templates & `.json` save/load).
