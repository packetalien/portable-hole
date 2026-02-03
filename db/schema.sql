-- TTRPG Gear Manager SQLite schema
-- GURPS-style gear and storage (personal use; reference only)

CREATE TABLE IF NOT EXISTS characters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  st INTEGER DEFAULT 10,
  dx INTEGER DEFAULT 10,
  iq INTEGER DEFAULT 10,
  ht INTEGER DEFAULT 10,
  basic_lift REAL GENERATED ALWAYS AS (st * st / 5.0),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  weight REAL NOT NULL,
  cost INTEGER NOT NULL,
  description TEXT,
  gurps_stats TEXT,
  image_path TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- gurps_stats JSON: { "dr": 0, "damage": "", "st_req": 0, "tl": 0, "notes": "" }

CREATE TABLE IF NOT EXISTS storages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  owner_id INTEGER,
  metadata TEXT,
  slot_limit INTEGER,
  fatigue_cost INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES characters(id)
);

-- type: on_person | backpack | bag_of_holding | apartment | ship_cabin | chest
-- metadata JSON: { "sub_locations": ["bunk", "cabin"], "location": "", "lock_level": 0 }

CREATE TABLE IF NOT EXISTS item_locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  storage_id INTEGER NOT NULL,
  slot TEXT,
  quantity INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(storage_id, slot),
  FOREIGN KEY (item_id) REFERENCES items(id),
  FOREIGN KEY (storage_id) REFERENCES storages(id)
);

CREATE INDEX IF NOT EXISTS idx_item_locations_storage ON item_locations(storage_id);
CREATE INDEX IF NOT EXISTS idx_item_locations_item ON item_locations(item_id);
CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
