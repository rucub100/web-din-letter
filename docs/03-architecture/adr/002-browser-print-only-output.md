# ADR-002: Browser Print and Print-to-PDF Output Only

- **Date:** 2026-12-29 · **Status:** Accepted
- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-003]`, `[CON-004]`, `[CON-005]`, `[REQ-014]`, `[REQ-015]`, `[REQ-016]`, `[NFR-002]`, `[ARC-001]`, `[VIS-003]`, `[VIS-101]`, `[DES-002]`

## Context

Need A4 portrait output within `±0.5 mm` matching the live preview (`[REQ-015]`, `[REQ-016]`) purely client-side (`[CON-002]`, `[NFR-002]`, `[CON-005]`). All target desktop browsers (`[NFR-001]`) include native vector "Save as PDF" with embedded `@font-face` fonts.

## Alternatives Rejected

- **Client-side JS PDF library (`pdf-lib`+`fontkit`, `pdfmake`, `jsPDF`):** Duplicates text wrapping (divergence risk), adds bundle weight and license surface.
- **WASM typesetting (Typst / LaTeX):** Multi-MB payload, slower startup, separate or rasterized preview.

## Decision

Output exclusively via native browser print (`window.print()`, `@media print`, `@page { size: A4 portrait; margin: 0; }`) and browser "Save as PDF", temporarily swapping `document.title` to `YYYY-MM-DD_<subject>` for the suggested PDF filename.

## Consequences

- **Positive:** Single engine guarantees preview-to-output parity; zero PDF dependencies; native selectable UTF-8 vector text with embedded bundled fonts (`[ADR-001]`).
- **Trade-offs:** JS cannot force "Save as PDF" or `100%` ("Actual Size") scaling ("Fit to Page" can distort); `document.title` filename is a convention, not a guaranteed API; print CSS must be checked across Chrome, Firefox, Edge, Safari; future PDF/A, attachments, or silent download requires a superseding ADR.
