# Constraints

> **DAG Rule:** `CON-XXX` — Primary: `[VIS-XXX]` | Allowed: `[DOM-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#01-requirements)

## CON-001: ISO/IEC 10646 Character Set

- **Traces to:** `[VIS-003]`
- **Category:** Standard
- **Statement:** All text content, internal data representations, persisted files, and exported documents MUST use characters from ISO/IEC 10646 (Unicode) only, encoded as UTF-8 for storage and interchange. Legacy or proprietary character encodings (such as ISO-8859-1 or Windows-1252) MUST NOT be used.
- **Rationale:** DIN 5008 mandates ISO/IEC 10646 as the character set (_Zeichensatz_), guaranteeing unambiguous representation of German and international characters, typographic punctuation, and special spaces (e.g., non-breaking spaces) without codepage drift.

## CON-002: Zero-Cost Static Hosting

- **Traces to:** `[VIS-001]`
- **Category:** Hosting
- **Statement:** The application MUST be built and deployed as a purely static, client-side web application compatible with free static hosting (e.g., GitHub Pages) and MUST NOT depend on paid backend servers, managed databases, or recurring-cost cloud services.
- **Rationale:** The project is free and open-source with zero operating budget; static client-side delivery keeps hosting cost at zero and eliminates ongoing server maintenance.

## CON-003: ISO 216 A4 Paper Format Only

- **Traces to:** `[VIS-003]`
- **Category:** Standard
- **Statement:** All letters, previews, and printed or exported outputs MUST strictly use ISO 216 A4 portrait paper format. Other paper formats (such as US Letter or A5) MUST NOT be supported.
- **Rationale:** DIN 5008 letter layouts are defined for A4 portrait paper; restricting the application to A4 prevents layout distortion and guarantees compatibility with standard German envelopes and printers.

## CON-004: DIN 5008:2020-03 Normative Baseline

- **Traces to:** `[VIS-003]`
- **Category:** Standard
- **Statement:** All letter layout, geometry, structural, and formatting rules MUST conform to **DIN 5008:2020-03** (_Schreib- und Gestaltungsregeln für die Text- und Informationsverarbeitung_). Superseded editions (such as DIN 5008:2011) MUST NOT be used as the normative baseline.
- **Rationale:** Different editions of DIN 5008 differ in layout and formatting details; pinning a single normative edition gives all downstream requirements and verification cases an unambiguous standard reference.

## CON-005: AGPL-3.0-or-later Licensing & Dependency Compatibility

- **Traces to:** `[VIS-001]`
- **Category:** Legal
- **Statement:** The project MUST be licensed under **GNU AGPL-3.0-or-later** (`AGPL-3.0-or-later`). All bundled third-party dependencies, fonts, and assets MUST be license-compatible with `AGPL-3.0-or-later` (proprietary or incompatible licenses such as `GPL-2.0-only` MUST NOT be used). Hosted deployments MUST provide users a visible link to the Corresponding Source in accordance with AGPL-3.0 Section 13.
- **Rationale:** Strong network copyleft ensures the application and any modified hosted derivatives remain free and open-source, while also providing the standard "as is", no-warranty, and no-liability legal terms.

## CON-006: Normative Measurement Units (mm & DTP pt)

- **Traces to:** `[VIS-003]`
- **Category:** Standard
- **Statement:** All spatial layout dimensions, coordinates, and tolerances MUST be specified and computed in metric millimeters (`mm`), and all typographic font sizes MUST use DTP points (`pt`, defined as `1 pt = 1/72 in = 25.4/72 mm ≈ 0.3528 mm`). Legacy typographic units (such as Didot points) or screen-dependent pixel units (`px`) MUST NOT be used as normative letter units.
- **Rationale:** DIN 5008 defines physical letter geometry in millimeters while digital typography and PDF/CSS print engines use DTP points; fixing both units globally prevents conversion drift and avoids repeating unit definitions in individual requirements.

## CON-007: German-Only Application Language

- **Traces to:** `[VIS-002]`, `[VIS-004]`
- **Category:** Standard
- **Statement:** The application user interface, built-in DIN 5008 labels (*Leitwörter*), user notifications, and document language metadata (`lang="de"`) MUST be in German (`de`). Other application UI languages MUST NOT be supported.
- **Rationale:** DIN 5008 is a German correspondence standard with German normative terminology and labels; targeting German exclusively keeps the authoring UI aligned with the standard and avoids premature localization complexity.
