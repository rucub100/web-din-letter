# Use Cases

> **DAG Rule:** `UC-XXX` — Primary: `[VIS-XXX]` | Allowed: `[DOM-XXX]`, `[CON-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#01-requirements)

## UC-001: Compose and Preview a Single-Page Letter

- **Traces to:** `[VIS-101]`, `[DOM-001]`, `[DOM-003]`, `[DOM-005]`, `[DOM-009]`, `[DOM-023]`, `[CON-003]`, `[CON-004]`
- **Actor:** Letter Author
- **Preconditions:** The user has opened the web application in a supported desktop browser.

### Main Flow

1. The system initializes a new single-page letter using the default `Form B [DOM-003]` `Dokumentvorlage [DOM-001]` and renders a live preview.
2. In any order, the user enters or edits content in the supported letter zones (`Anschriftfeld [DOM-005]`, `Informationsblock [DOM-009]`, and `Textfeld [DOM-023]`).
3. After each edit, the system applies DIN 5008 layout, spacing, and typography rules and updates the live preview in real time.

### Alternative / Exception Flows

- **E1 (Zone Capacity Exceeded):** During step 2, if input exceeds a zone's line, width, or height capacity, the system enforces the zone boundary, prevents layout overflow, and notifies the user.
- **E2 (Single-Page Capacity Reached):** During step 2, if additional input in `Textfeld [DOM-023]` would exceed the single-page vertical boundary, the system prevents overflow beyond one page and notifies the user that the single-page limit has been reached.
- **E3 (Small Viewport):** At step 1 or on resize, if the viewport is narrower than supported, the system displays a blocking small-viewport notice while preserving the in-memory letter state, and automatically resumes authoring once the viewport is widened to the supported minimum.

### Postconditions

- A DIN 5008-compliant single-page letter exists in browser memory and is accurately reflected in the live preview.

## UC-002: Print or Save a Letter via Browser Print

- **Traces to:** `[VIS-101]`, `[VIS-003]`, `[DOM-003]`, `[CON-001]`, `[CON-003]`, `[CON-004]`
- **Actor:** Letter Author
- **Preconditions:** The user has an active single-page letter open in the web application.

### Main Flow

1. The user initiates printing the composed letter.
2. The system prepares an ISO 216 A4 portrait print representation excluding all application UI chrome, sets a suggested document title for browser Save-as-PDF filenames, and opens the browser's print dialog.
3. Using the browser's print dialog, the user prints the letter to a physical printer or saves it as a local PDF without transmitting letter content over the network.

### Alternative / Exception Flows

- **E1 (Print Canceled):** If the user cancels the print dialog, the system restores the application document title and preserves the composed letter in memory without changes.

### Postconditions

- A DIN 5008-compliant A4 copy of the letter has been sent to the user's printer or saved via browser Print-to-PDF, and the in-memory letter state remains unchanged.
