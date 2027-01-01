# UI / UX Design

> **DAG Rule:** `DES-XXX` — Primary: `[UC-XXX]`, `[REQ-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[CON-XXX]`, `[NFR-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#02-design)

## DES-001: Form B Page and Zone Geometry

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-015]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`
- **Type:** Wireframe
- **Assets:** [`assets/form-b-geometry.pdf`](assets/form-b-geometry.pdf)
- **Notes:** Visual layout diagram of the ISO 216 A4 (`210 mm × 297 mm`) `Form B [DOM-003]` page geometry, zone boundaries, line-slot orientation (`5..1` bottom-aligned in `Zusatz- und Vermerkzone [DOM-006]`, `1..6` top-aligned in `Anschriftzone [DOM-008]`), and fold/punch marks for `[VIS-101]` (single-page scope; `Briefkopf [DOM-004]` and `Fußzeile [DOM-024]` empty, `Seitennummerierung [DOM-025]` omitted). The `min-height: 40 mm` annotation on `Informationsblock [DOM-009]` is a layout-box convenience equivalent to the `max(90 mm, y_infoBottom)` rule; normative coordinates and tolerances remain governed by `[REQ-005]`.

## DES-002: Desktop Authoring & Live Preview Wireframe

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-011]`, `[REQ-012]`, `[REQ-013]`, `[REQ-015]`, `[REQ-016]`, `[VIS-101]`, `[CON-005]`, `[NFR-001]`, `[NFR-003]`, `[DOM-005]`, `[DOM-009]`, `[DOM-023]`
- **Type:** Wireframe
- **Assets:** [`assets/desktop-authoring-wireframe.pdf`](assets/desktop-authoring-wireframe.pdf)
- **Notes:** Low-fidelity 4-page desktop wireframe showing a split-pane workspace (left 3-tab authoring sidebar: `Anschrift` → `Info` → `Text`, with `Drucken` on Tab 3; right live ISO 216 A4 preview) plus a `< 1024 px` small-viewport screen (Page 4).
  - **Preview-only chrome:** Punch-hole circles on the A4 preview are visual preview aids only and are excluded from browser print / Print-to-PDF output (`[REQ-005]`, `[REQ-016]`).
  - **M1 vs. future wireframe controls:** Controls beyond `[VIS-101]` (`Standard | Benutzerdefiniert` for arbitrary custom labels/groups in `Informationsblock [DOM-009]`, `Formular | Freitext` on `Textfeld [DOM-023]`, `Betreff [DOM-010]` bold toggle, and toggles for company name, handwritten signature, `Anlagenvermerk [DOM-015]`, and `Verteilvermerk [DOM-016]`) are sketched ahead of M1 and remain deferred unless promoted into `REQ-XXX`.
  - **Open alignment notes (governed by `REQ-XXX` / `CON-XXX`):** M1 implementation additionally includes:
    - multi-line `addresseeLines` input alongside `streetOrPoBox`, `postalCode`, and `city` for domestic `Anschriftzone [DOM-008]` up to `6` rendered visual lines (`[REQ-008]`; `district` and `international` mode deferred),
    - `Rücksendeangabe [DOM-007]` auto-delimiter selector (`'·'` vs. `','` per `[REQ-007]`),
    - native `<input type="date">` fields for `Informationsblock [DOM-009]` dates (`[REQ-009]`),
    - `Betreff [DOM-010]` sensitive-spacing control (`2` vs. `3` blank lines per `[REQ-005]`, `[REQ-010]`),
    - zone and single-page capacity feedback notices (`[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-012]`),
    - an AGPL-3.0 Corresponding Source link (`[CON-005]`).
