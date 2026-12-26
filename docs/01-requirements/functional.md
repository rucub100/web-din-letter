# Functional Requirements

> **DAG Rule:** `REQ-XXX` — Primary: `[UC-XXX]` | Allowed: `[DOM-XXX]`, `[VIS-XXX]`, `[CON-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#01-requirements)

## REQ-001: Default Base Font Size

- **Traces to:** `[VIS-101]`, `[CON-004]`, `[DOM-008]`, `[DOM-023]`
- **Statement:** The system SHALL initialize new letters with a default base font size of `11 pt` for `Anschriftzone [DOM-008]` and `Textfeld [DOM-023]`.
- **Notes / Edge Cases:** Font sizes for `Briefkopf [DOM-004]`, `Zusatz- und Vermerkzone [DOM-006]` / `Rücksendeangabe [DOM-007]`, `Informationsblock [DOM-009]`, and `Geschäftsangaben [DOM-017]` are governed by their respective zone requirements.

## REQ-002: Supported Base Font Sizes

- **Traces to:** `[VIS-101]`, `[VIS-003]`, `[CON-004]`
- **Statement:** The system SHALL support `10 pt`, `11 pt`, and `12 pt` as the discrete selectable base font sizes, and SHALL NOT allow any base font size outside this set.

## REQ-003: Line Height in Text Area

- **Traces to:** `[VIS-101]`, `[CON-004]`, `[CON-006]`, `[DOM-023]`
- **Statement:** The system SHALL enforce a baseline-to-baseline line height (_Zeilenabstand_) of at least `130%` (`1.3×`) of the active font size within `Textfeld [DOM-023]`, initializing new letters with a default line height of `130%`.
- **Notes / Edge Cases:** For base font sizes of `10 pt`, `11 pt`, and `12 pt`, the `130%` default and minimum corresponds to `13.0 pt`, `14.3 pt`, and `15.6 pt`, respectively.

## REQ-004: Default Form B Letter Template

- **Traces to:** `[VIS-101]`, `[CON-004]`, `[DOM-001]`, `[DOM-003]`
- **Statement:** The system SHALL provide a `Dokumentvorlage [DOM-001]` conforming to `Form B [DOM-003]` and SHALL use it as the default layout for new letters.
- **Notes / Edge Cases:** In `[VIS-101]` (M1), `Form B [DOM-003]` is the sole supported template; `Form A [DOM-002]` is out of scope for M1 and may be added in a later milestone.

## REQ-005: Form B Page and Zone Geometry

- **Traces to:** `[VIS-101]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-003]`, `[DOM-004]`, `[DOM-005]`, `[DOM-006]`, `[DOM-008]`, `[DOM-009]`, `[DOM-018]`, `[DOM-019]`, `[DOM-020]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **Statement:** The system SHALL position and size all `Form B [DOM-003]` letter zones and marks on ISO 216 A4 (`210 mm × 297 mm`, origin `(0, 0)` at top-left) according to the fixed geometry table and relative zone rules below, within a rendered/exported tolerance of `±0.5 mm`.
- **Notes / Edge Cases:**

  **Fixed-Position Zones & Marks**

  | Zone / Mark | `x` (mm) | `y` (mm) | Width (mm) | Height (mm) | Notes |
  | --- | ---: | ---: | ---: | ---: | --- |
  | `Heftrand [DOM-018]` | `0` | `0` | `25` | `297` | Left content margin (`x = 25 mm`) |
  | `Briefkopf [DOM-004]` | `0` | `0` | `210` | `45` | Reserved top zone (empty in `[VIS-101]`) |
  | `Anschriftfeld [DOM-005]` | `20` | `45` | `85` | `45` | Outer container with `5 mm` left inset (`y = 45..90 mm`) |
  | `Zusatz- und Vermerkzone [DOM-006]` | `25` | `45` | `80` | `17.7` | Upper sub-zone of `[DOM-005]` (`y = 45.0..62.7 mm`) |
  | `Anschriftzone [DOM-008]` | `25` | `62.7` | `80` | `27.3` | Lower sub-zone of `[DOM-005]` (`y = 62.7..90.0 mm`) |
  | `Falzmarken [DOM-019]` (upper) | `5` | `105` | `5` | — | Horizontal hairline (`x = 5..10 mm`) |
  | `Lochmarke [DOM-020]` | `5` | `148.5` | `8` | — | Vertical page center (`x = 5..13 mm`) |
  | `Falzmarken [DOM-019]` (lower) | `5` | `210` | `5` | — | Horizontal hairline (`x = 5..10 mm`) |

  **Relative / Dynamic Zones**

  - **`Informationsblock [DOM-009]`:** Fixed origin `x = 125 mm`, `y = 50 mm`, fixed width `75 mm` (`10 mm` from right page edge); height grows dynamically downward with content (`y_infoBottom = 50 mm + height`) and may extend below `y = 90 mm`.
  - **`Fußzeile [DOM-024]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (aligned with `Textfeld [DOM-023]`). Anchored `5 mm` above the bottom paper edge (`y_footerBottom = 292 mm`) for print-technical margins; height is not fixed and grows upward with content (`y_footerTop = 292 mm - height`; empty in `[VIS-101]`).
  - **`Seitennummerierung [DOM-025]`:** Omitted on single-page letters (including `[VIS-101]`). When present on multi-page letters, horizontally aligned with `Textfeld [DOM-023]` (`x = 25 mm`, width `165 mm`) and positioned directly above `Fußzeile [DOM-024]` with `1` blank line vertical clearance.
  - **`Textfeld [DOM-023]`:** Fixed horizontal bounds `x = 25 mm`, width `165 mm` (`20 mm` right margin). Top edge starts `2` blank lines (at the active `Textfeld [DOM-023]` line height) below the lower of `Anschriftfeld [DOM-005]` (`y = 90 mm`) and `Informationsblock [DOM-009]` (`y_infoBottom`). Bottom edge stays at least `20 mm` above the bottom paper edge (`y <= 277 mm`) and ends at least `1` blank line above `Seitennummerierung [DOM-025]` or `Fußzeile [DOM-024]`, whichever is higher.
