# NOW

**Updated:** 2026-12-31  
**Branch:** `main`  
**Phase:** M1 implementation in progress (domain core complete → desktop UI shell next)  
**Active Milestone:** `[VIS-101]` — M1: Minimal Single-Page Letter

## Current State

- Done: `00-context` (`VIS`, `DOM`), `01-requirements` (`CON`, `UC`, `REQ`, `NFR`), `02-design` (`DES-001..002`), `03-architecture` (`ARC-001..002`, `ARC-101`, `ADR-001..004`, `DAT-001..003`), `04-testing` (`TC-001..013`).
- Bootstrapped dev-only verification stack (`package.json`, `jsconfig.json`, `playwright.config.js`, `tests/server.js`, smoke tests) and initial `src/` skeleton (`src/index.html`, `ARC-002` layout).
- Completed M1 foundation slice (`#12`): DOM-free `src/letter/` domain core (`types.js`, `model.js`, `geometry.js`, `fonts.js`, `normalize.js`, `print-filename.js`), `src/utils/` (`date.js`, `object.js`), `src/store.js` (`LetterStore` on native `EventTarget`), `src/styles/fonts.css`, and `[TC-001]` unit suites (`tests/unit/*.test.js`).

## Next Steps

1. Implement `#13` (desktop authoring shell, 3-tab navigation, AGPL source link & `< 1024 px` viewport guard + `[TC-009]`) and subsequent M1 UI, A4 sheet, guardrail, and print slices (`#14..22`).
2. After M1 is feature-complete: set up CI (`typecheck`, `test:unit`, `test:e2e`) and GitHub Pages static deployment (`[ARC-101]`).
3. Address `#23` (design and add self-hosted SVG favicon) when ready.

## Open Decisions

- **UI icons (TODO):** Evaluate whether to self-host an icon set (e.g., Google Material Symbols or inline SVGs, strictly self-hosted per `[NFR-002]` and license-compatible with `AGPL-3.0-or-later` per `[CON-005]`) for UI controls (print, step arrows, viewport warning); may warrant a spec / `ARC-001` update once decided.

## Recently Completed

- Implemented M1 foundation slice (`#12`): pure `src/letter/` domain modules (`[DAT-001..003]`, `[REQ-013]`, `[REQ-016]`), `src/utils/` (`formatLocalIsoDate`, `deepFreeze`), `src/store.js` (`EventTarget` immutable-snapshot store), `src/styles/fonts.css` (5 bundled static WOFF2 families), and `[TC-001]` `node:test` unit suites; synced `ARC-002` and `DAT-001`.

- Bootstrapped local dev/test harness and `src/` skeleton (`package.json`, `.gitignore`, `jsconfig.json`, `playwright.config.js`, `tests/server.js` serving `/web-din-letter/`, `src/index.html`, `ARC-002` folders, and unit/E2E smoke tests), and documented local dev setup in `README.md`.
- Completed pre-M1 spec readiness review and cross-reference reconciliation (`REQ-007..010`, `REQ-012`, `REQ-016`, `UC-001`, `DES-002`, `ARC-002`, `DAT-001`, `TC-001`, `TC-003..007`, `TC-010`): normative `85 mm` `Informationsblock` cap + overflow notices, visual-line wrapping & `6 pt` return-address overflow rules, deterministic Save-as-PDF filename sanitization + `beforeprint`/`afterprint` hook, reserved handwritten signature space when signer name is empty, native `<input type="date">` + unit date validation split, and aligned M1 UI scope.
- Finalized `04-testing/test-plan.md` (strategy aligned with `ADR-004` + strictly black-box `TC-001..013` covering all M1 requirements, boundary conditions, and recovery flows).
- Updated `ARC-002` (`03-architecture/overview.md`) with the dev-only verification layout (`tests/unit/`, `tests/e2e/`, `tests/server.js`, `package.json`, `playwright.config.js`).
- Accepted `ADR-004` (dev-only verification stack: `node:test`, Playwright with numeric `mm` geometry + `toHaveScreenshot()`, `pdfjs-dist`, `@axe-core/playwright`, `tsc --noEmit`, built-in `node:http` static server).
- Dropped `DAT-004` as unnecessary internal implementation detail (guardrail behavior and component ownership are already covered by `REQ-012` and `ARC-002`).

- Authored `03-architecture/contracts/form-b-geometry.md` (`DAT-002`: Form B geometry, duplex-ready margins, universal 5 mm printable margin, `informationBlock` height cap, continuation top margin, and typography constants) and `03-architecture/contracts/font-catalog.md` (`DAT-003`: bundled static WOFF2 font catalog).
- Authored `03-architecture/contracts/letter-model.md` (`DAT-001`: versioned `Letter` document schema with defaults and invariants) and aligned `REQ-007` and `REQ-013`.
- Selected and bundled the curated 5-font static WOFF2 catalog (`IBM Plex Sans` default + `Source Sans 3`, `Libertinus Sans`, `Arimo`, `Noto Sans`) with per-family `OFL.txt` licenses in `src/fonts/`, and updated `REQ-014`, `ARC-001..002`, and `ADR-001`.
- Aligned `ADR-001` with browser print / Save-as-PDF (`ADR-002`).
- Accepted `ADR-003` and updated `ARC-001` (vanilla ESM, Light-DOM Web Components, JSDoc) and `ARC-101` (GitHub Pages).
