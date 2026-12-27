# UI / UX Design

> **DAG Rule:** `DES-XXX` — Primary: `[UC-XXX]`, `[REQ-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[CON-XXX]`, `[NFR-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#02-design)

- **Figma File:** <Link to Figma project>

---

## DES-001: Form B Page and Zone Geometry

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-015]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`
- **Type:** Wireframe
- **Assets:** [`assets/form-b-geometry.pdf`](assets/form-b-geometry.pdf)
- **Notes:** Visual layout diagram of the ISO 216 A4 (`210 mm × 297 mm`) `Form B [DOM-003]` page geometry, zone boundaries, line-slot orientation (`5..1` bottom-aligned in `Zusatz- und Vermerkzone [DOM-006]`, `1..6` top-aligned in `Anschriftzone [DOM-008]`), and fold/punch marks for `[VIS-101]` (single-page scope; `Briefkopf [DOM-004]` and `Fußzeile [DOM-024]` empty, `Seitennummerierung [DOM-025]` omitted). The `min-height: 40 mm` annotation on `Informationsblock [DOM-009]` is a layout-box convenience equivalent to the `max(90 mm, y_infoBottom)` rule; normative coordinates and tolerances remain governed by `[REQ-005]`.
