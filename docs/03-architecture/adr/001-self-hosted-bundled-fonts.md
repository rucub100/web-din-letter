# ADR-001: Self-Hosted Static Font Bundling

- **Date:** 2026-12-26
- **Status:** Accepted
- **Traces to:** `[CON-001]`, `[CON-002]`, `[CON-005]`, `[REQ-014]`, `[REQ-016]`, `[NFR-002]`, `[ARC-001]`, `[VIS-003]`

## Context

The application must render DIN 5008 letters with identical line wrapping and physical layout fidelity across live preview and browser print output (including browser Save as PDF) (`[VIS-003]`, `[REQ-014]`, `[REQ-016]`), support ISO/IEC 10646 / UTF-8 (`[CON-001]`), remain purely static (`[CON-002]`), enforce zero post-load network egress (`[NFR-002]`), and keep all bundled assets compatible with `AGPL-3.0-or-later` (`[CON-005]`).

## Options Considered

1. **Generic browser `sans-serif` (OS system fonts)** — Zero bundle size and no font licensing overhead, but resolves to different typefaces per OS (Arial, Helvetica, DejaVu Sans) with differing glyph metrics and Unicode coverage. This causes inconsistent line wrapping, zone overflow behavior, and print / Save-as-PDF output across operating systems and browsers, undermining deterministic DIN 5008 layout verification.
2. **Third-party font CDN (e.g., Google Fonts)** — Keeps application bundle smaller, but introduces external runtime network requests (violating local-first privacy `[VIS-003]` and zero network egress `[NFR-002]`) and breaks in offline or restricted networks.
3. **Self-hosted variable fonts (`.ttf` / `.woff2`)** — Packs multiple weights/widths into one file, but variable font tables (`fvar`/`gvar`) carry higher risk of Print-to-PDF weight-synthesis and subsetting bugs across browser print engines (`[REQ-016]`) and ship unused axes/weights when only upright `Regular` (`400`) and `Bold` (`700`) are needed.
4. **Self-hosted bundled static WOFF2 open-source fonts (Chosen)** — Bundles license-compatible (SIL OFL 1.1) static `Regular` (`400`) and `Bold` (`700`) WOFF2 files directly in `src/fonts/` and serves the exact same files for live preview and browser print output (including browser Save as PDF).

## Decision

Bundle and self-host static **WOFF2** font files (`Regular` `400` and `Bold` `700` upright weights only; no variable fonts) for the curated DIN 5008 sans-serif catalog under `src/fonts/<family>/`, each paired with its SIL OFL 1.1 `OFL.txt` license file. Do not rely on OS system `sans-serif` fallbacks or external font CDNs.

| Preference | Family | Directory | Role / Notes | License & Provenance |
| ---: | --- | --- | --- | --- |
| 1 | **IBM Plex Sans** (default) | `src/fonts/ibm-plex-sans/` | Modern formal / government default (`~127 KB` Regular+Bold) | SIL OFL 1.1 (RFN `"Plex"`); official upstream WOFF2 from `IBM/plex` |
| 2 | **Source Sans 3** | `src/fonts/source-sans-3/` | Compact humanist print sans (`~213 KB`) | SIL OFL 1.1 (RFN `'Source'`); official upstream WOFF2 from `adobe-fonts/source-sans` |
| 3 | **Libertinus Sans** | `src/fonts/libertinus-sans/` | Classic German LaTeX DIN 5008 look (`~286 KB`) | SIL OFL 1.1 (no RFN); lossless WOFF2 from static TTF |
| 4 | **Arimo** | `src/fonts/arimo/` | Arial metric baseline (`~248 KB`) | SIL OFL 1.1 (no RFN); lossless WOFF2 from static TTF |
| 5 | **Noto Sans** | `src/fonts/noto-sans/` | Broadest ISO/IEC 10646 Unicode coverage (`~401 KB`) | SIL OFL 1.1 (no RFN); lossless WOFF2 from static TTF |

For families declaring a SIL OFL 1.1 Reserved Font Name (`IBM Plex Sans`, `Source Sans 3`), official copyright-holder WOFF2 binaries are bundled unmodified as Original Versions rather than locally converted binaries.

## Consequences

- **Positive:** Identical glyph metrics and line wrapping across OSes, browsers, physical print, and browser Save-as-PDF output; reliable static-outline PDF embedding without variable-font engine quirks; full German Latin and ISO/IEC 10646 coverage; zero third-party network requests; airtight SIL OFL 1.1 compliance alongside `AGPL-3.0-or-later`; browsers lazy-load only the active `@font-face` weights (`~127 KB` for default `IBM Plex Sans`), so staging all 5 families incurs zero runtime network overhead for inactive fonts.
- **Trade-offs:** Static repository/deployment footprint of `~1.25 MB` across all 5 curated families (`10` WOFF2 files); each family's `OFL.txt` notice must remain preserved in `src/fonts/<family>/` across repository and static deployments.
