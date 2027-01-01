# ADR-004: Dev-Only Verification Stack (Node, Playwright, and Static Serving)

- **Date:** 2026-12-30 · **Status:** Accepted
- **Traces to:** `[CON-002]`, `[CON-005]`, `[REQ-005]`, `[REQ-012]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`, `[ARC-001]`, `[ARC-002]`, `[ARC-101]`, `[ADR-001]`, `[ADR-002]`, `[ADR-003]`

## Context

The zero-build frontend (`[ADR-003]`) needs real-browser verification of `±0.5 mm` geometry, overflow guards, font rendering/scale invariance, `@media print`/PDF, zero egress, and WCAG 2.1 AA, plus HTTP serving for ESM — strictly dev-only (`[CON-002]`, `[ARC-101]`).

## Alternatives Rejected

- **Vitest + `jsdom`/`happy-dom`:** Pulls Vite/bundler tree; simulated DOMs lack real font shaping, `mm` layout, and `@media print`.
- **Cypress / Puppeteer:** Cypress lacks clean `@media print`/PDF and WebKit parity; Puppeteer is Chromium-only with a DIY runner.
- **Numeric geometry only:** Misses visual defects (missing hairlines, broken bold weights, clipping, stray print chrome).

## Decision

Adopt a strictly dev-only Node.js stack (excluded from static hosting):

- **Unit:** `node:test` + `node:assert` on native ESM.
- **Integration / E2E / Visual:** **Playwright** (Chromium, Firefox, WebKit) for `mm` geometry (`±0.5 mm`), overflow guards, viewports, `@media print`, Chromium Print-to-PDF, zero egress, and `toHaveScreenshot()` (physical `100%` ruler + window-envelope check remains manual).
- **PDF inspection:** **`pdfjs-dist`** for page count, A4 size, selectable UTF-8 text, and embedded fonts (portable across Windows/Linux CI, no Poppler).
- **Accessibility:** **`@axe-core/playwright`** on authoring UI (excluding paper preview) + keyboard flows.
- **Types:** **`typescript` (`tsc --noEmit`)** over JSDoc `// @ts-check`.
- **Static server:** Dependency-free `node:http` server matching GitHub Pages semantics (manual testing & Playwright `webServer`).

## Consequences

- **Positive:** Zero runtime deps; deterministic real-browser layout, print, and privacy checks; cross-platform with no OS binaries.
- **Trade-offs:** Browser binary install weight; `.png` baseline sync across Windows/Linux CI; automated PDF inspection is Chromium-only (Firefox/Edge/Safari checked manually); manual refresh (no HMR).
