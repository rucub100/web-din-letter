# NOW

**Updated:** 2027-01-02 · **Branch:** `main` · **Milestone:** `[VIS-101]` (M1 complete) → `[VIS-102]` (M2: Structured Multi-Page Letter & Refactored Workspace)  
**Phase:** M1 complete; M2 & M3 specifications (`VIS-102..103`, `DOM-031..039`, `CON-008`, `UC-003..010`, `REQ-017..052`, `NFR-004..006`, `DES-003..007`) and M2 data contracts (`DAT-001..005`) authored → M2 architecture (`ARC`), test plan (`TC-014+`), and vertical slices next

## Done (M1)

- Specs (`00-context`..`04-testing`), bundled static WOFF2 fonts (`src/fonts/`), and dev verification harness (`node:test`, Playwright, `tsc --noEmit`).
- `#12`–`#18`: Domain core (`src/letter/`, `src/store.js`), desktop shell + `< 1024 px` guard (`[TC-009]`), Form B A4 sheet + live preview (`[TC-002]`/`[TC-008]`), `Anschrift` tab (`[TC-003]`/`[TC-004]`), `Info` tab (`[TC-005]`), and `Text` tab (`[TC-006]`).
- Behavior-preserving SRP & deduplication refactor across `src/components/` (`dom.js`, `letter-element.js`, `form-fields.js`, `capacity-guard.js`), `src/letter/`, `src/styles/`, and `tests/` (`tests/e2e/helpers.js`).
- `#19`: Single-page vertical capacity guardrail (`y ≤ 277 mm`, `[REQ-012]`, `[TC-007]`) across `Textfeld` (direct typing/`Enter`/paste + `subjectTopBlankLines` `2 → 3`) and `Informationsblock` (indirect overflow protection + cross-tab recovery).
- `#20`: Browser print & Save-as-PDF output (`@media print`, `@page`, chrome/warning/aid exclusion, `beforeprint`/`afterprint` DIN 5008 suggested filename, `[REQ-016]`, `[TC-010]`).
- `#21`: Complete automated M1 verification suite across Chromium, Firefox, and WebKit — full `TC-002` Form B `mm` matrix, `TC-008` visual regression baselines + bundled `IBM Plex Sans` + zero-reflow checks, `TC-011` same-origin load + zero post-load network egress, `TC-012` WCAG 2.1 AA + keyboard-only authoring/print + German/AGPL compliance, and smoke test cleanup.

## Next

1. M2 architecture & verification prep: promote M1 `ARC` items to `As-Built`, extend `ARC-002` for M2 shell/storage/pagination, and add M2 `TC-014+` cases in `docs/04-testing/test-plan.md`.
2. Start `[VIS-102]` (M2) vertical slices (starting with workspace shell/favicon `#23`, local persistence, and `DAT-001` `v1 → v2` schema + `FORM_A_GEOMETRY`).
