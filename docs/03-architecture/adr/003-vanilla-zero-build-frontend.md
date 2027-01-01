# ADR-003: Zero-Build Vanilla HTML, CSS, and JavaScript

- **Date:** 2026-12-29 · **Status:** Accepted
- **Traces to:** `[CON-002]`, `[CON-005]`, `[REQ-016]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`, `[ARC-001]`, `[ARC-101]`, `[VIS-001]`, `[VIS-003]`, `[VIS-101]`, `[ADR-001]`, `[ADR-002]`

## Context

Static open-source (`AGPL-3.0-or-later`) desktop web app on GitHub Pages (`[CON-002]`, `[NFR-001]`). Frameworks and bundlers add upgrade churn disproportionate to scope.

## Alternatives Rejected

- **SPA framework + build step (Angular, React):** Ongoing framework/bundler churn and build pipeline overhead.
- **Shadow DOM Web Components:** Disproportionate style isolation; friction with global `@media print` (`[REQ-016]`) and cross-element form accessibility (`[NFR-003]`).

## Decision

Zero-build vanilla HTML, CSS, and JavaScript using native ES Modules, Light-DOM Custom Elements (no Shadow DOM), and JSDoc static types (`// @ts-check`).

## Consequences

- **Positive:** Minimal maintenance rot, direct GitHub Pages hosting (`[ARC-101]`) and AGPL-3.0 Corresponding Source (`[CON-005]`), straightforward `@media print`, bundled fonts (`[ADR-001]`), and form a11y (`[NFR-003]`).
- **Trade-offs:** No Shadow DOM CSS isolation; manual DOM updates; more verbose JSDoc syntax than native TS.
