# Artifact Templates

Copy-paste reference for all `docs/` item types. Keep optional fields only when they add value.  
_(Excluded from ID validation / traceability checks.)_

---

## 00-context

### `DOM-XXX` — Glossary Term (`00-context/glossary.md`)

```markdown
## DOM-XXX: <Term / Core Entity>

- **Definition:** <Clear, technology-agnostic explanation.>
- **Aliases:** <Optional alternative domain-standard names. or>
```

### `VIS-XXX` — Vision / Scope Item (`00-context/vision.md`)

```markdown
## VIS-XXX: <Section Goals Milestones Non-Goals Target Title Users Vision | —>

- <Concise `[DOM-XXX]` referencing relevant. statement(s), where>
```

---

## 01-requirements

### `CON-XXX` — Constraint (`01-requirements/constraints.md`)

```markdown
## CON-XXX: <Constraint Title>

- **Traces to:** `[VIS-XXX]` _(Primary)_, `[DOM-XXX]` _(Allowed)_
- **Category:** Technical | Standard | Legal | Budget | Hosting
- **Statement:** <Hard / MUST NOT. limit using>
- **Rationale:** <Why constraint is non-negotiable. this>
```

### `UC-XXX` — Use Case (`01-requirements/use-cases.md`)

```markdown
## UC-XXX: <Use Case Title>

- **Traces to:** `[VIS-XXX]` _(Primary)_, `[DOM-XXX]`, `[CON-XXX]` _(Allowed)_
- **Actor:** <Primary actor>
- **Preconditions:** <Required before flow starts state>

### Main Flow

1. <Actor action>
2. <System response>

### Alternative / Exception Flows _(optional)_

- **A1 (<Branch>):** <Step X alternate path →>
- **E1 (<Error>):** <Step X error handling →>

### Postconditions _(optional)_

- <Observable after completion state>
```

### `REQ-XXX` — Functional Requirement (`01-requirements/functional.md`)

```markdown
## REQ-XXX: <Capability Title>

- **Traces to:** `[UC-XXX]` _(Primary; or `[VIS-XXX]`/`[CON-XXX]` for system-initiated rules)_
- **Statement:** The system SHALL <single, atomic, testable behavior>.
- **Notes / Edge Cases:** <Optional `REQ-XXX.1`, `REQ-XXX.2`. boundary or rules sub-items>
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
## DES-XXX: <Screen / Design Flow System Title>

- **Traces to:** `[UC-XXX]`, `[REQ-XXX]` _(Primary)_ | `[DOM-XXX]`, `[VIS-XXX]`, `[CON-XXX]`, `[NFR-XXX]` _(Allowed)_
- **Type:** Design System | Flow | Wireframe | High-Fi Screen | Component
- **Figma:** <Link frame or page specific to>
- **Assets:** `assets/<filename.svg>` _(optional lightweight export)_
- **Notes:** <Key (empty/loading/error), details. interaction layout or rules, states>
```

---

## 03-architecture

### `ARC-XXX` — Architecture View (`03-architecture/overview.md` or `infrastructure.md`)

```markdown
## ARC-XXX: <View Containers Context Cross-Cutting Deployment Flow Runtime System Title e.g. | —>

- **Traces to:** `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]` _(Primary)_ | `[DOM-XXX]`, `[VIS-XXX]`, `[UC-XXX]`, `[DES-XXX]` _(Allowed)_
- **State:** Target Blueprint | As-Built

<Short and boundaries. explaining prose scope>

<!-- Optional Mermaid diagram (flowchart / sequenceDiagram) + component responsibility table -->
```

### `API-XXX` / `DAT-XXX` — Interface or Data Contract (`03-architecture/contracts/<name>.md`)

```markdown
## DAT-XXX: <Schema / Interface Model Title> _(or `API-XXX`)_

- **Traces to:** `[DOM-XXX]`, `[REQ-XXX]`, `[ARC-XXX]` _(Primary)_ | `[CON-XXX]`, `[NFR-XXX]`, `[DES-XXX]` _(Allowed)_
- **Kind:** Data Schema | State Shape | Internal Interface | External API | Event
- **Definition:**
  <!-- Paste TypeScript interface, JSON Schema, OpenAPI snippet, or field table -->
- **Invariants / Constraints:** <Validation backward-compatibility notes. rules, versioning,>
```

### `ADR-XXX` — Architecture Decision Record (`03-architecture/adr/XXXX-short-slug.md`)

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

<Chosen and core option rationale.>

## Consequences

- **Positive:** <Expected benefits>
- **Trade-offs:** <Accepted debt downsides, or risks, tech>
```

---

## 04-testing

### `TC-XXX` — Test Case (`04-testing/test-plan.md`)

```markdown
## TC-XXX: <Scenario / Title Verification>

- **Traces to:** `[UC-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`, `[API-XXX]`/`[DAT-XXX]` _(Primary)_ | `[DOM-XXX]`, `[CON-XXX]`, `[DES-XXX]` _(Allowed)_
- **Level:** Unit | Integration | E2E | Visual | Manual
- **Preconditions:** <Optional fixture or setup test>
- **Given:** <Initial state>
- **When:** <Action or trigger>
- **Then:** <Observable, verifiable outcome>
- **Automated Verification:** <Optional [REQ-XXX]`[TC-XXX],`// note source tag test verifies: with —>
```
