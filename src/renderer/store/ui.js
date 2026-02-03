const SET_ACTIVE_STORAGE = 'ui/SET_ACTIVE_STORAGE';
const SET_FATIGUE_MODAL = 'ui/SET_FATIGUE_MODAL';
const SET_ADD_STORAGE_OPEN = 'ui/SET_ADD_STORAGE_OPEN';
const SET_DRAG_SOURCE = 'ui/SET_DRAG_SOURCE';

export function uiReducer(
  state = {
    activeStorageId: 1,
    fatigueModal: null,
    addStorageOpen: false,
    dragSource: null,
  },
  action
) {
  switch (action.type) {
    case SET_ACTIVE_STORAGE:
      return { ...state, activeStorageId: action.payload };
    case SET_FATIGUE_MODAL:
      return { ...state, fatigueModal: action.payload };
    case SET_ADD_STORAGE_OPEN:
      return { ...state, addStorageOpen: action.payload };
    case SET_DRAG_SOURCE:
      return { ...state, dragSource: action.payload };
    default:
      return state;
  }
}

export function setActiveStorage(id) {
  return { type: SET_ACTIVE_STORAGE, payload: id };
}

export function setFatigueModal(payload) {
  return { type: SET_FATIGUE_MODAL, payload };
}

export function setAddStorageOpen(open) {
  return { type: SET_ADD_STORAGE_OPEN, payload: open };
}

export function setDragSource(payload) {
  return { type: SET_DRAG_SOURCE, payload };
}
