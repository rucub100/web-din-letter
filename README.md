# web-din-letter

Web application for creating **DIN 5008**-compliant letters.

> **Status:** Rewrite in progress (M1 baseline specification complete).  
> **Live Demo (previous version):** <https://rucub100.github.io/web-din-letter/>

## Documentation

All specifications, designs, and architectural decisions live in [`docs/`](docs/README.md):

- **Current state:** [`docs/NOW.md`](docs/NOW.md)
- **Process, rules & traceability matrix:** [`docs/README.md`](docs/README.md)
- **Vision & context:** [`docs/00-context/vision.md`](docs/00-context/vision.md)

Active work items are tracked via GitHub Issues linked to the corresponding items in `docs/`.

## Development

The application in `src/` is a zero-build static site (vanilla HTML, CSS, ES Modules, Light-DOM Web Components, and JSDoc). Node.js and `package.json` are strictly dev-only for local serving and automated verification (see [`docs/03-architecture/overview.md`](docs/03-architecture/overview.md) and [`docs/03-architecture/adr/004-dev-only-verification-stack.md`](docs/03-architecture/adr/004-dev-only-verification-stack.md)).

### Prerequisites

- Node.js `>= 22.13` (includes `node:test` and `node:http`)

### Setup

```sh
npm install
npx playwright install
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
