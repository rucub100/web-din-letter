# Constraints

## CON-001: ISO/IEC 10646 Character Set
- **Traces to:** `[VIS-003]` · **Category:** Standard
- **Statement:** All text, internal data, stored files, and exported outputs MUST use ISO/IEC 10646 (Unicode) encoded as UTF-8; legacy encodings (ISO-8859-1, Windows-1252) MUST NOT be used.
- **Rationale:** DIN 5008 (*Zeichensatz*) requires unambiguous German/international characters, typographic punctuation, and special spaces (e.g., NBSP).

## CON-002: Zero-Cost Static Hosting
- **Traces to:** `[VIS-001]` · **Category:** Hosting
- **Statement:** MUST deploy as a purely static client-side app compatible with free hosting (e.g., GitHub Pages); MUST NOT require paid backends, managed databases, or recurring cloud services.
- **Rationale:** Free open-source project with zero budget and no server maintenance.

## CON-003: ISO 216 A4 Paper Format for Letters
- **Traces to:** `[VIS-003]` · **Category:** Standard
- **Statement:** All letter sheets, letter previews, and letter outputs MUST strictly use ISO 216 A4 portrait; other letter formats (US Letter, A5) MUST NOT be supported. (Dedicated envelope formats in `[VIS-103]` are governed separately by DIN 678-1 / DIN 680.)
- **Rationale:** DIN 5008 targets A4 portrait for German envelopes and printers.

## CON-004: DIN 5008:2020-03 Normative Baseline
- **Traces to:** `[VIS-003]` · **Category:** Standard
- **Statement:** All layout, geometry, structural, and formatting rules MUST conform to **DIN 5008:2020-03** (*Schreib- und Gestaltungsregeln für die Text- und Informationsverarbeitung*); superseded editions (e.g., DIN 5008:2011) MUST NOT be used.
- **Rationale:** Single unambiguous edition prevents layout drift across requirements and tests.

## CON-005: AGPL-3.0-or-later Licensing & Dependency Compatibility
- **Traces to:** `[VIS-001]` · **Category:** Legal
- **Statement:** Licensed under **GNU AGPL-3.0-or-later**. All bundled dependencies, fonts, and assets MUST be license-compatible (no proprietary or `GPL-2.0-only`). Hosted deployments MUST visibly link to the Corresponding Source (AGPL-3.0 Section 13).
- **Rationale:** Strong network copyleft plus standard "as is", no-warranty, no-liability terms.

## CON-006: Normative Measurement Units (mm & DTP pt)
- **Traces to:** `[VIS-003]` · **Category:** Standard
- **Statement:** Spatial geometry and tolerances MUST use metric `mm`; font sizes MUST use DTP `pt` (`1 pt = 1/72 in = 25.4/72 mm ≈ 0.3528 mm`). Didot points and screen `px` MUST NOT be normative letter units.
- **Rationale:** Matches DIN 5008 metric layout and digital print/PDF units without conversion drift.

## CON-007: German-Only Application Language
- **Traces to:** `[VIS-002]`, `[VIS-004]` · **Category:** Standard
- **Statement:** UI labels, DIN 5008 *Leitwörter*, notifications, and `lang="de"` MUST be German (`de`); other UI languages MUST NOT be supported.
- **Rationale:** Aligns with German DIN 5008 terminology and avoids unnecessary localization complexity.

## CON-008: DIN 678-1 / DIN 680 Envelope Standard Baseline
- **Traces to:** `[VIS-003]`, `[VIS-103]`, `[DOM-038]`, `[DOM-039]` · **Category:** Standard
- **Statement:** Envelope (*Briefhülle*) formats, window placement, franking zones, and printable regions MUST conform to **DIN 678-1** (`DL`, `C6/5`, `C5`, `C4`) and **DIN 680** (address-window geometry per envelope format).
- **Rationale:** Ensures printed envelopes and non-printing window overlays align physically with German postal sorting and A4 DIN 5008 folding geometry.
