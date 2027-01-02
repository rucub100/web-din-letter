# Architecture Overview

## ARC-001: Cross-Cutting Concepts

- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[REQ-016]`, `[REQ-017]`, `[REQ-019]`, `[REQ-021]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`, `[NFR-004]`, `[NFR-006]`
- **State:** Target Blueprint
- **Frontend:** Vanilla HTML/CSS/JS (no framework, bundler, or build); native ES Modules; Light-DOM Web Components (no Shadow DOM); JSDoc (`// @ts-check`).
- **Fonts:** Static upright `400`/`700` WOFF2 (no variable fonts; M3 adds static `Italic` faces) self-hosted under `src/fonts/<family>/` with SIL OFL 1.1 `OFL.txt`; no external CDNs or OS fallbacks; identical files for preview and print/PDF.
- **Icons & Favicon:** Self-hosted inline SVGs (`src/components/icons.js`, `aria-hidden="true"` — including M2 DIN communication icons) and bundled relative-path SVG/PNG favicon (`src/favicon.svg`), zero external icon CDNs or third-party license overhead.
- **Theming (`[REQ-021]`, `[NFR-006]`):** Semantic CSS custom property pairs in `src/styles/tokens.css` toggled via `data-theme="light|dark"` on `<html>`; letter sheet paper/ink tokens remain invariant across UI themes and `@media print`.
- **Persistence (`[REQ-019]`, `[NFR-004]`):** Browser-local persistence only (debounced draft + synchronous preference hydration before first paint to prevent theme flash); zero network transmission (`[NFR-002]`).

## ARC-002: Frontend Structure & Data Flow

- **Traces to:** `[CON-002]`, `[REQ-005]`, `[REQ-006]`, `[REQ-011]`, `[REQ-012]`, `[REQ-015]`, `[REQ-016]`, `[REQ-017]`, `[REQ-018]`, `[REQ-019]`, `[REQ-020]`, `[REQ-022]`, `[REQ-023]`, `[REQ-024]`, `[REQ-025]`, `[REQ-027]`, `[REQ-028]`, `[REQ-030]`, `[REQ-041]`, `[REQ-042]`, `[NFR-001]`, `[NFR-003]`, `[NFR-004]`, `[NFR-005]`, `[NFR-006]`, `[VIS-101]`, `[VIS-102]`, `[DES-002]`, `[DES-003]`, `[DES-004]`, `[DES-005]`, `[DES-007]`
- **State:** Target Blueprint

```text
web-din-letter/
├── docs/                  # Specifications & design assets
├── src/                   # Static app published directly to GitHub Pages
│   ├── index.html         # Entry shell (lang="de", relative favicon links)
│   ├── favicon.svg        # Self-hosted scalable SVG favicon (M2)
│   ├── main.js            # Component registration, stores, shortcuts & print wiring
│   ├── print.js           # Browser print & Save-as-PDF title controller
│   ├── store.js           # Central immutable-snapshot LetterStore (EventTarget)
│   ├── workspace-store.js # M2 UI preferences & overlay state store (EventTarget)
│   ├── storage.js         # M2 local browser persistence & .json file import/export
│   ├── shortcuts.js       # M2 keyboard shortcut dispatcher & command registry
│   ├── letter/            # Pure JS (zero DOM): types, model, migrate, geometry,
│   │                      # fonts, normalize, date-format, address-format,
│   │                      # return-address, print-filename, presets, templates
│   ├── utils/             # Pure helpers (zero DOM): local ISO date, deepFreeze
│   ├── components/        # Light-DOM Web Components:
│   │                      # - Shell: left-rail, authoring-sidebar (resizable/collapsible),
│   │                      #   floating-dock, command-palette, shortcuts-dialog, viewport-guard
│   │                      # - Panels: header-footer-tab, address-tab, info-tab, text-tab,
│   │                      #   layout-panel, templates-panel, autocomplete-input, micro-helper
│   │                      # - Preview/Print: letter-canvas (zoom/pan/overlays), letter-sheet
│   │                      #   (page 1 + Folgeseiten pagination & DOM fit measurement)
│   ├── styles/            # UI tokens (light/dark), base, primitives, forms, workspace,
│   │                      # fonts, letter-sheet, overlays, print (@media print)
│   └── fonts/             # Self-hosted static WOFF2 families + OFL.txt
├── tests/                 # Dev-only verification (excluded from deployment)
│   ├── unit/              # node:test suites for pure src/letter/ modules
│   ├── e2e/               # Playwright specs (+ visual snapshots)
│   └── server.js          # Minimal node:http static server (manual & Playwright)
├── package.json           # Dev-only deps & scripts ("type": "module")
├── playwright.config.js   # Playwright config
└── jsconfig.json          # JSDoc // @ts-check (noEmit)
```

- **Dual-store data flow:**
  - `store.js` (`LetterStore`) owns the immutable portable `Letter` snapshot (`v1` in M1; `v2` in M2), emitting `change` events on reference updates.
  - `workspace-store.js` (M2) owns client-only `WorkspacePreferences` (theme, sidebar width/collapse, active rail/tab, canvas zoom, non-printing overlays, custom default `Anrede`), keeping `.json` letter exports and template loads decoupled from UI chrome state.
  - `storage.js` (M2) subscribes to both stores for debounced (`≤ 500 ms`) local draft persistence (`pagehide` flush + non-blocking quota fallback), synchronous preference restore, and UTF-8 `.json` file export/import (`migrateLetter` validation).
- **Pure domain (`letter/`, `utils/`):** Zero DOM/browser imports. Owns defaults, `v1 → v2` migration, Form A/B & continuation geometry constants, font catalog, text normalization, DIN date & *Ort, Datum* formatting, domestic/international address projection, return-address abbreviation rules, print filename generation, autocomplete catalogs, and frozen public letter templates.
- **Canvas, multi-page pagination & print:**
  - `letter-canvas` (M2) wraps the rendered A4 sheet stack with CSS transform-based canvas-only zoom (`Ctrl + Wheel` / dock controls, zero text reflow), non-printing DIN overlays (`windowMask`, zone guides, margin guides), and interactive zone click-to-focus events.
  - `letter-sheet` owns canonical `210 × 297 mm` DOM rendering shared between screen preview and `@media print` — measuring vertical capacity (`y ≤ 277 mm` in M1; automatic `1..N` A4 `Folgeseiten` pagination with `Fußzeile`, `Seitennummerierung`, and orphan-closing protection in M2).
- **Print helper (`print.js`):** Swaps `document.title` on `beforeprint`/`afterprint` and triggers `window.print()` for both UI print buttons and `Ctrl+P` (`[REQ-016]`).
