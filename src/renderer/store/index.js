import { createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import { charactersReducer } from './characters';
import { itemsReducer } from './items';
import { storagesReducer } from './storages';
import { itemLocationsReducer } from './itemLocations';
import { uiReducer } from './ui';

const rootReducer = combineReducers({
  characters: charactersReducer,
  items: itemsReducer,
  storages: storagesReducer,
  itemLocations: itemLocationsReducer,
  ui: uiReducer,
});

export const store = createStore(rootReducer, applyMiddleware(thunk));

export {
  loadAll,
  moveItemWithFatigueCheck,
  createStorageAndReload,
  refreshItemLocations,
  refreshStorages,
} from './thunks';

export { setCurrentCharacter } from './characters';
export { setActiveStorage, setAddStorageOpen, setFatigueModal, setDragSource } from './ui';
