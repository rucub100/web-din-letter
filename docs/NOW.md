# NOW

**Updated:** 2027-01-01  
**Branch:** `main`  
**Phase:** M1 implementation in progress (`Anschrift` tab complete → `Informationsblock` next)  
**Active Milestone:** `[VIS-101]` — M1: Minimal Single-Page Letter

## Current State

- Done: `00-context` (`VIS`, `DOM`), `01-requirements` (`CON`, `UC`, `REQ`, `NFR`), `02-design` (`DES-001..002`), `03-architecture` (`ARC-001..002`, `ARC-101`, `ADR-001..004`, `DAT-001..003`), `04-testing` (`TC-001..013`).
- Bootstrapped dev-only verification stack (`package.json`, `jsconfig.json`, `playwright.config.js`, `tests/server.js`, smoke tests) and initial `src/` skeleton (`src/index.html`, `ARC-002` layout).
- Completed M1 foundation slice (`#12`): DOM-free `src/letter/` domain core (`types.js`, `model.js`, `geometry.js`, `fonts.js`, `normalize.js`, `print-filename.js`), `src/utils/` (`date.js`, `object.js`), `src/store.js` (`LetterStore` on native `EventTarget`), `src/styles/fonts.css`, and `[TC-001]` unit suites (`tests/unit/*.test.js`).
- Completed M1 desktop UI shell (`#13`): reusable Light-DOM primitives (`src/components/icons.js`, `ui-button.js`, `ui-tabs.js`), `authoring-sidebar.js` (3-tab navigation, step footer, AGPL-3.0 link), `viewport-guard.js` (`< 1024 px` blocking notice preserving `LetterStore`), modular CSS (`app.css` → `tokens.css`, `base.css`, `primitives.css`, `forms.css`, `workspace.css`), `src/index.html` / `src/main.js`, and `[TC-009]` Playwright E2E spec (`tests/e2e/viewport-guard.spec.js`).
- Completed M1 Form B A4 sheet & scale-invariant preview (`#14`): `<letter-sheet>` Light-DOM component (`src/components/letter-sheet.js`), physical `mm`/`pt` `src/styles/letter-sheet.css`, vector SVG `Falzmarken`/`Lochmarke`, preview-only ISO 838 punch-hole aids, `ResizeObserver` zero-reflow scaling, and `[TC-002]`/`[TC-008]` Playwright E2E spec (`tests/e2e/form-b-geometry.spec.js`).
- Completed M1 `Anschrift` tab part 1 (`#15`): reusable Light-DOM form helpers (`src/components/form-controls.js`, `src/styles/forms.css`), atomic `Anschrift` components (`address-tab.js` composing `sender-section.js`, `return-address-field.js`, and `endorsements-field.js`), modular `<letter-sheet>` measurement & zone rendering (`sheet-measure.js`, `sheet-endorsement-zone.js`), live `DOM-006`/`DOM-007` bottom-aligned `8 pt`/`10 pt` rendering (`8 pt → 6 pt` single-line shrink & visual-line counting), `5`-line overflow guard with German live notices, and `[TC-003]` Playwright spec (`tests/e2e/endorsement-zone.spec.js`).
- Completed M1 `Anschrift` tab part 2 (`#16`): domestic `DOM-008` (`Anschriftzone`) inputs (`recipient-address-fields.js` composed inside `address-tab.js`), multi-line plain-text paste normalization (`form-controls.js`), `getRecipientAddressFontSizePt` & `parsePlainTextLines` pure helpers, modular `sheet-recipient-zone.js` rendering left- and top-aligned at `min(base, 11 pt)` / `4.55 mm` in strict DIN 5008 order with zero blank lines, cross-field `6`-visual-line capacity guard with German live notices, and `[TC-004]` Playwright spec (`tests/e2e/recipient-zone.spec.js`).

## Next Steps

1. Implement `#17` (`Informationsblock` in `Info` tab + `[TC-005]`) and subsequent M1 slices (`#18..22`).
2. After M1 is feature-complete: set up CI (`typecheck`, `test:unit`, `test:e2e`) and GitHub Pages static deployment (`[ARC-101]`).
3. Address `#23` (design and add self-hosted SVG favicon) when ready.

## Open Decisions

- None currently blocking M1 (UI icons resolved: minimal self-hosted inline SVGs in `src/components/icons.js`, recorded in `[ARC-001]`).

## Recently Completed

- Implemented `Anschrift` tab part 2 (`#16`): domestic `DOM-008` (`Anschriftzone`) inputs and unified cross-field `6`-visual-line capacity guard (`recipient-address-fields.js`), multi-line plain-text paste normalization (`form-controls.js`), pure `getRecipientAddressFontSizePt` and `parsePlainTextLines` helpers, live top-aligned `min(base, 11 pt)` / `4.55 mm` rendering (`sheet-recipient-zone.js`, `sheet-measure.js`, `letter-sheet.css`), `[TC-004]` Playwright integration suite across Chromium, Firefox, and WebKit, and `ARC-002` sync.

- Implemented `Anschrift` tab part 1 (`#15`): reusable `form-controls.js` and atomic Light-DOM components (`address-tab.js`, `sender-section.js`, `return-address-field.js`, `endorsements-field.js`), modular `<letter-sheet>` DOM fit/visual-line measurement (`sheet-measure.js`) and `DOM-006`/`DOM-007` rendering (`sheet-endorsement-zone.js`), `src/styles/forms.css`, `parseEndorsementsText`/`projectEndorsements` unit coverage, and `[TC-003]` Playwright integration suite across Chromium, Firefox, and WebKit.

- Implemented canonical Form B A4 sheet & scale-invariant live preview (`#14`), split `src/styles/app.css` into focused modular stylesheets (`tokens.css`, `base.css`, `primitives.css`, `workspace.css`, `letter-sheet.css`), and added `[TC-002]`/`[TC-008]` geometry & zero-reflow E2E suite.

- Implemented desktop authoring shell & `< 1024 px` viewport guard (`#13`): reusable Light-DOM UI primitives (`icons.js`, `ui-button.js`, `ui-tabs.js`), `authoring-sidebar.js`, `viewport-guard.js`, layered token-based `src/styles/app.css`, `src/index.html` / `src/main.js` wiring, `[TC-009]` Playwright E2E + WCAG 2.1 AA verification, and `[ARC-001]`/`[ARC-002]` doc updates.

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
