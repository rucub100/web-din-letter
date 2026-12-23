# Documentation Process, Rules & Traceability

> **Session Checkpoint (optional):** [`NOW.md`](NOW.md)  
> **Work Tracking:** GitHub Issues ([templates](../.github/ISSUE_TEMPLATE/)) — issues trace into `docs/`, never the reverse.  
> **Templates:** [`TEMPLATES.md`](TEMPLATES.md) (copy-paste blueprints for all ID types)

## Spec-First, Iterative & Incremental Process

This repository follows a **spec-first**, **iterative**, and **incremental** workflow (a lightweight iterative waterfall organized by milestones):

1. **MVP spec before first code:** Before writing implementation code for Milestone 1 (`VIS-101`), author the baseline specification across `00-context` → `04-testing` for that slice.
2. **Core invariant ($\text{spec} \supseteq \text{impl}$):** Specification and implementation do not have to move in lockstep across milestones. Specs (`DOM`, `UC`, `REQ`, `DES`, `TC`) may run ahead into future milestones, **but the spec must never fall behind the implementation**.
3. **Iteration loop per milestone:**
   - **Specify:** Define or refine milestone scope (`VIS-101+`), domain terms (`DOM`), requirements (`CON`, `UC`, `REQ`, `NFR`), design (`DES`), architecture/contracts (`ARC`, `DAT`/`API`, `ADR`), and verification cases (`TC`).
   - **Implement:** Deliver vertical slices via GitHub Issues (`Story` / `Bug` / larger `Task`) traced to `docs/`, closing the loop in automated tests with `// verifies: [REQ-XXX], [TC-XXX]`.
   - **Reconcile as you go:** Whenever implementation uncovers edge cases, better designs, or trade-offs, update the affected `docs/` (`REQ`/`DAT`/`ARC`) or record an `ADR-XXX` in the same change, and promote `ARC` views from `Target Blueprint` to `As-Built`.
   - **Iterate:** Advance to the next milestone (`VIS-102+`) or refine existing slices.
4. **Lightweight tracking boundary:**
   - Use GitHub Issues for implementation slices (`Story`, `Bug`) and larger architecture/infra `Task`s.
   - Small spec clarifications and refinements can be committed directly to `docs/` without an issue.
   - `docs/NOW.md` is an optional session checkpoint (updated when switching focus, completing a milestone, or handing off context), not a mandatory per-issue gate.

## Language & Terminology

- **`DOM` means Domain**.
- **German `DOM-XXX` terms, English everywhere else:** Because **DIN 5008** is a German standard, all `DOM-XXX` entries in [`00-context/glossary.md`](00-context/glossary.md) use the canonical **German DIN 5008 term** as their heading, provide definitions in **both English and German**, and declare an explicit **English / Code term** mapping.
- **Spec prose:** All other documents (`VIS`, `CON`, `UC`, `REQ`, `NFR`, `DES`, `ARC`, `ADR`, `TC`) are written in **English**, referencing German domain terms via their ID (e.g., `Anschriftfeld [DOM-003]`).
- **Contracts & code:** `DAT-XXX`/`API-XXX` schemas and all implementation identifiers use **English**, following the canonical `English / Code term` defined in [`00-context/glossary.md`](00-context/glossary.md) to avoid translation drift.
- **Single source of truth for DIN 5008 measurements:**
  - `DOM-XXX`: conceptual definitions and structural relationships (no duplicated layout numbers).
  - `CON-XXX`: normative standard commitment (e.g., DIN 5008 edition/forms).
  - `REQ-XXX`: exact observable mm dimensions, coordinates, and tolerances (directly testable via `TC-XXX`).
  - `DAT-XXX`: typed data structures and geometry constants representing those rules in code.

## ID Registry

| Prefix                | File / Folder                                                                                                          | Purpose                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `DOM-XXX`             | [`00-context/glossary.md`](00-context/glossary.md)                                                                     | German DIN 5008 domain terms, EN/DE definitions & code names |
| `VIS-XXX`             | [`00-context/vision.md`](00-context/vision.md)                                                                         | Core vision/scope (`VIS-001..099`) & milestones (`VIS-101+`) |
| `CON-XXX`             | [`01-requirements/constraints.md`](01-requirements/constraints.md)                                                     | Hard limits (standards, hosting, tech)                       |
| `UC-XXX`              | [`01-requirements/use-cases.md`](01-requirements/use-cases.md)                                                         | End-to-end user flows                                        |
| `REQ-XXX`             | [`01-requirements/functional.md`](01-requirements/functional.md)                                                       | Observable system behavior & DIN 5008 geometry (`SHALL`)     |
| `NFR-XXX`             | [`01-requirements/non-functional.md`](01-requirements/non-functional.md)                                               | Quality targets (perf, privacy, a11y)                        |
| `DES-XXX`             | [`02-design/index.md`](02-design/index.md) ([`assets/`](02-design/assets/))                                            | UX flows, Figma links & lightweight visuals                  |
| `ARC-XXX`             | [`03-architecture/overview.md`](03-architecture/overview.md), [`infrastructure.md`](03-architecture/infrastructure.md) | System blueprint (`ARC-001..099`) & infra (`ARC-101..199`)   |
| `API-XXX` / `DAT-XXX` | [`03-architecture/contracts/`](03-architecture/contracts/)                                                             | Data schemas, state, ports & export formats                  |
| `ADR-XXX`             | [`03-architecture/adr/`](03-architecture/adr/)                                                                         | Architectural decisions & rationale (`NNN-short-slug.md`)    |
| `TC-XXX`              | [`04-testing/test-plan.md`](04-testing/test-plan.md)                                                                   | Test strategy & acceptance/verification cases                |

## Rules

- **Declaration format:**
  - Multi-item files: H2 headings with 3-digit zero-padded IDs (`## REQ-001: Title`).
  - One-item-per-file (`ADR`): H1 heading (`# ADR-001: Title`) with matching 3-digit filename (`001-short-slug.md`).
  - Keep IDs flat (no sub-IDs like `REQ-001.1`).
- **Numbering ranges:**
  - `VIS-001..099` = Problem & Vision, Target Users, Goals, Non-Goals; `VIS-101+` = Milestones (`M1`, `M2`, …).
  - `ARC-001..099` = `03-architecture/overview.md`; `ARC-101..199` = `03-architecture/infrastructure.md`.
- **Reference syntax:** Wrap every cross-reference in square brackets (e.g., `[REQ-001]`). Automated tests close the loop via comments (`// verifies: [REQ-001], [TC-001]`).
- **Upward only:** Cross-layer references must follow the link matrix below (Row references Column), keeping the inter-layer graph strictly acyclic.
- **ID lifecycle:** Never reuse a removed ID; mark it `[DEPRECATED]`.
- **Requirements hierarchy (`VIS` → `UC` → `REQ`):** This project follows a journey-first model rather than separate high-level/low-level requirement layers:
  - `VIS` captures product goals, scope (`VIS-001..099`), and incremental milestones (`VIS-101+`).
  - `UC` describes coarse, end-to-end actor workflows linked to their milestone (`[VIS-101+]`).
  - `REQ` specifies atomic, testable system behaviors derived from a `[UC-XXX]` (or directly from `[VIS-XXX]` / `[CON-XXX]` for system-initiated rules without a user flow).

## Link Matrix

| From \ To        | DOM | VIS | CON | UC  | REQ | NFR | DES | ARC | API / DAT | ADR | TC  | GH  |
| ---------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-------: | :-: | :-: | :-: |
| **00 DOM**       |  o  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **00 VIS**       |  o  |  ^  |  -  |  -  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **01 CON**       |  o  |  X  |  -  |  -  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **01 UC**        |  o  |  X  |  o  |  -  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **01 REQ**       |  o  |  o  |  o  |  X  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **01 NFR**       |  o  |  X  |  o  |  o  |  o  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **02 DES**       |  o  |  o  |  o  |  X  |  X  |  o  |  -  |  -  |     -     |  -  |  -  |  -  |
| **03 ARC**       |  o  |  o  |  X  |  o  |  X  |  X  |  o  |  -  |     -     |  -  |  -  |  -  |
| **03 API / DAT** |  X  |  -  |  o  |  -  |  X  |  o  |  o  |  X  |     -     |  -  |  -  |  -  |
| **03 ADR**       |  o  |  o  |  X  |  -  |  X  |  X  |  o  |  X  |     o     |  ^  |  -  |  -  |
| **04 TC**        |  o  |  -  |  o  |  X  |  X  |  X  |  o  |  -  |     X     |  -  |  -  |  -  |
| **GH Issue**     |  o  |  o  |  o  |  X  |  X  |  o  |  X  |  o  |     X     |  o  |  X  |  -  |

**Legend:** `X` Primary | `o` Allowed | `^` Older ID only (same type) | `-` Forbidden
