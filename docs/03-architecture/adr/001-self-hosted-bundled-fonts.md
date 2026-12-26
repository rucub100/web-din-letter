# ADR-001: Self-Hosted Static Font Bundling

- **Date:** 2026-12-26
- **Status:** Accepted
- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[NFR-002]`, `[ARC-001]`, `[VIS-003]`

## Context

The application must render DIN 5008 letters with identical line wrapping and physical layout fidelity across live preview, browser print, and client-side downloaded documents (`[VIS-003]`, `[REQ-014]`), support ISO/IEC 10646 / UTF-8 (`[CON-001]`), remain purely static (`[CON-002]`), and keep all bundled assets compatible with `AGPL-3.0-or-later` (`[CON-005]`).

## Options Considered

1. **Generic browser `sans-serif` (OS system fonts)** — Zero bundle size and no font licensing overhead, but resolves to different typefaces per OS (Arial, Helvetica, DejaVu Sans). Client-side PDF generators inside the browser sandbox cannot access OS-installed fonts, causing preview-to-export line-wrap divergence and poor Unicode coverage with unembedded PDF Base-14 fonts.
2. **Third-party font CDN (e.g., Google Fonts)** — Keeps application bundle smaller, but introduces external runtime network requests (undermining local-first privacy `[VIS-003]`) and breaks in offline or restricted networks.
3. **Self-hosted bundled open-source font (Chosen)** — Bundles license-compatible (e.g., SIL OFL 1.1 / Apache-2.0) static font files directly in the web app build output and reuses the exact same font files for preview, print, and client-side document export.

## Decision

Bundle and self-host all letter typefaces (regular and bold weights) as static assets within the application build output. Do not rely on OS system `sans-serif` fallbacks or external font CDNs.

## Consequences

- **Positive:** Identical glyph metrics and line wrapping across OSes, browsers, print, and exported PDFs; full ISO/IEC 10646 Unicode support; zero third-party network requests; fully compatible with static hosting and `AGPL-3.0-or-later`.
- **Trade-offs:** Slightly larger static asset download (~100–300 KB per weight, mitigated by browser caching and subsetting/compression); font license notice must be preserved in the repository and distribution.
