# Portable Hole — Documentation index

Single doc for architecture, data, testing, and assets. Use headings/anchors for navigation.

## Table of contents

- [Architecture](#architecture)
- [Data layer](#data-layer)
- [UI and state](#ui-and-state)
- [Testing](#testing)
- [Assets](#assets)
- [Index of sections](#index-of-sections)

---

## Architecture

- **Electron**: Main process (`src/main/main.js`) runs Node; creates a `BrowserWindow` and loads either the Vite dev URL (`http://localhost:5173`) or the built renderer (`src/renderer/dist/index.html`).
- **Preload**: `src/main/preload.js` exposes `window.electronAPI` (e.g. `dbGetAll`, `dbRun`, `dbGet`, `dbPath`) via `contextBridge`; renderer uses these for all DB access.
- **Renderer**: Vite + React app in `src/renderer/`. Entry: `index.html` → `main.jsx` → `App.jsx`. Redux store holds characters, items, storages, item_locations, and UI state (active storage, fatigue modal, add-storage modal).
- **Build**: Vite config is `vite.config.mjs` (root `src/renderer`, outDir `dist` relative to root). Electron in production loads `src/renderer/dist/index.html`.

## Data layer

- **SQLite**: `better-sqlite3` in main process. DB path: app userData + `db/gear.db`. Schema and seed in `db/schema.sql` and `db/seed.sql`.
- **Tables**: `characters` (ST/DX/IQ/HT, basic_lift); `items` (name, type, weight, cost, gurps_stats JSON); `storages` (name, type, metadata JSON, slot_limit, fatigue_cost); `item_locations` (item_id, storage_id, slot, quantity).
- **Storage types**: `on_person`, `backpack`, `bag_of_holding`, `apartment`, `ship_cabin`, `chest`, `custom`. Metadata can define `slots` (e.g. belt, back) or `sub_locations` for apartment/ship.

## UI and state

- **Paper doll**: Konva canvas in `PaperDoll.jsx`; slots and equipped items from active storage and item_locations. Mocked in Vitest (no canvas in jsdom).
- **Storage tabs**: Sidebar switches `ui.activeStorageId`; center panel shows that storage’s name and slot list; inventory table shows all item_locations with filters.
- **Apply Switch**: Selected rows are moved to the active storage; if that storage has a fatigue cost, a modal confirms before applying. On Person requires a target slot per selected item.
- **Encumbrance**: `utils/encumbrance.js` (basicLift, encumbranceLevel, encumbranceLabel). Footer shows on-person weight, level, basic lift, and carried total.

## Testing

- **Unit**: Vitest in `src/renderer/utils/encumbrance.test.js`. Run: `npm test`.
- **Integration**: `src/renderer/App.test.jsx` — mock `window.electronAPI`, render App in Provider, assert header and storage/inventory/encumbrance. PaperDoll is mocked.
- **E2E**: Playwright in `e2e/app.spec.js`; `playwright.config.js` starts `npm run preview` (port 4174) and uses baseURL for navigation. Run: `npm run test:e2e` (builds then runs tests).

## Assets

Place assets in `assets/` (or `assets/images/`). Prefer CC0/CC-BY; credit in README or here if required.

- **Paper doll / character bases**
  - [OpenGameArt.org](https://opengameart.org) — search “paper doll” or “humanoid base”; many CC0 layerable bases.
  - [itch.io](https://itch.io/game-assets/free/tag-paperdoll) — free modular character/armor packs (check license per asset).
- **Item icons**
  - [Kenney.nl](https://kenney.nl/assets) — e.g. “RPG Items”, “Game Icons”; CC0.
  - [OpenGameArt.org](https://opengameart.org) — “fantasy item icons” or “rpg icons”; filter by CC0/CC-BY.
- **Storage / UI icons**
  - Flaticon (filter CC) or similar for backpack, chest, ship, house; respect license (e.g. attribution).
- **Mapping**: In DB, set `items.image_path` to a path under `assets/` (or URL). Paper doll slot visuals can be driven by equipped item type in a future layer.

## Index of sections

- [Architecture](#architecture)
- [Data layer](#data-layer)
- [UI and state](#ui-and-state)
- [Testing](#testing)
- [Assets](#assets)
