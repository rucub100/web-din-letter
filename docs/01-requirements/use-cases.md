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
