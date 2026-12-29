# Architecture Overview

> **DAG Rule:** `ARC-XXX` — Primary: `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[UC-XXX]`, `[DES-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#03-architecture)

## ARC-001: Cross-Cutting Concepts

- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[NFR-002]`
- **State:** Target Blueprint

Cross-cutting runtime and asset policies shared across all application modules.

### Font & Static Asset Delivery

- All letter typefaces (regular and bold weights) are bundled and self-hosted as static assets within the web application build output (no external font CDNs, no runtime fallback to OS-installed system fonts).
- The exact same bundled font files serve the browser live preview and CSS print output (including browser Save as PDF) so glyph metrics, line wrapping, and ISO/IEC 10646 coverage remain identical across platforms.
