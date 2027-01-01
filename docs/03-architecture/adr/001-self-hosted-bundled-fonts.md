# ADR-001: Self-Hosted Static Font Bundling

- **Date:** 2026-12-26 · **Status:** Accepted
- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[REQ-016]`, `[NFR-002]`, `[ARC-001]`, `[VIS-003]`

## Context

Preview and browser print/Save-as-PDF require identical glyph metrics, line wrapping, and ISO/IEC 10646 coverage (`[REQ-014]`, `[REQ-016]`) with zero network egress (`[NFR-002]`), static hosting (`[CON-002]`), and `AGPL-3.0-or-later` compatibility (`[CON-005]`).

## Alternatives Rejected

- **OS `sans-serif`:** Resolves differently per OS (Arial, Helvetica, DejaVu Sans) → inconsistent wrapping and overflow.
- **Font CDN (e.g., Google Fonts):** Violates `[NFR-002]` and breaks offline.
- **Variable fonts (`.ttf`/`.woff2`):** `fvar`/`gvar` tables risk Print-to-PDF weight-synthesis/subsetting bugs and ship unused axes when only `400`/`700` upright are needed.

## Decision

Self-host static upright **WOFF2** (`Regular` `400` + `Bold` `700` only; no variable fonts) under `src/fonts/<family>/` with SIL OFL 1.1 `OFL.txt`. Reserved Font Name (RFN) families (`IBM Plex Sans`, `Source Sans 3`) ship unmodified official upstream WOFF2 binaries.

|   # | Family                      | Directory                    | Role / Size                        | License & Provenance                                                   |
| --: | --------------------------- | ---------------------------- | ---------------------------------- | ---------------------------------------------------------------------- |
|   1 | **IBM Plex Sans** (default) | `src/fonts/ibm-plex-sans/`   | Modern formal (`~127 KB`)          | SIL OFL 1.1 (RFN `"Plex"`); official `IBM/plex` WOFF2                  |
|   2 | **Source Sans 3**           | `src/fonts/source-sans-3/`   | Compact humanist (`~213 KB`)       | SIL OFL 1.1 (RFN `'Source'`); official `adobe-fonts/source-sans` WOFF2 |
|   3 | **Libertinus Sans**         | `src/fonts/libertinus-sans/` | Classic LaTeX DIN 5008 (`~286 KB`) | SIL OFL 1.1 (no RFN); lossless WOFF2 from static TTF                   |
|   4 | **Arimo**                   | `src/fonts/arimo/`           | Arial metric baseline (`~248 KB`)  | SIL OFL 1.1 (no RFN); lossless WOFF2 from static TTF                   |
|   5 | **Noto Sans**               | `src/fonts/noto-sans/`       | Broadest Unicode (`~401 KB`)       | SIL OFL 1.1 (no RFN); lossless WOFF2 from static TTF                   |

## Consequences

- **Positive:** Identical cross-OS/browser/PDF wrapping, reliable static outlines, zero external requests, lazy weight loading (`~127 KB` default).
- **Trade-offs:** `~1.25 MB` static repo/deploy footprint (`10` WOFF2 files); preserve each `OFL.txt`.
