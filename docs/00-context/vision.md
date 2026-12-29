# Vision & Scope

> **DAG Rule:** `VIS-XXX` — may reference `[DOM-XXX]` and older `[VIS-XXX]` (`^`) only.  
> **Numbering:** `VIS-001..099` core vision & scope | `VIS-101+` incremental milestones (`M1`, `M2`, …).  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#00-context)

## VIS-001: Problem & Vision

- **Problem:** Despite widespread digitalization, formal letters conforming to DIN 5008 remain the de facto standard in Germany for correspondence with government authorities, companies, employers, and service providers (e.g., applications, contract terminations). General-purpose word processors require non-trivial layout setup to meet the standard, while existing web-based DIN letter tools are either visually dated or overly rigid with very limited customization.
- **Vision:** Provide a free, open-source, zero-setup, modern web application for creating DIN 5008-compliant letters with an intuitive UX/UI and built-in standard guardrails, enabling anyone — even without prior knowledge of DIN 5008 — to author customizable, formally correct letters without accidental layout mistakes.

## VIS-002: Target Users

- **Primary users:** Private individuals writing formal letters according to German DIN 5008 conventions (e.g., to government agencies/_Behörden_, companies, landlords, insurers, or prospective employers), including users with no prior knowledge of the standard.
- **Secondary users:** Freelancers, small businesses, and associations (_Vereine_) needing occasional formal DIN 5008 correspondence.

## VIS-003: Goals

- **DIN 5008 compliance by construction:** Generated letters conform strictly to DIN 5008 layout and formatting rules without requiring the user to know the standard.
- **Zero-setup authoring:** Users can open the web application and produce a finished letter immediately — no installation, account, or manual template configuration.
- **Controlled customization within guardrails:** Users can customize permitted aspects of a letter without being able to accidentally break DIN 5008 compliance.
- **Accurate live preview & print-ready export:** What the user sees matches the printed or exported letter with exact physical layout fidelity.
- **Local-first privacy:** All authoring and document generation run locally in the browser; letter content never leaves the user's device.

## VIS-004: Non-Goals (Out of Scope)

- **General-purpose word processor / free-form layout:** Not competing with full office suites for arbitrary page layouts or non-letter document formats (e.g., books, posters, flyers, slide decks).
- **Accounts, cloud storage, or collaboration:** No user accounts, server-side persistence, or real-time multi-user editing.
- **Physical mail / postal dispatch:** No integration with print-and-mail services.
- **Legal advice or content liability:** Ensures _formal_ DIN 5008 compliance only, not the legal validity of letter content.
- **Enterprise SLAs, warranty, or liability:** The application is provided free of charge, **"as is"**, without warranty, SLA, availability guarantees, commercial support, or liability of any kind.
- **Mobile / small-screen authoring:** The application targets desktop-class viewports large enough to comfortably edit and preview an A4 letter; smartphones and narrow mobile viewports are not supported.
- **Multi-language / non-German UI localization:** Because the application implements the German DIN 5008 standard, the user interface and built-in standard labels are German-only; other UI languages and runtime localization are out of scope.

## VIS-101: M1 — Minimal Single-Page Letter

- **Traces to:** `[VIS-003]`
- **Scope:** End-to-end authoring of a single-page DIN 5008 letter using a single template and a plain-text letter body (no rich-text formatting), with live preview and browser print capability (including browser Save as PDF).
- **Exit Criteria:** A user can open the web application, compose a complete single-page DIN 5008 letter in plain text, view an accurate live preview, and print or save the compliant letter as PDF via the browser print dialog.
