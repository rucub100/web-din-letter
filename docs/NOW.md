# NOW

**Updated:** 2027-01-01 · **Branch:** `main` · **Milestone:** `[VIS-101]` (M1: Minimal Single-Page Letter)  
**Phase:** M1 authoring tabs complete (`#12..18`) → capacity guardrail (`#19`) next

## Done (M1)

- Specs (`00-context`..`04-testing`), bundled static WOFF2 fonts (`src/fonts/`), and dev verification harness (`node:test`, Playwright, `tsc --noEmit`).
- `#12`–`#18`: Domain core (`src/letter/`, `src/store.js`), desktop shell + `< 1024 px` guard (`[TC-009]`), Form B A4 sheet + live preview (`[TC-002]`/`[TC-008]`), `Anschrift` tab (`[TC-003]`/`[TC-004]`), `Info` tab (`[TC-005]`), and `Text` tab (`[TC-006]`).
- Behavior-preserving SRP & deduplication refactor across `src/components/` (`dom.js`, `letter-element.js`, `form-fields.js`, `capacity-guard.js`), `src/letter/`, `src/styles/`, and `tests/` (`tests/e2e/helpers.js`).

## Next

1. `#19` — Single-page vertical capacity guardrail (`y ≤ 277 mm`, `[REQ-012]`, `[TC-007]`).
2. `#20` — Browser print & Save-as-PDF with suggested filename (`[REQ-016]`, `[TC-010]`).
3. `#21` — Automated M1 verification suite (geometry matrix, visual baselines, privacy `[TC-011]`, WCAG 2.1 AA `[TC-012]`).
4. `#22` — Manual physical print calibration, 4-browser smoke check (`[TC-013]`), and `As-Built` doc promotion.
5. Post-M1: CI + GitHub Pages deployment (`[ARC-101]`), `#23` (self-hosted SVG favicon).
