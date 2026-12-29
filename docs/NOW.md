# NOW

**Updated:** 2026-12-30
**Branch:** `feat/spec-first`
**Phase:** `03-architecture/contracts/` (`DAT-001` done → next: `DAT-002..003`) & `04-testing`  
**Active Milestone:** `[VIS-101]` — M1: Minimal Single-Page Letter

## Current State

- Done: `00-context` (`VIS`, `DOM`), `01-requirements` (`CON`, `UC`, `REQ`, `NFR`), `02-design` (`DES-001..002`).
- In progress: `03-architecture` (`ARC-001..002`, `ARC-101`, `ADR-001..003`, `DAT-001`).

## Next Steps

1. Author remaining `03-architecture/contracts/` (`DAT-002` Form B geometry, typography constants & bundled font catalog; `DAT-003` single-page capacity guardrail & store mutation contract).
2. Author `04-testing/test-plan.md` (`TC-XXX`) before M1 code.

## Open Decisions

- None currently.

## Recently Completed

- Authored `03-architecture/contracts/letter-model.md` (`DAT-001`: versioned `Letter` document schema with defaults and invariants) and aligned `REQ-007` and `REQ-013`.
- Selected and bundled the curated 5-font static WOFF2 catalog (`IBM Plex Sans` default + `Source Sans 3`, `Libertinus Sans`, `Arimo`, `Noto Sans`) with per-family `OFL.txt` licenses in `src/fonts/`, and updated `REQ-014`, `ARC-001..002`, and `ADR-001`.
- Aligned `ADR-001` with browser print / Save-as-PDF (`ADR-002`).
- Accepted `ADR-003` and updated `ARC-001` (vanilla ESM, Light-DOM Web Components, JSDoc) and `ARC-101` (GitHub Pages).
