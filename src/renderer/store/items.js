const LOAD_ITEMS = 'items/LOAD';

export function itemsReducer(state = { list: [] }, action) {
  switch (action.type) {
    case LOAD_ITEMS:
      return { ...state, list: action.payload };
    default:
      return state;
  }
}

export function loadItems(payload) {
  return { type: LOAD_ITEMS, payload };
}
