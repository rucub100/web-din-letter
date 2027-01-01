# web-din-letter — Agent Guide

Static, zero-build, local-first web app for DIN 5008:2020-03 A4 letters (`AGPL-3.0-or-later`).

## Non-Negotiable Invariants

- **Architecture:** Vanilla HTML/CSS/JS, native ES Modules, **Light-DOM Web Components** (no Shadow DOM), JSDoc `// @ts-check`, zero runtime dependencies, zero build step.
- **Pure domain boundary:** `src/letter/` and `src/utils/` MUST have zero DOM/browser imports.
- **Standards & units:** DIN 5008:2020-03, ISO 216 A4 portrait (`210 × 297 mm`), normative units are `mm` and DTP `pt` only (never `px`), `±0.5 mm` tolerance.
- **Privacy & assets:** Zero outbound network requests post-load; self-hosted static `400`/`700` WOFF2 fonts (`src/fonts/`) and inline SVGs (`src/components/icons.js`) only; all paths relative for GitHub Pages (`/web-din-letter/`).
- **UI & output:** German-only UI (`lang="de"`), desktop `≥ 1024 px`, browser print / Save-as-PDF only (`@media print`, `@page { size: A4 portrait; margin: 0; }`).

## Commands

- Typecheck: `npm run typecheck` (`tsc --noEmit -p jsconfig.json`)
- Unit tests: `npm run test:unit` (`node --test tests/unit`)
- Targeted E2E (prefer during iteration): `npx playwright test tests/e2e/<file>.spec.js`
- Full suite (before finishing): `npm test`
- Local static server: `npm run serve`

## Codebase Layout

- `src/letter/` — Pure domain core (`types.js`, `model.js`, `geometry.js`, `fonts.js`, `normalize.js`, `print-filename.js`). Treat `types.js` and `geometry.js` as runtime source of truth for implemented contracts.
- `src/utils/` — Pure helpers (`date.js`, `object.js`).
- `src/store.js` — `EventTarget` immutable-snapshot store (`LetterStore`).
- `src/components/` — Light-DOM custom elements (sidebar tabs, form controls, `<letter-sheet>` + zone renderers/measurement).
- `src/styles/` — Modular CSS (`tokens`, `base`, `primitives`, `forms`, `workspace`, `fonts`, `letter-sheet`).
- `tests/unit/` & `tests/e2e/` — Verification suites; tag automated tests with `// verifies: [REQ-XXX], [TC-XXX]`.

## Selective Spec Reading (Context Budget)

**Do NOT bulk-read `docs/*`.** Retrieve only the exact sections needed for the active task:

1. **Slice entry:** Read the GitHub issue (`gh issue view <n>`) or user-provided IDs; read `docs/NOW.md` only if checkpoint status is needed.
2. **Targeted ID lookup:** `grep` for `^## <ID>:` in `docs/` and read only that section (`offset`/`limit`), rather than entire spec files.
3. **Skip by default:** Do NOT read `docs/02-design/assets/*.pdf` (heavy vision tokens; normative rules are in text specs), `docs/03-architecture/adr/*`, `docs/TEMPLATES.md`, `docs/README.md`, or `docs/00-context/vision.md` unless the task explicitly involves visual wireframe ambiguity, architectural decisions, or editing specs.

### Spec Routing Table

| Need | File | IDs |
| --- | --- | --- |
| Checkpoint / current status | `docs/NOW.md` | — |
| German DIN terms & code names | `docs/00-context/glossary.md` | `DOM-001..030` |
| Hard constraints (units, A4, license, lang) | `docs/01-requirements/constraints.md` | `CON-001..007` |
| User flows & exceptions | `docs/01-requirements/use-cases.md` | `UC-001..002` |
| Normative rules & mm/pt geometry | `docs/01-requirements/functional.md` | `REQ-001..016` |
| Compatibility, privacy, WCAG 2.1 AA | `docs/01-requirements/non-functional.md` | `NFR-001..003` |
| Wireframe notes & M1 vs. deferred UI | `docs/02-design/index.md` | `DES-001..002` |
| System blueprint & GitHub Pages infra | `docs/03-architecture/overview.md`, `infrastructure.md` | `ARC-001..002`, `ARC-101` |
| Letter schema / Form B constants / fonts | `docs/03-architecture/contracts/{letter-model,form-b-geometry,font-catalog}.md` | `DAT-001..003` |
| Test cases & traceability targets | `docs/04-testing/test-plan.md` | `TC-001..013` |
| Architecture decisions (read only if changing arch) | `docs/03-architecture/adr/001..004-*.md` | `ADR-001..004` |

### Quick `REQ` / `TC` Index

- **Typography & defaults:** `REQ-001..003` (sizes/line-height), `REQ-014` (bundled fonts), `TC-001`
- **Form B / A geometry & preview:** `REQ-004..006`, `REQ-015`, `TC-002`, `TC-008`
- **Address field (`Anschrift`):** `REQ-007` (`Zusatz-/Vermerkzone`, `TC-003`), `REQ-008` (`Anschriftzone`, `TC-004`)
- **Information block (`Info`):** `REQ-009`, `TC-005`
- **Text area (`Text`) & capacity:** `REQ-010` (structure, `TC-006`), `REQ-012` (`y ≤ 277 mm`, `TC-007`), `REQ-013` (plain text)
- **Viewport guard & a11y:** `REQ-011`, `NFR-003`, `TC-009`, `TC-012`
- **Print / Save-as-PDF & privacy:** `REQ-016`, `NFR-002`, `TC-010`, `TC-011`, `TC-013`

## Workflow Rules

- **Spec invariant ($\text{spec} \supseteq \text{impl}$):** Never implement undocumented behavior; if a spec change is required, update `docs/` in the same change and follow `docs/README.md` (ID format & upward-only DAG).
