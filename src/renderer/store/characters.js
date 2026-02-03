const LOAD_CHARACTERS = 'characters/LOAD';
const SET_CURRENT = 'characters/SET_CURRENT';

export function charactersReducer(state = { list: [], currentId: 1 }, action) {
  switch (action.type) {
    case LOAD_CHARACTERS:
      return { ...state, list: action.payload };
    case SET_CURRENT:
      return { ...state, currentId: action.payload };
    default:
      return state;
  }
}

export function loadCharacters(payload) {
  return { type: LOAD_CHARACTERS, payload };
}

export function setCurrentCharacter(id) {
  return { type: SET_CURRENT, payload: id };
}
