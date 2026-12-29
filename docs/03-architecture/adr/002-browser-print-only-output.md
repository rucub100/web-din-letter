# ADR-002: Browser Print and Print-to-PDF Output Only

- **Date:** 2026-12-29
- **Status:** Accepted
- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-003]`, `[CON-004]`, `[CON-005]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[NFR-002]`, `[ARC-001]`, `[VIS-003]`, `[VIS-101]`, `[DES-002]`

## Context

The application must produce DIN 5008-compliant ISO 216 A4 portrait letters (`[CON-003]`, `[CON-004]`) with exact `±0.5 mm` physical fidelity and identical line wrapping between the live preview and the final output (`[VIS-003]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`), while remaining purely client-side (`[CON-002]`, `[NFR-002]`) and license-compatible with `AGPL-3.0-or-later` (`[CON-005]`). All target evergreen desktop browsers (`[NFR-001]`) natively include a built-in "Save as PDF" printer destination that emits vector PDFs with selectable UTF-8 text and embedded `@font-face` fonts.

## Options Considered

1. **Browser Print (`window.print()` + `@media print` / `@page`) only (Chosen)** — Uses the browser's single HTML/CSS layout engine for both the live preview and physical print / Save-as-PDF output. Zero extra PDF dependencies, guaranteed preview-to-output parity, crisp vector text, and minimal bundle size.
2. **Client-side JavaScript PDF library (e.g., `pdf-lib` + `fontkit`, `pdfmake`, `jsPDF`)** — Enables one-click direct `.pdf` file download and programmatic PDF metadata, but requires maintaining a second layout/text-wrapping engine alongside the DOM preview (high risk of line-wrap divergence), adds significant bundle weight, and expands third-party license/maintenance surface.
3. **Client-side WASM typesetting engine (e.g., Typst / LaTeX WASM)** — High typographic precision, but introduces multi-megabyte WASM payloads, slower startup, and either a separate preview pipeline or rasterized preview rendering.

## Decision

Deliver document output exclusively through the browser's native print pipeline (`window.print()` with `@media print` and `@page { size: A4 portrait; margin: 0; }`), relying on the browser's built-in "Save as PDF" destination for PDF creation rather than bundling a separate client-side PDF generator. Temporarily set `document.title` to a sanitized filename (`YYYY-MM-DD_<subject>`) during printing to provide a sensible default Save-as-PDF filename, and restore it afterward.

## Consequences

- **Positive:**
  - Single rendering and line-wrapping engine guarantees exact parity between live preview, physical print, and Save-as-PDF output.
  - Zero PDF-library bundle bloat, zero additional runtime dependencies, and smaller `AGPL-3.0-or-later` license audit surface.
  - Native vector text, ISO/IEC 10646 UTF-8 selectability, and embedded bundled fonts (`[ADR-001]`) across modern desktop browsers.
- **Trade-offs:**
  - JavaScript cannot programmatically force "Save as PDF" or `100%` ("Actual Size") scaling; users with "Fit to Page" enabled in their print dialog can still distort physical dimensions.
  - Suggesting a PDF filename via `document.title` is a browser convention rather than a guaranteed API.
  - Print CSS (`@page` margins and pagination) must be verified across Chrome, Firefox, Edge, and Safari to catch browser-specific print quirks.
  - Future features requiring direct programmatic PDF generation (e.g., PDF/A archival compliance, embedded attachments, or silent one-click download) will require introducing a dedicated PDF engine in a later ADR that supersedes this one.
