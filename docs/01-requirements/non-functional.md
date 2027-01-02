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

## NFR-004: Browser Reload State Durability

- **Traces to:** `[VIS-102]`, `[UC-007]`, `[REQ-019]` · **Category:** Reliability
- **Target:** The system SHALL restore `100%` of the last debounced letter state (including content, form selection, typography, and embedded local assets) within `≤ 300 ms` of a browser reload across supported evergreen desktop browsers, without data corruption if closed mid-edit.

## NFR-005: Interactive Authoring & Canvas Zoom Responsiveness

- **Traces to:** `[VIS-102]`, `[VIS-103]`, `[UC-003]`, `[UC-005]`, `[REQ-018]`, `[REQ-027]` · **Category:** Performance
- **Target:** Canvas zoom (`Ctrl + Wheel`) and live preview updates on multi-page letters (up to `10` pages with tables/formatting) SHALL maintain responsive input latency (`≤ 100 ms` keystroke-to-preview update; smooth `≥ 30 fps` zoom scaling) on standard desktop hardware.

## NFR-006: Theme Contrast & Keyboard Accessibility Parity

- **Traces to:** `[VIS-102]`, `[UC-003]`, `[REQ-021]`, `[REQ-023]`, `[REQ-024]`, `[REQ-039]` · **Category:** Accessibility
- **Target:** Both Light and Dark UI themes (including modals, command palette, floating dock, and autocomplete popovers) SHALL maintain WCAG 2.1 Level AA contrast (`≥ 4.5:1` normal text, `≥ 3:1` UI components) and full keyboard focus trapping/restoration.
