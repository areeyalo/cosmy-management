import { configureStore } from "@reduxjs/toolkit";
import { loadingReducer } from "../../reducer/loadingReducer";
import { errorReducer } from "../../reducer/errorReducer";
import authReducer from "../../reducer/authSlice";

export default configureStore({
    reducer: {
      loading: loadingReducer,
      error: errorReducer,
      auth: authReducer
    },
  });