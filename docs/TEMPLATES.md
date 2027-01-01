# Artifact Templates

Copy-paste blueprints for `docs/` (omit unused optional fields; excluded from ID checks; follow [`README.md`](README.md#rules)).

```markdown
## DOM-XXX: <German DIN 5008 Term>

- `<codeTerm>` · Aliases: <opt> · Related: `[DOM-YYY]`
- **EN:** <Conceptual English definition (no mm).>
- **DE:** <Konzeptuelle deutsche Definition gemäß DIN 5008.>
```

```markdown
## VIS-XXX: <Vision | Target Users | Goals | Non-Goals>

- <Concise statements.>

## VIS-101: M1 — <Milestone Name>

- **Traces to:** `[VIS-003]`
- **Scope:** <Minimal slice.> · **Exit Criteria:** <Done condition.>
```

```markdown
## CON-XXX: <Constraint Title>

- **Traces to:** `[VIS-XXX]` · **Category:** Technical | Standard | Legal | Budget | Hosting
- **Statement:** <MUST / MUST NOT rule.> · **Rationale:** <Why non-negotiable.>
```

```markdown
## UC-XXX: <Use Case Title>

- **Traces to:** `[VIS-101]` · **Actor:** <Actor> · **Preconditions:** <State>
- **Main Flow:** 1. <Action> → 2. <Response>
- **Exceptions:** **E1 (<Name>):** <Handling> · **Postconditions:** <End state>
```

```markdown
## REQ-XXX: <Capability Title>

- **Traces to:** `[UC-XXX]`
- **Statement:** The system SHALL <atomic testable behavior>.
- **Rules / Edge Cases:** <Tolerances, tables, or boundary conditions.>
```

```markdown
## NFR-XXX: <Quality Attribute Title>

- **Traces to:** `[VIS-XXX]` · **Category:** Compatibility | Privacy | Accessibility | Performance | Reliability | Security | Maintainability
- **Target:** The system SHALL <measurable target>.
```

```markdown
## DES-XXX: <Design Title>

- **Traces to:** `[UC-XXX]`, `[REQ-XXX]` · **Type:** Wireframe | Flow | Design System | High-Fi | Component
- **Assets / Figma:** `assets/<file>` · **Notes:** <Rules, states, M1 vs. deferred.>
```

```markdown
## ARC-XXX: <View Title>

- **Traces to:** `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`
- **State:** Target Blueprint | As-Built
  <Scope, boundaries, optional diagram/table.>
```

```markdown
## DAT-XXX: <Contract Title>

- **Traces to:** `[DOM-XXX]`, `[REQ-XXX]`, `[ARC-XXX]` · **Kind:** Data Schema | Constants Contract | Asset Registry | Interface
  <TS/JSON schema, constants, or table + invariants.>
```

```markdown
# ADR-XXX: <Decision Title>

- **Date:** YYYY-MM-DD · **Status:** Proposed | Accepted | Deprecated | Superseded by `[ADR-YYY]`
- **Traces to:** `[CON-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`, `[ARC-XXX]`

## Context / ## Alternatives Rejected / ## Decision / ## Consequences
```

```markdown
## TC-XXX: <Verification Title>

- **Traces to:** `[UC-XXX]`, `[REQ-XXX]`, `[NFR-XXX]`, `[DAT-XXX]` · **Level:** Unit | Integration | E2E | Visual | Manual
- **When:** <Setup, fixtures, boundary inputs.>
- **Then:** <Expected conformance; tag tests `// verifies: [REQ-XXX], [TC-XXX]`.>
```
