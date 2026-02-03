const LOAD_ITEM_LOCATIONS = 'itemLocations/LOAD';
const MOVE_ITEM = 'itemLocations/MOVE';
const ADD_LOCATION = 'itemLocations/ADD';
const REMOVE_LOCATION = 'itemLocations/REMOVE';
const UPDATE_SLOT = 'itemLocations/UPDATE_SLOT';

export function itemLocationsReducer(state = { list: [] }, action) {
  switch (action.type) {
    case LOAD_ITEM_LOCATIONS:
      return { ...state, list: action.payload };
    case MOVE_ITEM: {
      const { id, storage_id, slot } = action.payload;
      return {
        ...state,
        list: state.list.map((loc) =>
          loc.id === id ? { ...loc, storage_id, slot } : loc
        ),
      };
    }
    case ADD_LOCATION:
      return { ...state, list: [...state.list, action.payload] };
    case REMOVE_LOCATION:
      return { ...state, list: state.list.filter((l) => l.id !== action.payload) };
    case UPDATE_SLOT: {
      const { id, slot } = action.payload;
      return {
        ...state,
        list: state.list.map((loc) => (loc.id === id ? { ...loc, slot } : loc)),
      };
    }
    default:
      return state;
  }
}

export function loadItemLocations(payload) {
  return { type: LOAD_ITEM_LOCATIONS, payload };
}

export function moveItemLocally(payload) {
  return { type: MOVE_ITEM, payload };
}

export function addItemLocation(payload) {
  return { type: ADD_LOCATION, payload };
}

export function removeItemLocationLocally(id) {
  return { type: REMOVE_LOCATION, payload: id };
}

export function updateItemLocationSlotLocally(id, slot) {
  return { type: UPDATE_SLOT, payload: { id, slot } };
}
