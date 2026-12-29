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

- All letter typefaces (regular and bold weights) are bundled and self-hosted as static assets (no external font CDNs, no runtime fallback to OS-installed system fonts).
- The exact same bundled font files serve the browser live preview and CSS print output (including browser Save as PDF) so glyph metrics, line wrapping, and ISO/IEC 10646 coverage remain identical across platforms.
