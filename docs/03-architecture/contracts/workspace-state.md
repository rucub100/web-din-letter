# Workspace State & Local Persistence Contract

## DAT-004: Workspace Preferences & Local Storage Envelopes

- **Traces to:** `[DOM-005]`, `[DOM-019]`, `[DOM-020]`, `[DOM-038]`, `[REQ-017]`, `[REQ-018]`, `[REQ-019]`, `[REQ-020]`, `[REQ-021]`, `[REQ-022]`, `[REQ-039]`, `[NFR-002]`, `[NFR-004]`, `[NFR-005]`, `[NFR-006]`, `[ARC-001]`, `[ARC-002]`, `[CON-001]`, `[CON-002]`, `[DES-003]`, `[DES-004]`, `[DES-005]`
- **Kind:** Data Schema / State Shape

Client-only UI view preferences and local-browser persistence envelopes (M2). Strictly separated from the portable `Letter` document schema so `.json` letter exports and built-in template loads never leak or overwrite browser UI state.

```ts
type ThemeMode = "system" | "light" | "dark";
type RailMode = "letter" | "layout" | "templates"; // M3 extends with 'envelope' | 'reference'
type LetterTabId = "headerFooter" | "address" | "info" | "text";

type CanvasZoomState =
  | { mode: "fit" }
  | { mode: "custom"; percent: number }; // integer clamped to 50..200

interface PreviewOverlays {
  windowMask: boolean; // default: false (DL / C6/5 DIN 680 window alignment check)
  zoneGuides: boolean; // default: false (DIN 5008 zone boundaries & mm labels)
  marginGuides: boolean; // default: false (Heftrand / Textfeld guides)
}

interface WorkspacePreferences {
  schemaVersion: 1;
  theme: ThemeMode; // default: 'system' (resolves prefers-color-scheme)
  sidebarWidthPx: number; // default: 420, clamped to 320..560
  sidebarCollapsed: boolean; // default: false
  activeRailMode: RailMode; // default: 'letter'
  activeLetterTab: LetterTabId; // default: 'address'
  canvasZoom: CanvasZoomState; // default: { mode: 'fit' }
  overlays: PreviewOverlays;
  defaultSalutation: string; // default: '' (user-configurable preset for new letters)
}

interface DraftStorageEnvelope {
  schemaVersion: 1;
  savedAt: string; // ISO 8601 UTC timestamp
  letter: unknown; // validated & migrated via Letter contract (schemaVersion 1 | 2)
}

const WORKSPACE_BOUNDS = {
  sidebarMinWidthPx: 320,
  sidebarMaxWidthPx: 560,
  sidebarDefaultWidthPx: 420,
  canvasZoomMinPercent: 50,
  canvasZoomMaxPercent: 200,
  canvasZoomStepPercent: 10,
  draftSaveDebounceMs: 300, // ≤ 500 ms per [REQ-019]
} as const;

const STORAGE_KEYS = {
  draft: "web-din-letter:draft:v1",
  preferences: "web-din-letter:preferences:v1",
} as const;
```

### Invariants

1. **Strict document/UI separation:** `WorkspacePreferences` MUST NOT be embedded inside exported `.json` letter files (`[REQ-041]`) or built-in templates (`[REQ-042]`). Loading a template or importing a `.json` file updates only the active `Letter` draft, leaving theme, zoom, sidebar, and overlays untouched.
2. **Clamping & fallback:** Unknown keys, corrupted JSON, or out-of-range numbers (`sidebarWidthPx`, `canvasZoom.percent`) silently fall back to clamped defaults on load without throwing.
3. **Reload durability (`[REQ-019]`, `[NFR-004]`):** Draft writes are debounced (`≤ 500 ms`) and flushed on `pagehide`/`visibilitychange` (`hidden`) where supported. Storage unavailability (e.g., private browsing quota exceeded) surfaces a non-blocking German notice while keeping in-memory authoring functional.
4. **No theme bleed into letter sheet (`[REQ-021]`):** `theme` toggles UI chrome tokens only; A4 sheet paper background and ink tokens remain invariant across Light/Dark themes and `@media print`.
5. **Local-only privacy (`[NFR-002]`):** All persistence uses browser-local storage with zero network transmission.
