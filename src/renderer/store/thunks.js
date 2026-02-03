import * as api from '../api';
import { loadCharacters, setCurrentCharacter } from './characters';
import { loadItems } from './items';
import { loadStorages } from './storages';
import { loadItemLocations, moveItemLocally } from './itemLocations';
import { setFatigueModal } from './ui';

export function loadAll() {
  return async (dispatch) => {
    const [characters, items, storages, locations] = await Promise.all([
      api.fetchCharacters(),
      api.fetchItems(),
      api.fetchStorages(),
      api.fetchItemLocations(),
    ]);
    dispatch(loadCharacters(characters));
    if (characters.length) dispatch(setCurrentCharacter(characters[0].id));
    dispatch(loadItems(items));
    dispatch(loadStorages(storages));
    dispatch(loadItemLocations(locations));
  };
}

export function moveItemWithFatigueCheck(itemLocationId, targetStorageId, slot, targetFatigueCost, onConfirm) {
  return (dispatch) => {
    if (targetFatigueCost > 0) {
      dispatch(
        setFatigueModal({
          cost: targetFatigueCost,
          onConfirm: () => {
            dispatch(setFatigueModal(null));
            doMove(dispatch, api.moveItem, itemLocationId, targetStorageId, slot, moveItemLocally);
            onConfirm?.();
          },
          onCancel: () => dispatch(setFatigueModal(null)),
        })
      );
    } else {
      doMove(dispatch, api.moveItem, itemLocationId, targetStorageId, slot, moveItemLocally);
      onConfirm?.();
    }
  };
}

async function doMove(dispatch, moveApi, itemLocationId, targetStorageId, slot, moveLocal) {
  await moveApi(itemLocationId, targetStorageId, slot ?? null);
  dispatch(moveLocal({ id: itemLocationId, storage_id: targetStorageId, slot: slot ?? null }));
}

export function createStorageAndReload(name, type, metadata, slotLimit, fatigueCost) {
  return async (dispatch) => {
    const result = await api.createStorage(name, type, metadata, slotLimit, fatigueCost);
    const id = result?.lastInsertRowid;
    if (id) {
      const storages = await api.fetchStorages();
      dispatch(loadStorages(storages));
    }
  };
}

export function refreshItemLocations() {
  return async (dispatch) => {
    const locations = await api.fetchItemLocations();
    dispatch(loadItemLocations(locations));
  };
}

export function refreshStorages() {
  return async (dispatch) => {
    const storages = await api.fetchStorages();
    dispatch(loadStorages(storages));
  };
}
