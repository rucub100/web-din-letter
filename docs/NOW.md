# NOW

**Updated:** 2027-01-01 · **Branch:** `main` · **Milestone:** `[VIS-101]` (M1: Minimal Single-Page Letter)  
**Phase:** M1 in progress (`Anschrift` tab complete → `Informationsblock` next)

## Completed

- **Baseline specs & fonts:** `VIS`, `DOM`, `CON`, `UC`, `REQ`, `NFR`, `DES-001..002`, `ARC-001..002`, `ARC-101`, `ADR-001..004`, `DAT-001..003`, `TC-001..013`, and 5 static WOFF2 families + `OFL.txt` (`src/fonts/`).
- **Harness:** Dev-only verification stack (`package.json`, `jsconfig.json`, `playwright.config.js`, `tests/server.js` at `/web-din-letter/`, smoke tests).
- **`#12` Foundation:** Pure `src/letter/` & `src/utils/`, `LetterStore` (`src/store.js`), `src/styles/fonts.css`, `[TC-001]` unit tests.
- **`#13` Desktop shell:** Light-DOM primitives (`icons.js`, `ui-button.js`, `ui-tabs.js`), 3-tab `authoring-sidebar.js` (+ AGPL-3.0 link), `< 1024 px` `viewport-guard.js`, modular CSS, `[TC-009]` + WCAG 2.1 AA.
- **`#14` Form B sheet:** `<letter-sheet>`, vector fold/punch marks, preview-only ISO 838 punch-hole aids, `ResizeObserver` zero-reflow scaling, `[TC-002]`/`[TC-008]`.
- **`#15` `Anschrift` part 1:** Sender, `Rücksendeangabe` (`8 → 6 pt` shrink), endorsements (`5`-line guard + German notices), `[TC-003]`.
- **`#16` `Anschrift` part 2:** Domestic `Anschriftzone` (`min(base, 11 pt)` / `4.55 mm`, zero blank lines, `6`-line guard + German notices, plain-text paste), `[TC-004]`.

## Next Steps

1. `#17` (`Informationsblock` in `Info` tab + `[TC-005]`) and remaining M1 slices (`#18..22`).
2. CI (`typecheck`, `test:unit`, `test:e2e`) and GitHub Pages deployment (`[ARC-101]`).
3. `#23` (self-hosted SVG favicon).

## Open Decisions

- None blocking M1 (UI icons resolved as self-hosted inline SVGs in `src/components/icons.js`, `[ARC-001]`).
