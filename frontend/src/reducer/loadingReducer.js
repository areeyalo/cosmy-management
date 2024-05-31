import * as actionTypes from '../constants/loadingConstants'

const initstate = {
  loading: false,
};

export const loadingReducer = (state = initstate, action) => {
  switch (action.type) {
    case actionTypes.SHOW_LOADING:
      return { loading: true };

    case actionTypes.UNLOADING:
      return { loading: false };
    default:
      return state;
  }
};
