# Vision & Scope

## VIS-001: Problem & Vision
- **Problem:** DIN 5008 letters remain the standard in Germany for formal correspondence (government agencies, companies, employers, service providers — e.g., applications, contract terminations). Word processors need tedious setup; existing web tools are dated or overly rigid.
- **Vision:** A free, open-source, zero-setup, modern web app for DIN 5008 letters with intuitive UI and built-in guardrails so anyone — even without DIN 5008 knowledge — can customize letters without accidental layout errors.

## VIS-002: Target Users
- **Primary:** Private individuals writing formal German letters (*Behörden*, companies, landlords, insurers, employers), including users with no DIN 5008 background.
- **Secondary:** Freelancers, small businesses, and associations (*Vereine*) needing occasional formal correspondence.

## VIS-003: Goals
- **Compliance by construction:** Strict DIN 5008 formatting without user expertise.
- **Zero-setup:** Immediate browser authoring — no install, account, or template config.
- **Guarded customization:** Allow permitted tweaks while blocking DIN 5008 violations.
- **Preview-to-print fidelity:** Live preview matches printed and Save-as-PDF physical layout.
- **Local-first privacy:** Runs entirely in the browser; letter content never leaves the device.

## VIS-004: Non-Goals (Out of Scope)
- **Word processor / free-form layouts:** No arbitrary layouts or non-letter formats (books, posters, flyers, slides).
- **Accounts / cloud / collaboration:** No logins, server storage, or multi-user editing.
- **Postal dispatch:** No print-and-mail integration.
- **Legal advice:** Formal DIN 5008 compliance only, no legal content liability.
- **SLAs / warranty / support:** Free **"as is"**, zero warranty, SLA, or liability.
- **Mobile / small screens:** Desktop viewports only; smartphones/narrow screens unsupported.
- **Multi-language UI:** German-only UI and standard labels; no runtime localization.

## VIS-101: M1 — Minimal Single-Page Letter
- **Traces to:** `[VIS-003]`
- **Scope:** Single-page DIN 5008 letter with one template, plain-text body (no rich text), live preview, and browser print / Save as PDF.
- **Exit Criteria:** User opens the app, composes a single-page plain-text DIN 5008 letter with accurate live preview, and prints or saves it as PDF via browser print.
