# Infrastructure & Deployment

## ARC-101: Static Hosting on GitHub Pages

- **Traces to:** `[CON-002]`, `[CON-005]`, `[NFR-002]`, `[VIS-001]` · **State:** Target Blueprint
- Hosted directly as a static HTTPS site on **GitHub Pages** (`https://rucub100.github.io/web-din-letter/`) with no backend, database, or build step.
- All asset paths are relative so the app runs under the project subpath without path rewriting.
- The public GitHub repository serves directly as the AGPL-3.0 Section 13 Corresponding Source (`[CON-005]`).
