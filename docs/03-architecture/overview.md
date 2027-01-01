# Architecture Overview

## ARC-001: Cross-Cutting Concepts

- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[REQ-016]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`
- **State:** Target Blueprint
- **Frontend:** Vanilla HTML/CSS/JS (no framework, bundler, or build); native ES Modules; Light-DOM Web Components (no Shadow DOM); JSDoc (`// @ts-check`).
- **Fonts:** Static upright `400`/`700` WOFF2 (no variable fonts) self-hosted under `src/fonts/<family>/` with SIL OFL 1.1 `OFL.txt`; no external CDNs or OS fallbacks; identical files for preview and print/PDF.
- **Icons:** Minimal self-hosted inline SVGs (`src/components/icons.js`, `aria-hidden="true"`), zero external icon CDNs or third-party license overhead.

## ARC-002: Frontend Structure & Data Flow

- **Traces to:** `[CON-002]`, `[REQ-005]`, `[REQ-011]`, `[REQ-012]`, `[REQ-015]`, `[REQ-016]`, `[NFR-001]`, `[NFR-003]`, `[VIS-101]`, `[DES-002]`
- **State:** Target Blueprint

```text
web-din-letter/
├── docs/                # Specifications & design assets
├── src/                 # Static app published directly to GitHub Pages
│   ├── index.html       # Entry shell (lang="de")
│   ├── main.js          # Component registration, store & print wiring
│   ├── print.js         # Browser print & Save-as-PDF title controller
│   ├── store.js         # Central state (EventTarget, immutable snapshots)
│   ├── letter/          # Pure JS (zero DOM): types, model, geometry, fonts, normalize, print-filename
│   ├── utils/           # Pure helpers (zero DOM): local ISO date, deepFreeze
│   ├── components/      # Light-DOM Web Components
│   ├── styles/          # UI styles, @font-face, DIN 5008 A4 & @media print CSS
│   └── fonts/           # Self-hosted static WOFF2 families + OFL.txt
├── tests/               # Dev-only verification (excluded from deployment)
│   ├── unit/            # node:test suites for pure src/letter/ modules
│   ├── e2e/             # Playwright specs (+ visual snapshots)
│   └── server.js        # Minimal node:http static server (manual & Playwright)
├── package.json         # Dev-only deps & scripts ("type": "module")
├── playwright.config.js # Playwright config
└── jsconfig.json        # JSDoc // @ts-check (noEmit)
```

- **Data flow:** Components send immutable `Letter` snapshots to `store.js` (`LetterStore` / `createLetterStore`), which updates on reference change and emits `EventTarget` `change` `CustomEvent`s.
- **Pure domain (`letter/`, `utils/`):** Defaults, DIN 5008 geometry, font catalog, normalization, print filename, and date/object helpers have zero DOM imports.
- **A4 sheet component:** Owns canonical `210 × 297 mm` DOM (shared by preview and `@media print`) and DOM fit/overflow measurement (`[REQ-012]`).
- **Print helper:** `document.title` swap on `beforeprint`/`afterprint` + `window.print()` covering both `Drucken` button and `Ctrl+P` (`[REQ-016]`).
