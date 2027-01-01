# UI / UX Design

## DES-001: Form B Page and Zone Geometry

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-004]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-015]`, `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]` · **Type:** Wireframe
- **Assets:** [`assets/form-b-geometry.pdf`](assets/form-b-geometry.pdf)
- **Notes:** Visual diagram of A4 Form B zone boundaries, line-slot orientation (`5..1` bottom-aligned in `Zusatz- und Vermerkzone`; `1..6` top-aligned in `Anschriftzone`), and fold/punch marks for `[VIS-101]` (`Briefkopf`/`Fußzeile` empty, `Seitennummerierung` omitted). The `min-height: 40 mm` annotation on `Informationsblock` is equivalent to `max(90 mm, y_infoBottom)`; normative coordinates live in `[REQ-005]`.

## DES-002: Desktop Authoring & Live Preview Wireframe

- **Traces to:** `[UC-001]`, `[UC-002]`, `[REQ-005]`, `[REQ-007]`, `[REQ-008]`, `[REQ-009]`, `[REQ-010]`, `[REQ-011]`, `[REQ-012]`, `[REQ-013]`, `[REQ-015]`, `[REQ-016]`, `[VIS-101]`, `[CON-005]`, `[NFR-001]`, `[NFR-003]`, `[DOM-005]`, `[DOM-009]`, `[DOM-023]` · **Type:** Wireframe
- **Assets:** [`assets/desktop-authoring-wireframe.pdf`](assets/desktop-authoring-wireframe.pdf)
- **Notes:** 4-page split-pane wireframe: left 3-tab sidebar (`Anschrift` → `Info` → `Text`, `Drucken` on Tab 3), right live A4 preview, plus `< 1024 px` blocking screen (Page 4).
  - **Preview-only aids:** Punch-hole circles on the preview are excluded from print/PDF output (`[REQ-005]`, `[REQ-016]`).
  - **Deferred controls (sketched ahead of M1):** `Standard | Benutzerdefiniert` (`Informationsblock`), `Formular | Freitext` (`Textfeld`), `Betreff` bold toggle, and toggles for company name, handwritten signature, `Anlagenvermerk`, and `Verteilvermerk`.
  - **M1 additions not on wireframe (governed by `REQ`/`CON`):** multi-line `addresseeLines` with `streetOrPoBox`, `postalCode`, `city` (`≤ 6` visual lines, `[REQ-008]`; `district` & `international` deferred); `Rücksendeangabe` `'·'`/`','` delimiter selector (`[REQ-007]`); native `<input type="date">` (`[REQ-009]`); `Betreff` `2`/`3` blank-line toggle (`[REQ-005]`, `[REQ-010]`); capacity notices (`[REQ-007..009]`, `[REQ-012]`); AGPL-3.0 Corresponding Source link (`[CON-005]`).
