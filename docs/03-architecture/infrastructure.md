# Infrastructure & Deployment

> **DAG Rule:** `ARC-XXX` — Primary: `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[UC-XXX]`, `[DES-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#03-architecture)

## ARC-101: Static Hosting on GitHub Pages

- **Traces to:** `[CON-002]`, `[CON-005]`, `[NFR-002]`, `[VIS-001]`
- **State:** Target Blueprint

The application is hosted as a purely static site on **GitHub Pages** directly from the public GitHub repository (`https://rucub100.github.io/web-din-letter/`).

- Static HTML, CSS, JavaScript, and bundled font assets are served over HTTPS with no backend servers, databases, or build/compilation step.
- Asset paths use relative URLs so the site works under the GitHub Pages project subpath without path rewriting.
- The public GitHub repository serves directly as the AGPL-3.0 Section 13 Corresponding Source (`[CON-005]`).
