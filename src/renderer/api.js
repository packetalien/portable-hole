const api = typeof window !== 'undefined' && window.electronAPI
  ? window.electronAPI
  : {
      dbGetAll: async (sql, params = []) => [],
      dbGet: async (sql, params = []) => null,
      dbRun: async (sql, params = []) => ({ changes: 0 }),
      dbPath: async () => '',
    };

export async function fetchCharacters() {
  return api.dbGetAll('SELECT * FROM characters ORDER BY id') ?? [];
}

export async function fetchItems() {
  return api.dbGetAll('SELECT * FROM items ORDER BY name') ?? [];
}

export async function fetchStorages() {
  return api.dbGetAll('SELECT * FROM storages ORDER BY id') ?? [];
}

export async function fetchItemLocations() {
  const rows = await api.dbGetAll(`
    SELECT il.*, i.name AS item_name, i.type AS item_type, i.weight, i.cost, i.gurps_stats
    FROM item_locations il
    JOIN items i ON i.id = il.item_id
    ORDER BY il.storage_id, il.slot
  `);
  return rows ?? [];
}

export async function getStorageTotalWeight(storageId) {
  const rows = await api.dbGetAll(
    `SELECT SUM(i.weight * il.quantity) AS total
     FROM item_locations il JOIN items i ON i.id = il.item_id
     WHERE il.storage_id = ?`,
    [storageId]
  );
  const r = Array.isArray(rows) ? rows[0] : rows?.[0];
  return r?.total ?? 0;
}

export async function moveItem(itemLocationId, targetStorageId, slot = null) {
  return api.dbRun(
    'UPDATE item_locations SET storage_id = ?, slot = ? WHERE id = ?',
    [targetStorageId, slot, itemLocationId]
  );
}

export async function addItemToStorage(itemId, storageId, slot = null, quantity = 1) {
  return api.dbRun(
    'INSERT INTO item_locations (item_id, storage_id, slot, quantity) VALUES (?, ?, ?, ?)',
    [itemId, storageId, slot, quantity]
  );
}

export async function removeItemLocation(id) {
  return api.dbRun('DELETE FROM item_locations WHERE id = ?', [id]);
}

export async function createStorage(name, type, metadata = {}, slotLimit = 20, fatigueCost = 0) {
  return api.dbRun(
    'INSERT INTO storages (name, type, owner_id, metadata, slot_limit, fatigue_cost) VALUES (?, ?, 1, ?, ?, ?)',
    [name, type, JSON.stringify(metadata), slotLimit, fatigueCost]
  );
}

export async function updateItemLocationSlot(id, slot) {
  return api.dbRun('UPDATE item_locations SET slot = ? WHERE id = ?', [slot, id]);
}

export { api };
