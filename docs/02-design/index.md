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

## DES-003: Workspace Shell, Left Rail & Sidebar Refactor

- **Traces to:** `[UC-003]`, `[REQ-017]`, `[REQ-020]`, `[VIS-102]`, `[NFR-001]`, `[NFR-003]` · **Type:** Wireframe
- **Assets:** TBD (`assets/` to be added during `[VIS-102]` design)
- **Notes:** Fixed slim left navigation rail (`~52 px`) switching workspace modes (`Brief`, `Layout & Stil`, `Vorlagen & Dateien`; M3 adds `Briefumschlag`, `DIN-Referenz`) with bottom utility triggers (`Ctrl+K`, Shortcuts, Theme, Sidebar Collapse); collapsible and horizontally resizable main sidebar (`320–560 px`); `Brief` 4-tab bar (`Kopf / Fuß`, `Anschrift`, `Info`, `Text`).

## DES-004: Floating Canvas Dock & Non-Printing Overlays

- **Traces to:** `[UC-003]`, `[UC-005]`, `[REQ-018]`, `[REQ-020]`, `[REQ-022]`, `[VIS-102]` · **Type:** Component
- **Assets:** TBD (`assets/` to be added during `[VIS-102]` design)
- **Notes:** Bottom-center floating pill dock over preview canvas with zoom controls (`-`, `%`, `+`, `Fit`), multi-page switcher (`< x / y >`), overlay menu trigger, and primary `Drucken / PDF` action; visual styles for non-printing overlays (DIN 680 window mask, DIN zone boundaries with dimensions, margin/type-area guides, and click-to-focus hover states).

## DES-005: Theme Token System — Light & Dark UI

- **Traces to:** `[UC-003]`, `[REQ-021]`, `[VIS-102]`, `[NFR-006]` · **Type:** Design System
- **Assets:** TBD (`src/styles/tokens.css` specification during `[VIS-102]`)
- **Notes:** Semantic CSS custom property pairs for Light and Dark UI chrome (rail, sidebar, forms, popovers, dialogs, canvas backdrop) keeping the A4 letter sheet paper surface white and ink print-accurate in both themes.

## DES-006: Rich-Text Toolbar, Slash Menu & Data Popovers

- **Traces to:** `[UC-008]`, `[REQ-043]`, `[REQ-044]`, `[REQ-048]`, `[REQ-049]`, `[VIS-103]` · **Type:** Component
- **Assets:** TBD (`assets/` to be added during `[VIS-103]` design)
- **Notes:** Compact contextual editor toolbar, `/` block slash menu, special-character picker, and validated special-data inserter popovers scoped to `Brief → Text` without cluttering the global rail or canvas dock.

## DES-007: Application Identity & Favicon

- **Traces to:** `[UC-003]`, `[REQ-017]`, `[VIS-102]` · **Type:** Component
- **Assets:** TBD (self-hosted SVG favicon & fallbacks)
- **Notes:** Self-hosted scalable SVG favicon plus multi-size fallback icons (`16×16`, `32×32`, `180×180`, `512×512`) bundled locally with relative paths and zero external requests.
