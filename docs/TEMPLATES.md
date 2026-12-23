# Artifact Templates

Copy-paste reference for all `docs/` item types. Keep optional fields only when they add value.  
_(Excluded from ID validation / traceability checks.)_

---

## 00-context

### `DOM-XXX` — Glossary Term (`00-context/glossary.md`)

```markdown
## DOM-XXX: <Canonical German DIN 5008 Term>

- **English / Code term:** `<camelCaseOrEnglishTerm>`
- **Definition (EN):** <Clear, technology-agnostic explanation in English (no duplicated mm specs).>
- **Definition (DE):** <Klare, technologieunabhängige Erklärung gemäß DIN 5008.>
- **Aliases:** <Optional alternative or domain-specific names.>
- **Related:** `[DOM-YYY]` _(optional peer references within glossary)_
```

### `VIS-XXX` — Vision / Scope (`VIS-001..099`) & Milestones (`VIS-101+`) (`00-context/vision.md`)

```markdown
## VIS-XXX: <Vision | Target Users | Goals | Non-Goals>

- <Concise statement(s), referencing `[DOM-XXX]` where relevant.>
```

```markdown
## VIS-101: M1 — <Milestone Name>

- **Traces to:** `[VIS-003]` _(optional — older `VIS` ID only)_, `[DOM-XXX]` _(optional)_
- **Scope:** <Minimal deliverable slice and outcome.>
- **Exit Criteria:** <What defines milestone completion.>
```

---

## 01-requirements

### `CON-XXX` — Constraint (`01-requirements/constraints.md`)

```markdown
## CON-XXX: <Constraint Title>

- **Traces to:** `[VIS-XXX]` _(Primary)_, `[DOM-XXX]` _(Allowed)_
- **Category:** Technical | Standard | Legal | Budget | Hosting
- **Statement:** <Hard limit using MUST / MUST NOT.>
- **Rationale:** <Why this constraint is non-negotiable.>
```

### `UC-XXX` — Use Case (`01-requirements/use-cases.md`)

```markdown
## UC-XXX: <Use Case Title>

- **Traces to:** `[VIS-101]` _(Primary — milestone or vision)_, `[DOM-XXX]`, `[CON-XXX]` _(Allowed)_
- **Actor:** <Primary actor>
- **Preconditions:** <Required state before flow starts>

### Main Flow

1. <Actor action>
2. <System response>

### Alternative / Exception Flows _(optional)_

- **A1 (<Branch Name>):** <Step X → alternate path>
- **E1 (<Error Name>):** <Step X → error handling>

### Postconditions _(optional)_

- <Observable state after completion>
```

### `REQ-XXX` — Functional Requirement (`01-requirements/functional.md`)

```markdown
## REQ-XXX: <Capability Title>

- **Traces to:** `[UC-XXX]` _(Primary; or `[VIS-XXX]`/`[CON-XXX]` for system-initiated rules)_
- **Statement:** The system SHALL <single, atomic, testable behavior>.
- **Notes / Edge Cases:** <Optional boundary rules, tolerances, or DIN 5008 geometry table.>
```

### `NFR-XXX` — Non-Functional Requirement (`01-requirements/non-functional.md`)

```markdown
## NFR-XXX: <Quality Attribute Title>

- **Traces to:** `[VIS-XXX]` _(Primary)_, `[DOM-XXX]`, `[CON-XXX]`, `[UC-XXX]`, `[REQ-XXX]` _(Allowed)_
- **Category:** Performance | Privacy | Accessibility | Compatibility | Reliability | Security | Maintainability
- **Target:** The system SHALL <measurable, verifiable target>.
```

---

## 02-design

### `DES-XXX` — Design Artifact (`02-design/index.md`)

```markdown
## DES-XXX: <Screen / Flow / Design System Title>

- **Traces to:** `[UC-XXX]`, `[REQ-XXX]` _(Primary)_ | `[DOM-XXX]`, `[VIS-XXX]`, `[CON-XXX]`, `[NFR-XXX]` _(Allowed)_
- **Type:** Design System | Flow | Wireframe | High-Fi Screen | Component
- **Figma:** <Link to specific Figma frame or page>
- **Assets:** `assets/<filename.svg>` _(optional lightweight export)_
- **Notes:** <Key layout rules, interaction details, or states (empty/loading/error).>
```

---

## 03-architecture

### `ARC-XXX` — Architecture View (`03-architecture/overview.md` `ARC-001..099` or `infrastructure.md` `ARC-101..199`)

```markdown
## ARC-XXX: <View Title — e.g., System Context | Containers | Runtime Flow | Cross-Cutting | Deployment>

- **Traces to:** `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]` _(Primary)_ | `[DOM-XXX]`, `[VIS-XXX]`, `[UC-XXX]`, `[DES-XXX]` _(Allowed)_
- **State:** Target Blueprint | As-Built

<Short prose explaining scope and boundaries.>

<!-- Optional Mermaid diagram (flowchart / sequenceDiagram) + component responsibility table -->
```

### `API-XXX` / `DAT-XXX` — Interface or Data Contract (`03-architecture/contracts/<name>.md`)

```markdown
## DAT-XXX: <Schema / Interface / Model Title> _(or `API-XXX`)_

- **Traces to:** `[DOM-XXX]`, `[REQ-XXX]`, `[ARC-XXX]` _(Primary)_ | `[CON-XXX]`, `[NFR-XXX]`, `[DES-XXX]` _(Allowed)_
- **Kind:** Data Schema | State Shape | Internal Interface | External API | Event
- **Definition:**
  <!-- Paste TypeScript interface, JSON Schema, OpenAPI snippet, or field table -->
- **Invariants / Constraints:** <Validation rules, versioning, backward-compatibility notes.>
```

### `ADR-XXX` — Architecture Decision Record (`03-architecture/adr/XXX-short-slug.md`)

```markdown
# ADR-XXX: <Short Decision Title>

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Deprecated | Superseded by `[ADR-YYY]`
- **Traces to:** `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`, `[ARC-XXX]` _(Primary)_ | `[DOM-XXX]`, `[VIS-XXX]`, `[DES-XXX]`, `[API-XXX]`/`[DAT-XXX]` _(Allowed)_
- **Supersedes:** `[ADR-YYY]` _(optional — older ADR only)_

## Context

<Problem, driver, or constraint forcing this decision.>

## Options Considered

1. **<Option A>** — <Pros / Cons>
2. **<Option B>** — <Pros / Cons>

## Decision

<Chosen option and core rationale.>

## Consequences

- **Positive:** <Expected benefits>
- **Trade-offs:** <Accepted downsides, risks, or tech debt>
```

---

## 04-testing

### `TC-XXX` — Test Case (`04-testing/test-plan.md`)

```markdown
## TC-XXX: <Scenario / Verification Title>

- **Traces to:** `[UC-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`, `[API-XXX]`/`[DAT-XXX]` _(Primary)_ | `[DOM-XXX]`, `[CON-XXX]`, `[DES-XXX]` _(Allowed)_
- **Level:** Unit | Integration | E2E | Visual | Manual
- **Preconditions:** <Optional test setup or fixture>
- **Given:** <Initial state>
- **When:** <Action or trigger>
- **Then:** <Observable, verifiable outcome>
- **Automated Verification:** <Optional note — tag test source with `// verifies: [REQ-XXX], [TC-XXX]`>
```
