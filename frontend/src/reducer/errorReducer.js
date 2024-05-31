import * as actionTypes from '../constants/errorConstants'
const initstate = {
  message: null,
};

export const errorReducer = (state = initstate, action) => {
  switch (action.type) {
    case actionTypes.LOAD_ERROR_MESSAGE:
      return {
        ...state,
      };
    case actionTypes.SET_ERROR_MESSAGE:
      return {
        message: action.payload,
      };

    default:
      return state;
  }
};
