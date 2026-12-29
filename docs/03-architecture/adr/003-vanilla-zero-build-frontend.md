# ADR-003: Zero-Build Vanilla HTML, CSS, and JavaScript (ES Modules, Light-DOM Web Components, JSDoc)

- **Date:** 2026-12-29
- **Status:** Accepted
- **Traces to:** `[CON-002]`, `[CON-005]`, `[REQ-016]`, `[NFR-001]`, `[NFR-002]`, `[NFR-003]`, `[ARC-001]`, `[ARC-101]`, `[VIS-001]`, `[VIS-003]`, `[VIS-101]`, `[ADR-001]`, `[ADR-002]`

## Context

`web-din-letter` is a free, static, open-source (`AGPL-3.0-or-later`) web application hosted on GitHub Pages (`[CON-002]`, `[CON-005]`) targeting evergreen desktop browsers (`[NFR-001]`). Frontend frameworks and compilation toolchains introduce recurring upgrade churn and maintenance rot that is disproportionate to the project's scope.

## Options Considered

1. **SPA framework with build step (e.g., Angular, React)** — Structured component model and built-in TypeScript, but introduces framework/bundler churn, ongoing dependency maintenance, and a compilation step.
2. **Vanilla JS with Shadow DOM Web Components** — Encapsulates component DOM and styles, but Shadow DOM isolation is disproportionate for this project's structure, size, and scope, and adds friction for global `@media print` CSS (`[REQ-016]`) and cross-element form accessibility (`[NFR-003]`).
3. **Zero-build Vanilla HTML/CSS/JS with ES Modules, Light-DOM Web Components, and JSDoc (Chosen)** — Uses native browser standards directly with no framework and no compilation, while preserving modular structure and static type checking.

## Decision

Implement the application using vanilla HTML, CSS, and JavaScript with no frontend framework and no compilation step:

- **Modules:** Native JavaScript ES Modules.
- **Components:** Standard Web Components (Custom Elements) rendering into Light DOM without Shadow DOM isolation.
- **Static typing:** JSDoc annotations with `// @ts-check`.

## Consequences

- **Positive:** Minimal maintenance rot across browser generations; zero build/compilation pipeline; direct compatibility with static GitHub Pages hosting (`[ARC-101]`) and AGPL-3.0 Corresponding Source (`[CON-005]`); unified Light DOM keeps `@media print` (`[REQ-016]`), bundled fonts (`[ADR-001]`), and form accessibility (`[NFR-003]`) straightforward; IDE type checking without compilation.
- **Trade-offs:** No automatic Shadow DOM CSS isolation; manual DOM updates without framework reactivity; more verbose type syntax in JSDoc compared to native TypeScript.
