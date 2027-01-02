# Use Cases

## UC-001: Compose and Preview a Single-Page Letter

- **Traces to:** `[VIS-101]`, `[DOM-001]`, `[DOM-003]`, `[DOM-005]`, `[DOM-009]`, `[DOM-023]`, `[CON-003]`, `[CON-004]`
- **Actor:** Letter Author · **Preconditions:** App opened in a supported desktop browser.
- **Main Flow:**
  1. System initializes a new single-page letter using the default Form B template and renders a live preview.
  2. User edits `Anschriftfeld`, `Informationsblock`, and `Textfeld` in any order.
  3. After each edit, system applies DIN 5008 layout, spacing, and typography rules and updates the live preview in real time.
- **Exceptions:**
  - **E1 (Zone Capacity Exceeded):** At step 2, if input exceeds a zone's line, width, or height cap, system enforces the boundary, prevents overflow, and notifies the user.
  - **E2 (Single-Page Capacity Reached):** At step 2, if input in `Textfeld` would exceed one page, system prevents overflow and notifies the user.
  - **E3 (Small Viewport):** At step 1 or on resize, if the viewport is below minimum width, system shows a blocking notice while preserving in-memory state, and resumes automatically once widened.
- **Postconditions:** A DIN 5008-compliant single-page letter exists in browser memory and matches the live preview.

## UC-002: Print or Save a Letter via Browser Print

- **Traces to:** `[VIS-101]`, `[VIS-003]`, `[DOM-003]`, `[CON-001]`, `[CON-003]`, `[CON-004]`
- **Actor:** Letter Author · **Preconditions:** An active single-page letter is open.
- **Main Flow:**
  1. User triggers printing.
  2. System prepares an A4 portrait print view without UI chrome, sets a suggested Save-as-PDF `document.title`, and opens the browser print dialog.
  3. User prints to paper or saves a local PDF with zero network transmission.
- **Exceptions:**
  - **E1 (Print Canceled):** System restores the original `document.title` and leaves the in-memory letter unchanged.
- **Postconditions:** A DIN 5008-compliant A4 letter is printed or saved as PDF, and in-memory state is unchanged.

## UC-003: Navigate Workspace, Inspect Canvas & Customize View

- **Traces to:** `[VIS-102]`, `[CON-004]`, `[CON-007]`, `[DOM-005]`, `[DOM-009]`, `[DOM-023]`
- **Actor:** Letter Author · **Preconditions:** App opened in a supported desktop browser (`≥ 1024 px`).
- **Main Flow:**
  1. User switches primary workspace panels via the slim left rail, keyboard shortcuts, or `Ctrl+K` command palette.
  2. User collapses or resizes the sidebar, zooms the A4 canvas independently, toggles light/dark UI theme, or enables non-printing DIN overlays (envelope window mask, zone guides).
  3. User clicks a zone directly on the preview canvas.
  4. System opens the corresponding sidebar panel/tab and focuses the zone input.
- **Exceptions:**
  - **E1 (Sidebar Collapsed on Zone Click):** Clicking a canvas zone automatically expands the sidebar before focusing the field.
- **Postconditions:** View preferences are applied without altering letter geometry or print output.

## UC-004: Configure Letter Form, Type & Typography

- **Traces to:** `[VIS-102]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-002]`, `[DOM-003]`, `[DOM-031]`, `[DOM-032]`
- **Actor:** Letter Author · **Preconditions:** Active letter open.
- **Main Flow:**
  1. User opens `Layout & Stil` from the left rail.
  2. User switches between Form A and Form B (reviewing envelope compatibility hints), selects `Privatbrief` or `Geschäftsbrief`, and adjusts typeface, base font size, line height, alignment, default paragraph spacing, or print marks.
  3. System recalculates DIN 5008 geometry and updates the live preview immediately.
- **Exceptions:**
  - **E1 (Guardrail Breach):** Disallowed font sizes or sub-minimum line heights are unavailable; if a layout change causes overflow in a fixed zone (e.g., `Anschriftfeld`), system warns in German without deleting content.
- **Postconditions:** Letter adheres to the chosen DIN 5008 form and typography rules.

## UC-005: Author and Print a Multi-Page Letter

- **Traces to:** `[VIS-102]`, `[CON-003]`, `[CON-004]`, `[CON-006]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`, `[DOM-035]`
- **Actor:** Letter Author · **Preconditions:** Active letter open.
- **Main Flow:**
  1. User writes content exceeding page 1 capacity.
  2. System automatically flows overflow onto DIN-compliant follow-up pages (`Folgeseiten`), applies the chosen page numbering style, and exposes page navigation in the floating dock.
  3. User prints or saves as PDF.
  4. System outputs all A4 pages cleanly with consistent headers/footers and page numbers.
- **Exceptions:**
  - **E1 (Orphan Closing Prevention):** System keeps `Grußformel` and signature space together with at least the preceding body line or moves the closing block cleanly to the next page.
- **Postconditions:** Multi-page DIN 5008 letter matches preview-to-print across all pages.

## UC-006: Compose Complete Private or Business Letter Zones

- **Traces to:** `[VIS-102]`, `[CON-001]`, `[CON-004]`, `[CON-007]`, `[DOM-004]`, `[DOM-005]`, `[DOM-009]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-017]`, `[DOM-022]`, `[DOM-023]`, `[DOM-031]`, `[DOM-032]`, `[DOM-033]`, `[DOM-034]`
- **Actor:** Letter Author · **Preconditions:** Active letter open in `Brief` mode.
- **Main Flow:**
  1. User configures optional header/footer (`Kopf / Fuß`), assembles domestic or international addresses (`Anschrift`) via `Formular` or `Freitext` with autocomplete, customizes `Informationsblock` groups/icons/dates (`Info`), and writes body (`Formular` or `Freitext`), multiple signers, `Anlagen`, `Verteiler`, and optional `PS` (`Text`).
  2. System provides contextual DIN micro-helpers, auto-shortens overlong return lines, and validates fixed-zone caps in real time.
- **Exceptions:**
  - **E1 (Zone Cap Exceeded):** System caps/warns in German without silent truncation of existing content.
- **Postconditions:** Complete structured letter complies with DIN 5008:2020-03.

## UC-007: Persist, Save, Load & Start From Letter Templates

- **Traces to:** `[VIS-102]`, `[CON-001]`, `[CON-002]`, `[CON-007]`, `[DOM-001]`
- **Actor:** Letter Author · **Preconditions:** App opened in browser.
- **Main Flow:**
  1. System auto-saves edits to local browser storage so page refreshes restore the active draft.
  2. User opens `Vorlagen & Dateien` to export the current letter to a local `.json` file, import a previously saved `.json` file, or load a built-in public template (e.g., *Kündigung*, *Rechnung*).
  3. System loads the document into the editor and updates the preview.
- **Exceptions:**
  - **E1 (Unsaved Overwrite):** Before replacing a modified draft via import or template, system asks for confirmation.
  - **E2 (Invalid/Corrupt File):** System rejects malformed JSON/schema files with a clear German error message and keeps the current draft intact.
- **Postconditions:** Letter state survives reloads and transfers locally via file export/import with zero network egress.

## UC-008: Author Rich-Text Content, Tables, Media & Validated Data

- **Traces to:** `[VIS-103]`, `[CON-001]`, `[CON-004]`, `[CON-006]`, `[DOM-010]`, `[DOM-012]`, `[DOM-021]`, `[DOM-023]`, `[DOM-036]`, `[DOM-037]`
- **Actor:** Letter Author · **Preconditions:** Active letter open in `Brief → Text`.
- **Main Flow:**
  1. User formats `Betreff` and `Brieftext` via the contextual editor toolbar or slash menu (sections, `Teilbetreff`, 2-column blocks, lists, free-standing lines, emphasis, footnotes, tables, images).
  2. User inserts DIN special characters or validated structured data (IBAN, currency, physical units, geo coordinates) and optionally accepts abbreviation suggestions.
  3. System renders DIN-compliant typography and pagination live.
- **Exceptions:**
  - **E1 (Invalid Structured Data):** Inserter rejects invalid values (e.g., failed IBAN checksum) inline before insertion.
  - **E2 (Oversized Media/Table):** System constrains widths to `Textfeld` (`165 mm`) and breaks/moves blocks cleanly across pages.
- **Postconditions:** Rich-text letter remains strictly within DIN 5008 margins and formatting guardrails.

## UC-009: Prepare and Print Matching Envelopes (*Briefhüllen*)

- **Traces to:** `[VIS-103]`, `[CON-004]`, `[CON-006]`, `[CON-008]`, `[DOM-005]`, `[DOM-038]`, `[DOM-039]`
- **Actor:** Letter Author · **Preconditions:** Active letter open.
- **Main Flow:**
  1. User opens `Briefumschlag` from the left rail.
  2. System auto-syncs sender, endorsements, and recipient address from the active letter and renders a live envelope preview (`DL`, `C6/5`, `C5`, or `C4`, windowed or non-windowed).
  3. User optionally detaches sync to customize envelope-only details and prints or saves the envelope as PDF.
- **Exceptions:**
  - **E1 (Windowed Envelope Selected):** When a windowed envelope is selected, system indicates it is a visual alignment check (no address printing needed) unless user switches to direct envelope printing (`Ohne Sichtfenster`).
- **Postconditions:** Envelope layout matches DIN 678-1/DIN 680 and is verified or printed accurately.

## UC-010: Consult and Copy From DIN 5008 References

- **Traces to:** `[VIS-103]`, `[CON-004]`, `[CON-007]`
- **Actor:** Letter Author · **Preconditions:** App opened in browser.
- **Main Flow:**
  1. User opens `DIN-Referenz` from the left rail.
  2. User searches or browses zones/dimensions, abbreviations, zone examples, special-data formats (IBAN, currency, units), and ISO country codes.
  3. User copies an entry to clipboard or triggers one-click insert into the active field.
- **Exceptions:**
  - **E1 (No Search Results):** System displays a German empty-state notice suggesting broader terms.
- **Postconditions:** User applies verified DIN 5008 conventions without leaving the app.
