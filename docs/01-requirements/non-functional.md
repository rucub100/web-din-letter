# Non-Functional Requirements

> **DAG Rule:** `NFR-XXX` — Primary: `[VIS-XXX]` | Allowed: `[DOM-XXX]`, `[CON-XXX]`, `[UC-XXX]`, `[REQ-XXX]`  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#01-requirements)

## NFR-001: Desktop Viewport & Browser Compatibility

- **Traces to:** `[VIS-001]`, `[VIS-004]`, `[VIS-101]`, `[UC-001]`
- **Category:** Compatibility
- **Target:** The system SHALL provide a fully functional authoring and preview layout on current evergreen desktop browsers (Chrome, Firefox, Edge, Safari) at viewports of at least `1024 px` width with keyboard and pointer input.

## NFR-002: Local-First Privacy & Zero Network Egress

- **Traces to:** `[VIS-003]`, `[VIS-004]`, `[VIS-101]`, `[CON-002]`, `[UC-001]`, `[UC-002]`, `[REQ-014]`, `[REQ-017]`
- **Category:** Privacy
- **Target:** After initial static asset load, the system SHALL transmit zero bytes of user-entered letter content, analytics, telemetry, or third-party requests over the network during authoring, live preview, printing, and PDF download (verifiable via browser network inspection showing `0` outbound requests).

## NFR-003: Authoring UI Accessibility

- **Traces to:** `[VIS-001]`, `[VIS-101]`, `[UC-001]`, `[UC-002]`
- **Category:** Accessibility
- **Target:** The authoring UI SHALL conform to WCAG 2.1 Level AA for text contrast, accessible form labels, visible focus indicators, and full keyboard operability for composing, printing, and downloading a letter (excluding the DIN 5008 letter paper preview itself, whose typography is governed by DIN 5008).
