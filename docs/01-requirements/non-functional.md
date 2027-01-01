# Non-Functional Requirements

## NFR-001: Desktop Viewport & Browser Compatibility

- **Traces to:** `[VIS-001]`, `[VIS-004]`, `[VIS-101]`, `[UC-001]` · **Category:** Compatibility
- **Target:** The system SHALL provide a fully functional authoring and preview layout on current evergreen desktop browsers (Chrome, Firefox, Edge, Safari) at viewports `≥ 1024 px` wide with keyboard and pointer input.

## NFR-002: Local-First Privacy & Zero Network Egress

- **Traces to:** `[VIS-003]`, `[VIS-004]`, `[VIS-101]`, `[CON-002]`, `[UC-001]`, `[UC-002]`, `[REQ-014]`, `[REQ-016]` · **Category:** Privacy
- **Target:** After initial static asset load, the system SHALL send `0` bytes of letter content, analytics, telemetry, or third-party traffic during authoring, live preview, and printing (`0` outbound network requests).

## NFR-003: Authoring UI Accessibility

- **Traces to:** `[VIS-001]`, `[VIS-101]`, `[UC-001]`, `[UC-002]` · **Category:** Accessibility
- **Target:** The authoring UI SHALL conform to WCAG 2.1 Level AA for text contrast, accessible form labels, visible focus indicators, and full keyboard operability for composing and printing a letter (excluding the DIN 5008 paper preview, whose typography is governed by DIN 5008).
