# Documentation Rules & Traceability

> **Current Session State:** [`NOW.md`](NOW.md)  
> **Work Tracking:** GitHub Issues ([templates](../.github/ISSUE_TEMPLATE/)) — issues trace into `docs/`, never the reverse.  
> **Templates:** [`TEMPLATES.md`](TEMPLATES.md) (copy-paste blueprints for all ID types)

## ID Registry

| Prefix                | File / Folder                                                                                                          | Purpose                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `DOM-XXX`             | [`00-context/glossary.md`](00-context/glossary.md)                                                                     | Domain terms & DIN 5008 entities            |
| `VIS-XXX`             | [`00-context/vision.md`](00-context/vision.md)                                                                         | Vision, goals, non-goals, milestones        |
| `CON-XXX`             | [`01-requirements/constraints.md`](01-requirements/constraints.md)                                                     | Hard limits (standards, hosting, tech)      |
| `UC-XXX`              | [`01-requirements/use-cases.md`](01-requirements/use-cases.md)                                                         | End-to-end user flows                       |
| `REQ-XXX`             | [`01-requirements/functional.md`](01-requirements/functional.md)                                                       | Observable system behavior (`SHALL`)        |
| `NFR-XXX`             | [`01-requirements/non-functional.md`](01-requirements/non-functional.md)                                               | Quality targets (perf, privacy, a11y)       |
| `DES-XXX`             | [`02-design/index.md`](02-design/index.md) ([`assets/`](02-design/assets/))                                            | UX flows, Figma links & lightweight visuals |
| `ARC-XXX`             | [`03-architecture/overview.md`](03-architecture/overview.md), [`infrastructure.md`](03-architecture/infrastructure.md) | System blueprint & deployment               |
| `API-XXX` / `DAT-XXX` | [`03-architecture/contracts/`](03-architecture/contracts/)                                                             | Data schemas, state & export formats        |
| `ADR-XXX`             | [`03-architecture/adr/`](03-architecture/adr/)                                                                         | Architectural decisions & rationale         |
| `TC-XXX`              | [`04-testing/test-plan.md`](04-testing/test-plan.md)                                                                   | Test strategy & E2E acceptance cases        |

## Rules

- **Declaration format:** Declare items as Markdown headings with 3-digit zero-padded IDs (e.g., `## REQ-001: Title`).
- **Reference syntax:** Wrap every cross-reference in square brackets (e.g., `[REQ-001]`). Automated tests close the loop via comments (`// verifies: [REQ-001], [TC-001]`).
- **Upward only:** Items may only reference items allowed in the matrix below (Row references Column).
- **ID lifecycle:** Never reuse a removed ID; mark it `[DEPRECATED]`.
- **Requirements hierarchy (`VIS` → `UC` → `REQ`):** This project follows a journey-first model rather than separate high-level/low-level requirement layers:
  - `VIS` captures high-level product goals and scope.
  - `UC` describes coarse, end-to-end actor workflows.
  - `REQ` specifies atomic, testable system behaviors derived from a `[UC-XXX]` (or directly from `[VIS-XXX]` / `[CON-XXX]` for system-initiated rules without a user flow).

## Link Matrix

| From \ To        | DOM | VIS | CON | UC  | REQ | NFR | DES | ARC | API / DAT | ADR | TC  | GH  |
| ---------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-------: | :-: | :-: | :-: |
| **00 DOM**       |  -  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
| **00 VIS**       |  o  |  -  |  -  |  -  |  -  |  -  |  -  |  -  |     -     |  -  |  -  |  -  |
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
