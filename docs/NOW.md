# NOW — Optional Session Checkpoint

> Lightweight context reload for switching focus, completing milestones, or handing off sessions (not a per-issue DoD requirement).

**Updated:** 2026-12-29  
**Branch:** `feat/spec-first`  
**Phase:** `02-design` in progress → next: `03-architecture`  
**Active Milestone:** `[VIS-101]` — M1: Minimal Single-Page Letter

## Current Focus

Baseline specification for `[VIS-101]` across `00-context` (`VIS-001..004`, `VIS-101`, `DOM-001..027`), `01-requirements` (`CON-001..007`, `UC-001..002`, `REQ-001..016`, `NFR-001..003`), `02-design` (`DES-001..002`), and initial architecture decisions (`ARC-001`, `ADR-001`, `ADR-002`) is in place.

## Next Exact Steps

1. Decide the concrete bundled sans-serif typeface (`REQ-014` / `ADR-001`).
2. Complete `03-architecture` (`ARC-002+` System Context / Containers / Runtime Flow, `ARC-101+` infra, `DAT-XXX` letter model & Form B geometry contracts, `ADR-003+` frontend tech stack).
3. Author `04-testing/test-plan.md` (`TC-XXX`) verifying `REQ-001..016` and `NFR-001..003` before M1 implementation.

## Open Questions / Decisions Needed

- Concrete bundled sans-serif typeface selection (e.g., *Inter* vs. *Liberation Sans* vs. *Noto Sans*) — to be decided in `02-design` / `ADR-XXX`.
- Frontend framework / tech stack — to be decided in `03-architecture/adr/`.

## Active Links / Context

- **Active Issues:** _(link GitHub issue numbers here once created)_
- **Figma:** _(add link in Phase 02)_

## Recently Completed

- Added mobile/small-screen Non-Goal to `VIS-004` (`docs/00-context/vision.md`).
- Authored `UC-001..002` (`docs/01-requirements/use-cases.md`).
- Completed M1 functional requirements `REQ-011..017` (`docs/01-requirements/functional.md`) and linked `[UC-001]` / `[UC-002]` across `REQ-001..017` (`REQ-002` and `REQ-006` scoped beyond M1).
- Authored `NFR-001..003` (`docs/01-requirements/non-functional.md`) covering desktop compatibility, zero-egress privacy, and authoring UI accessibility.
- Authored `ARC-001` (`docs/03-architecture/overview.md`) and `ADR-001` (`docs/03-architecture/adr/001-self-hosted-bundled-fonts.md`) for self-hosted static font bundling.
