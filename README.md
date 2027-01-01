# web-din-letter

A local-first web application for writing and printing **DIN 5008:2020-03** letters directly in the browser.

**Live Demo:** <https://rucub100.github.io/web-din-letter/>

![web-din-letter workspace showing the German authoring sidebar and live DIN 5008 Form B A4 preview](docs/assets/screenshot-m1.png)

## Features

- **DIN 5008:2020-03 Form B (A4):** Millimeter-accurate layout (`210 × 297 mm`) with fold and punch marks, window-envelope address field (`DIN C6`/`DL`), information block, and text area.
- **Live A4 preview & single-page guard:** Real-time WYSIWYG preview with automatic vertical capacity enforcement (`y ≤ 277 mm`) so content never silently overflows onto a second page.
- **Print & Save-as-PDF:** Native browser print output (`@media print`, `@page`) with zero UI chrome and automatic DIN 5008 suggested filenames.
- **Privacy-first & offline-ready:** 100% client-side, zero telemetry, zero outbound network requests after load, and self-hosted static WOFF2 fonts (`IBM Plex Sans` default).
- **Zero-build, zero runtime dependencies:** Vanilla HTML, CSS, ES Modules, and Light-DOM Web Components.
- **Accessible German UI:** `lang="de"`, WCAG 2.1 AA verified, and full keyboard-only authoring and printing.

## Current Scope (M1)

Milestone 1 delivers a complete **single-page Form B** letter workflow for desktop viewports (`≥ 1024 px`) with plain-text body content and browser print/PDF output. Form A, multi-page letters, font/layout controls, and local save/load are planned for later milestones (see [`docs/00-context/vision.md`](docs/00-context/vision.md) and [GitHub Issues](https://github.com/rucub100/web-din-letter/issues)).

## Usage

Open the [Live Demo](https://rucub100.github.io/web-din-letter/) or serve `src/` locally with any static HTTP server (or `npm run serve` — no build step required).

**Printing / Save-as-PDF tip:** Print or save at **100% scale ("Tatsächliche Größe")** with browser headers and footers disabled so the address field aligns accurately with DIN window envelopes.

## Development

The application in `src/` is a zero-build static site (vanilla HTML, CSS, ES Modules, Light-DOM Web Components, and JSDoc). Node.js and `package.json` are strictly dev-only for local serving and automated verification (see [`docs/03-architecture/overview.md`](docs/03-architecture/overview.md) and [`docs/03-architecture/adr/004-dev-only-verification-stack.md`](docs/03-architecture/adr/004-dev-only-verification-stack.md)).

### Prerequisites

- Node.js `>= 22.13` (includes `node:test` and `node:http`)

### Setup

```sh
npm install
npx playwright install # only needed for test:e2e
```

### Commands

| Command | Description |
| --- | --- |
| `npm run serve` | Start the local static server (`tests/server.js`) serving `src/` |
| `npm run typecheck` | Run JSDoc static type checking (`tsc --noEmit -p jsconfig.json`) |
| `npm run test:unit` | Run pure unit tests under `tests/unit/` via `node:test` |
| `npm run test:e2e` | Run Playwright integration, E2E, visual, PDF, and accessibility specs |
| `npm test` | Run `typecheck`, `test:unit`, and `test:e2e` in sequence |

See [`docs/04-testing/test-plan.md`](docs/04-testing/test-plan.md) for the verification strategy and manual physical print checks.

## Documentation

All specifications, designs, and architectural decisions live in [`docs/`](docs/README.md):

- **Current state:** [`docs/NOW.md`](docs/NOW.md)
- **Process, rules & traceability matrix:** [`docs/README.md`](docs/README.md)
- **Vision & context:** [`docs/00-context/vision.md`](docs/00-context/vision.md)

Active work items are tracked via [GitHub Issues](https://github.com/rucub100/web-din-letter/issues) linked to the corresponding items in `docs/`.

## AI-Assisted Development

Parts of this codebase and documentation are authored with AI coding assistants. All architecture, specifications, and design decisions are directed and reviewed by the maintainer, and every change is held to the same static typechecking, unit, cross-browser E2E, visual, PDF, and accessibility checks before merging.

## License

web-din-letter — a free web application for creating DIN 5008-compliant letters.  
Copyright (C) 2026 Ruslan Curbanov

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

Bundled fonts under `src/fonts/` are distributed under the SIL Open Font License 1.1 (see each font directory's `OFL.txt`).
