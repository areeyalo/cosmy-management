import * as actionTypes from "../../constants/loadingConstants";

const showLoading = () => async (dispatch, getState) => {
  dispatch({
    type: actionTypes.SHOW_LOADING,
  });
};
const unLoading = () => async (dispatch, getState) => {
  dispatch({
    type: actionTypes.UNLOADING,
  });
};
export { showLoading, unLoading };
