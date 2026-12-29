# NOW

**Updated:** 2026-12-29  
**Branch:** `feat/spec-first`  
**Phase:** `03-architecture` → next: `contracts/` (`DAT-XXX`) & `04-testing`  
**Active Milestone:** `[VIS-101]` — M1: Minimal Single-Page Letter

## Current State

- Done: `00-context` (`VIS`, `DOM`), `01-requirements` (`CON`, `UC`, `REQ`, `NFR`), `02-design` (`DES-001..002`).
- In progress: `03-architecture` (`ARC-001..002`, `ARC-101`, `ADR-001..003`).

## Next Steps

1. Author `03-architecture/contracts/` (`DAT-XXX` letter model & Form B geometry) and remaining `ARC` views if needed.
2. Author `04-testing/test-plan.md` (`TC-XXX`) before M1 code.

## Open Decisions

- None currently.

## Recently Completed

- Selected and bundled the curated 5-font static WOFF2 catalog (`IBM Plex Sans` default + `Source Sans 3`, `Libertinus Sans`, `Arimo`, `Noto Sans`) with per-family `OFL.txt` licenses in `src/fonts/`, and updated `REQ-014`, `ARC-001..002`, and `ADR-001`.
- Aligned `ADR-001` with browser print / Save-as-PDF (`ADR-002`).
- Accepted `ADR-003` and updated `ARC-001` (vanilla ESM, Light-DOM Web Components, JSDoc) and `ARC-101` (GitHub Pages).
