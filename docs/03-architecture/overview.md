# Architecture Overview

> **DAG Rule:** `ARC-XXX` — Primary: `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[UC-XXX]`, `[DES-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#03-architecture)

## ARC-001: Cross-Cutting Concepts

- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[REQ-016]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`
- **State:** Target Blueprint

Cross-cutting runtime, modularization, and asset policies shared across the application.

### Frontend Platform, Modules & Components

- Implemented in vanilla HTML, CSS, and JavaScript with no frontend framework, no bundler, and no compilation step.
- Code modularization uses native JavaScript ES Modules.
- UI components use standard Web Components (Custom Elements) in Light DOM without Shadow DOM isolation.
- Static type annotations use JSDoc (`// @ts-check`).

### Font & Static Asset Delivery

- All letter typefaces (static `Regular` `400` and `Bold` `700` upright weights in WOFF2 format; no variable fonts) are bundled and self-hosted under `src/fonts/<family>/` alongside their SIL OFL 1.1 `OFL.txt` license files (no external font CDNs, no runtime fallback to OS-installed system fonts).
- The exact same bundled WOFF2 files serve the browser live preview and CSS print output (including browser Save as PDF) so glyph metrics, line wrapping, and ISO/IEC 10646 coverage remain identical across platforms.
- UI icons use minimal self-hosted inline SVGs (`src/components/icons.js`, decorative `aria-hidden="true"`, zero external icon fonts/CDNs and zero third-party license overhead).

## ARC-002: Frontend Structure & Data Flow

- **Traces to:** `[CON-002]`, `[REQ-005]`, `[REQ-011]`, `[REQ-012]`, `[REQ-015]`, `[REQ-016]`, `[NFR-001]`, `[NFR-003]`, `[VIS-101]`, `[DES-002]`
- **State:** Target Blueprint

Suggested unidirectional frontend layout (pure model + `EventTarget` store + cohesive Light-DOM Web Components):

```text
web-din-letter/
├── docs/                  # Specification & design docs
├── src/                   # Static app published directly to GitHub Pages
│   ├── index.html         # Entry shell (lang="de")
│   ├── main.js            # Registers components, wires store and print action
│   ├── store.js           # Central letter state (native EventTarget, immutable snapshots)
│   ├── letter/            # Pure JS (zero DOM): types, model, Form B geometry, fonts, normalization, print filename
│   ├── utils/             # Pure shared helpers (zero DOM): local ISO date formatting, deepFreeze
│   ├── components/        # Light-DOM Web Components (UI primitives: ui-button, ui-tabs, icons, form-controls; shell & forms: authoring-sidebar, address-tab, sender-section, return-address-field, endorsements-field, viewport-guard; A4 sheet: letter-sheet, sheet-measure, sheet-endorsement-zone)
│   ├── styles/            # UI styles, @font-face, DIN 5008 A4 & @media print CSS
│   └── fonts/             # Self-hosted static WOFF2 font families + OFL.txt licenses
├── tests/                 # Dev-only verification (excluded from deployment)
│   ├── unit/              # node:test suites for pure src/letter/ modules
│   ├── e2e/               # Playwright integration, E2E, visual, PDF & a11y specs (+ snapshots)
│   └── server.js          # Minimal built-in node:http static server (manual testing & Playwright webServer)
├── package.json           # Dev-only dependencies & scripts ("type": "module")
├── playwright.config.js   # Playwright config (browsers, snapshots, webServer)
└── jsconfig.json          # JSDoc // @ts-check configuration (noEmit)
```

- **Unidirectional flow:** Components send immutable `Letter` snapshots to `store.js` (`LetterStore` / `createLetterStore`), which replaces state on reference change and notifies subscribers via native `EventTarget` (`change` `CustomEvent`).
- **Pure rules (`letter/`, `utils/`):** Letter defaults, DIN 5008 geometry, font catalog, normalization, print-title formatting, and shared date/object helpers stay pure with zero DOM imports.
- **Cohesive A4 sheet component:** Owns both the canonical `210 mm × 297 mm` DOM (shared by preview and `@media print`) and DOM fit/overflow measurement (`[REQ-012]`).
- **Direct print helper:** Lightweight `document.title` swap wired to `beforeprint` / `afterprint` plus `window.print()` so both the `Drucken` button and browser-initiated printing (`Ctrl+P`) set the sanitized Save-as-PDF filename and restore the original title without extra abstraction (`[REQ-016]`).
