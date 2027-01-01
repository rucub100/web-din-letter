# Documentation Process, Rules & Traceability

> **Checkpoint:** [`NOW.md`](NOW.md) (optional) · **Issues:** [templates](../.github/ISSUE_TEMPLATE/) (trace into `docs/`, never reverse) · **Templates:** [`TEMPLATES.md`](TEMPLATES.md)

## Workflow (Spec-First, Iterative, Incremental)

1. **MVP spec first:** Author baseline specs (`00-context` → `04-testing`) for `VIS-101` before M1 code.
2. **Invariant ($\text{spec} \supseteq \text{impl}$):** Specs may run ahead into future milestones, never behind implementation.
3. **Milestone loop:** **Specify** (`VIS-101+`, `DOM`, `CON`, `UC`, `REQ`, `NFR`, `DES`, `ARC`, `DAT`/`API`, `ADR`, `TC`) → **Implement** via GitHub Issues (`Story`, `Bug`, larger `Task`) closed by automated tests (`// verifies: [REQ-XXX], [TC-XXX]`) → **Reconcile** (`REQ`/`DAT`/`ARC` or `ADR-XXX` in the same change; promote `ARC` `Target Blueprint` → `As-Built`) → **Iterate**.
4. **Tracking:** Use issues for vertical slices and larger arch/infra tasks; commit small spec refinements directly. Update `NOW.md` optionally at focus switches, milestone completion, or handoffs.

## Language & Single Source of Truth

- **`DOM` = Domain:** German DIN 5008 H2 headings with EN/DE definitions and an `English / Code term`.
- **English elsewhere:** All other specs use English (`Traces to:` links; inline `[DOM-XXX]` only where needed). Contracts (`DAT`/`API`) and code use the glossary's `English / Code term`.
- **DIN 5008 measurements:** `DOM` = concepts (no mm) · `CON` = standard edition · `REQ` = exact mm/pt dimensions & tolerances (tested via `TC`) · `DAT` = typed schemas & geometry constants.

## ID Registry

| Prefix          | Path                                                                                                                   | Purpose                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `DOM-XXX`       | [`00-context/glossary.md`](00-context/glossary.md)                                                                     | German DIN 5008 terms, EN/DE definitions & code names |
| `VIS-XXX`       | [`00-context/vision.md`](00-context/vision.md)                                                                         | Vision/scope (`001..099`) & milestones (`101+`)       |
| `CON-XXX`       | [`01-requirements/constraints.md`](01-requirements/constraints.md)                                                     | Hard limits (standards, legal, hosting)               |
| `UC-XXX`        | [`01-requirements/use-cases.md`](01-requirements/use-cases.md)                                                         | End-to-end user flows                                 |
| `REQ-XXX`       | [`01-requirements/functional.md`](01-requirements/functional.md)                                                       | Observable behavior & DIN 5008 geometry (`SHALL`)     |
| `NFR-XXX`       | [`01-requirements/non-functional.md`](01-requirements/non-functional.md)                                               | Quality targets (compatibility, privacy, a11y)        |
| `DES-XXX`       | [`02-design/index.md`](02-design/index.md) ([`assets/`](02-design/assets/))                                            | Wireframes, UX flows & visual assets                  |
| `ARC-XXX`       | [`03-architecture/overview.md`](03-architecture/overview.md), [`infrastructure.md`](03-architecture/infrastructure.md) | System blueprint (`001..099`) & infra (`101..199`)    |
| `API`/`DAT-XXX` | [`03-architecture/contracts/`](03-architecture/contracts/)                                                             | Data schemas, geometry & asset contracts              |
| `ADR-XXX`       | [`03-architecture/adr/`](03-architecture/adr/)                                                                         | Decisions (`NNN-short-slug.md`)                       |
| `TC-XXX`        | [`04-testing/test-plan.md`](04-testing/test-plan.md)                                                                   | Test strategy & verification cases                    |

## Rules

- **Format:** Zero-padded H2 (`## REQ-001: Title`) for multi-item files; H1 + `NNN-short-slug.md` for ADRs. Flat IDs only (no `REQ-001.1`). Never reuse removed IDs (`[DEPRECATED]`).
- **References:** Bracket all IDs (`[REQ-001]`). Tests close traceability via `// verifies: [REQ-001], [TC-001]`.
- **Journey-first & Acyclic DAG:** `VIS` → `UC` → `REQ` (or `VIS`/`CON` → `REQ` for system rules). Follow the upward-only Link Matrix (row references column):

| From \ To      | DOM | VIS | CON | UC  | REQ | NFR | DES | ARC | DAT | ADR | TC  | GH  |
| -------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **00 DOM**     |  o  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |
| **00 VIS**     |  o  |  ^  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |
| **01 CON**     |  o  |  X  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |
| **01 UC**      |  o  |  X  |  o  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |
| **01 REQ**     |  o  |  o  |  o  |  X  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |
| **01 NFR**     |  o  |  X  |  o  |  o  |  o  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |
| **02 DES**     |  o  |  o  |  o  |  X  |  X  |  o  |  -  |  -  |  -  |  -  |  -  |  -  |
| **03 ARC**     |  o  |  o  |  X  |  o  |  X  |  X  |  o  |  -  |  -  |  -  |  -  |  -  |
| **03 DAT/API** |  X  |  -  |  o  |  -  |  X  |  o  |  o  |  X  |  -  |  -  |  -  |  -  |
| **03 ADR**     |  o  |  o  |  X  |  -  |  X  |  X  |  o  |  X  |  o  |  ^  |  -  |  -  |
| **04 TC**      |  o  |  -  |  o  |  X  |  X  |  X  |  o  |  -  |  X  |  -  |  -  |  -  |
| **GH Issue**   |  o  |  o  |  o  |  X  |  X  |  o  |  X  |  o  |  X  |  o  |  X  |  -  |

`X` Primary · `o` Allowed · `^` Older same-type ID only · `-` Forbidden
