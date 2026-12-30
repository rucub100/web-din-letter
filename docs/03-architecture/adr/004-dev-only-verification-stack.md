# ADR-004: Dev-Only Verification Stack (Node, Playwright, and Static Serving)

- **Date:** 2026-12-30
- **Status:** Accepted
- **Traces to:** `[CON-002]`, `[CON-005]`, `[REQ-005]`, `[REQ-012]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`, `[ARC-001]`, `[ARC-002]`, `[ARC-101]`, `[ADR-001]`, `[ADR-002]`, `[ADR-003]`

## Context

The application is a zero-build vanilla HTML/CSS/ESM frontend (`[ADR-003]`) with strict verification needs that cannot be satisfied by simulated DOMs: DIN 5008 physical layout fidelity within `±0.5 mm` (`[REQ-005]`), single-page vertical overflow enforcement (`[REQ-012]`), bundled font rendering and scale invariance (`[REQ-014]`, `[REQ-015]`), `@media print` and Print-to-PDF output (`[REQ-016]`, `[ADR-002]`), zero post-load network egress (`[NFR-002]`), and WCAG 2.1 AA authoring UI accessibility (`[NFR-003]`). Additionally, ES modules require an HTTP server for both automated browser runs and local manual testing. All verification tooling must remain strictly dev-only and excluded from static deployment (`[CON-002]`, `[ARC-101]`).

## Options Considered

1. **Vitest + `jsdom`/`happy-dom` for unit/DOM tests + manual print checks** — Fast developer experience, but pulls Vite and a bundler dependency tree into a zero-build project, and simulated DOMs lack real font shaping and CSS layout engines needed to verify `mm` geometry, line wrapping, and `@media print`.
2. **Cypress / Puppeteer for browser testing** — Cypress lacks clean `@media print` / Print-to-PDF and WebKit parity; Puppeteer is Chromium-only and requires assembling a separate test runner and assertion layer.
3. **Numeric geometry assertions only (no visual snapshots)** — Deterministic across all operating systems, but misses purely visual rendering bugs such as missing fold-mark hairlines, broken bold font rendering, unintended clipping, or stray print chrome.
4. **Built-in Node (`node:test`, `node:http`) + Playwright (functional, geometry, and visual snapshots) + targeted inspection libraries + `tsc --noEmit` (Chosen)** — Keeps pure-logic tests and local static serving dependency-free on native Node, uses real browser engines for layout, print, visual, network, and accessibility verification, and keeps all tooling strictly dev-only.

## Decision

Adopt a strictly dev-only Node.js verification stack (never shipped to static hosting):

- **Unit tests (pure logic):** Node.js built-in test runner (`node:test` + `node:assert`) running directly on native ES modules with zero test-framework dependencies.
- **Integration & E2E tests:** **Playwright** running against real browser engines (Chromium, Firefox, WebKit) for DOM `mm` geometry assertions (`±0.5 mm`), overflow guardrails, viewport switching, `@media print` emulation, Print-to-PDF generation (Chromium), and zero-network-egress checks.
- **Visual regression (within Playwright):** Playwright's built-in **`toHaveScreenshot()`** with tight pixel tolerance complementing numeric `mm` bounding-box assertions (catching visual rendering defects such as hairlines, bold weights, clipping, and print-chrome leaks). Physical print fidelity at `100%` scale (ruler + window-envelope check) remains manual.
- **PDF inspection (within E2E):** **`pdfjs-dist`** to verify page count, A4 dimensions, selectable UTF-8 text, and embedded fonts on the Print-to-PDF output portably across Windows and Linux CI without external OS binaries (e.g., Poppler).
- **Accessibility (within E2E):** **`@axe-core/playwright`** scoped to the authoring UI (excluding the DIN 5008 paper preview), paired with keyboard-only Playwright flows.
- **Static type checking:** **`typescript` (`tsc --noEmit`)** as a dev-only CLI/CI gate over the JSDoc (`// @ts-check`) annotations established in `[ADR-003]`.
- **Local static server (manual testing & E2E):** A minimal, dependency-free built-in `node:http` static server providing exact GitHub Pages static-file semantics for both local manual testing and Playwright's `webServer`.

## Consequences

- **Positive:**
  - Zero production/runtime dependencies; static deployment remains completely untouched (`[CON-002]`, `[ADR-003]`).
  - Real browser layout and font metrics verify DIN 5008 `±0.5 mm` geometry, overflow guardrails, `@media print`, Print-to-PDF, and zero network egress deterministically.
  - Combining numeric `mm` assertions with `toHaveScreenshot()` verifies both normative DIN 5008 coordinates and actual rendered appearance.
  - Pure unit tests and the local dev server have zero npm dependency churn.
  - Cross-platform portability (Windows local dev and Linux CI) with no external system binaries.
- **Trade-offs:**
  - Playwright and browser binaries add dev-environment install weight and periodic updates.
  - Visual screenshot baselines require storing `.png` snapshots in Git, updating them on intentional UI changes, and keeping OS-specific baselines aligned if run across both Windows and Linux CI.
  - Automated Print-to-PDF inspection is Chromium-only; Firefox, Edge, and Safari print output still requires manual smoke checks.
  - Built-in `node:http` static serving requires manual browser refresh during local testing (no HMR).
