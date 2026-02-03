const LOAD_STORAGES = 'storages/LOAD';
const ADD_STORAGE = 'storages/ADD';

export function storagesReducer(state = { list: [] }, action) {
  switch (action.type) {
    case LOAD_STORAGES:
      return { ...state, list: action.payload };
    case ADD_STORAGE:
      return { ...state, list: [...state.list, action.payload] };
    default:
      return state;
  }
}

export function loadStorages(payload) {
  return { type: LOAD_STORAGES, payload };
}

export function addStorage(payload) {
  return { type: ADD_STORAGE, payload };
}
