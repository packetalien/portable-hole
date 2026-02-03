# Portable Hole

Desktop app for GURPS-style TTRPG gear and storage management (personal use). Track items, encumbrance, and multiple storages (on-person, backpack, apartment, ship cabin, chests) with optional fatigue costs for switching.

> **Note**: This project is for personal use only and is not affiliated with, endorsed by, or a replacement for official GURPS materials. Use your own licensed rulebooks and assets.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Scripts](#scripts)
- [Project layout](#project-layout)
- [Contributing](#contributing)
- [License](#license)
- [Index](#index)
- [Glossary](#glossary)

## Installation

1. **Node**: Use Node 20 or 22 LTS (`engines.node`: `>=20 <23`). Node 25 may install but native modules (e.g. `better-sqlite3`) can fail to build.
2. **Clone and install**:
   ```bash
   git clone <repo-url> Portable-Hole && cd Portable-Hole
   npm install
   ```
3. **First run**: `npm start` builds the renderer then launches Electron.

## Usage

- **Start app**: `npm start` (builds if needed, then opens the desktop window).
- **Development**: In one terminal run `npx vite` (from project root; Vite uses `vite.config.mjs`). In another run `npm run dev` so Electron loads `http://localhost:5173`.
- **Storage tabs**: Switch between On Person, Backpack, Bag of Holding, Apartment, Ship Cabin. Use “+ Add Storage” for custom locations (e.g. chests).
- **Move items**: Select rows in the inventory table, choose target slot for “On Person” if needed, then click “Apply Switch”. Remote storages may prompt for a fatigue (FP) cost.
- **Encumbrance**: Bottom bar shows on-person weight, encumbrance level, and basic lift (ST²/5). Data is stored in SQLite under app user data.

## Scripts

| Script        | Description |
|---------------|-------------|
| `npm start`   | Build renderer (if needed) and run Electron app. |
| `npm run dev` | Run Electron; load renderer from Vite dev server (run `npx vite` separately). |
| `npm run build` | Build renderer to `src/renderer/dist`. |
| `npm run preview` | Serve built renderer at http://localhost:4174. |
| `npm test`   | Run Vitest unit/integration tests. |
| `npm run test:e2e` | Build, then run Playwright e2e tests. |

## Project layout

- `src/main/` — Electron main process (Node): `main.js`, `preload.js`, `db.js`.
- `src/renderer/` — React UI (Vite): `App.jsx`, components, Redux store, `api.js` (IPC to DB).
- `db/` — SQLite schema and seed: `schema.sql`, `seed.sql`.
- `assets/` — Static assets (see [docs/index.md](docs/index.md#assets) for CC asset sources).
- `e2e/` — Playwright e2e tests. `vite.config.mjs` and `vitest.config.js` at repo root.

## Contributing

Open an issue or PR. Keep docs in the five root `.md` files or `docs/index.md`; no new root `.md` or sub-READMEs.

## License

MIT.

---

## Index

- [Installation](#installation)
- [Usage](#usage)
- [Scripts](#scripts)
- [Project layout](#project-layout)
- [Contributing](#contributing)
- [License](#license)
- [Glossary](#glossary)

## Glossary

- **Basic Lift**: GURPS ST²/5 (lbs). Used for encumbrance thresholds.
- **Encumbrance**: None / Light / Medium / Heavy / X-Heavy / Over, from total carried weight vs basic lift.
- **Fatigue cost (FP)**: Optional cost for accessing a storage (e.g. Bag of Holding, apartment); prompted when moving items into that storage.
- **On Person**: Equipped slots (belt, back, hands, etc.) from storage metadata.
- **Storage**: A location (on_person, backpack, bag_of_holding, apartment, ship_cabin, chest, custom) with optional slot list and fatigue cost.
