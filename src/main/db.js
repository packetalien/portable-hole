const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

function getUserDataPath() {
  try {
    const { app } = require('electron');
    return app.getPath('userData');
  } catch {
    return path.join(process.cwd(), 'userData');
  }
}
let dbPath = null;

function getDbPath() {
  if (dbPath) return dbPath;
  const base = process.env.ELECTRON_USER_DATA || getUserDataPath();
  dbPath = path.join(base, 'db', 'gear.db');
  return dbPath;
}

let db = null;

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getDb() {
  if (db) return db;
  const fullPath = getDbPath();
  ensureDir(path.dirname(fullPath));
  db = new Database(fullPath);
  db.pragma('journal_mode = WAL');
  const schemaPath = path.join(__dirname, '../../db/schema.sql');
  const seedPath = path.join(__dirname, '../../db/seed.sql');
  if (fs.existsSync(schemaPath)) {
    db.exec(fs.readFileSync(schemaPath, 'utf8'));
  }
  if (fs.existsSync(seedPath)) {
    const counts = db
      .prepare(
        `SELECT
          (SELECT COUNT(*) FROM items) AS items,
          (SELECT COUNT(*) FROM storages) AS storages,
          (SELECT COUNT(*) FROM item_locations) AS locations`
      )
      .get();
    const shouldSeed = !counts || counts.items === 0 || counts.storages === 0 || counts.locations === 0;
    if (shouldSeed) {
      db.exec(fs.readFileSync(seedPath, 'utf8'));
    }
  }

  ensureBaselineItemsAndStorages(db);
  return db;
}

function run(sql, params = []) {
  const database = getDb();
  const stmt = database.prepare(sql);
  const first = sql.trimStart().toUpperCase();
  if (first.startsWith('SELECT')) {
    return stmt.all(...params);
  }
  const info = stmt.run(...params);
  return { changes: info.changes, lastInsertRowid: info.lastInsertRowid };
}

function getAll(sql, params = []) {
  return getDb().prepare(sql).all(...params);
}

function get(sql, params = []) {
  return getDb().prepare(sql).get(...params);
}

module.exports = { getDb, run, getAll, get, getDbPath };

function ensureBaselineItemsAndStorages(database) {
  const ensureItem = database.prepare(
    'INSERT INTO items (name, type, weight, cost, description, gurps_stats) SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM items WHERE name = ?)'
  );
  const ensureStorage = database.prepare(
    'INSERT INTO storages (name, type, owner_id, metadata, slot_limit, fatigue_cost) SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM storages WHERE name = ?)'
  );

  ensureItem.run('Backpack', 'container', 3, 60, 'Holds gear.', '{"tl":0}', 'Backpack');
  ensureItem.run('Belt', 'container', 1, 20, 'Leather belt for gear.', '{"tl":0}', 'Belt');
  ensureItem.run('Belt Pouch', 'container', 0.2, 10, 'Small pouch for coins or tools.', '{"tl":0}', 'Belt Pouch');

  ensureStorage.run(
    'On Person',
    'on_person',
    1,
    '{"slots":["belt","pocket_l","pocket_r","back","hands","neck","boot_l","boot_r","sheath","pouch"]}',
    12,
    0,
    'On Person'
  );
  ensureStorage.run('Backpack', 'backpack', 1, '{"slots":["main","side","strap"]}', 16, 0, 'Backpack');
  ensureStorage.run('Bag of Holding', 'bag_of_holding', 1, '{}', 999, 1, 'Bag of Holding');
  ensureStorage.run('Apartment', 'apartment', 1, '{"sub_locations":["drawer","wardrobe","hidden"]}', 50, 1, 'Apartment');
  ensureStorage.run('Ship Cabin', 'ship_cabin', 1, '{"sub_locations":["bunk","locker","cabin"]}', 20, 1, 'Ship Cabin');
  ensureStorage.run('Chest', 'chest', 1, '{"sub_locations":["lock","false_bottom"]}', 10, 1, 'Chest');

  const locationsCount = database.prepare('SELECT COUNT(*) AS count FROM item_locations').get();
  if (locationsCount?.count === 0) {
    const getItemId = database.prepare('SELECT id FROM items WHERE name = ?');
    const getStorageId = database.prepare('SELECT id FROM storages WHERE name = ?');
    const insertLocation = database.prepare(
      'INSERT INTO item_locations (item_id, storage_id, slot, quantity) SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM item_locations WHERE item_id = ? AND storage_id = ? AND slot IS ?)'
    );

    const onPersonId = getStorageId.get('On Person')?.id;
    const backpackStorageId = getStorageId.get('Backpack')?.id;
    const beltId = getItemId.get('Belt')?.id;
    const pouchId = getItemId.get('Belt Pouch')?.id;
    const backpackId = getItemId.get('Backpack')?.id;
    const knifeId = getItemId.get('Small Knife')?.id;

    if (onPersonId && beltId) {
      insertLocation.run(beltId, onPersonId, 'belt', 1, beltId, onPersonId, 'belt');
    }
    if (onPersonId && pouchId) {
      insertLocation.run(pouchId, onPersonId, 'pouch', 1, pouchId, onPersonId, 'pouch');
    }
    if (onPersonId && backpackId) {
      insertLocation.run(backpackId, onPersonId, 'back', 1, backpackId, onPersonId, 'back');
    }
    if (onPersonId && knifeId) {
      insertLocation.run(knifeId, onPersonId, 'hands', 1, knifeId, onPersonId, 'hands');
    }
    if (backpackStorageId && backpackId) {
      insertLocation.run(backpackId, backpackStorageId, null, 1, backpackId, backpackStorageId, null);
    }
  }
}
