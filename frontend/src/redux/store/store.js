import { configureStore } from "@reduxjs/toolkit";
import { loadingReducer } from "../../reducer/loadingReducer";
import { errorReducer } from "../../reducer/errorReducer";


export default configureStore({
    reducer: {
      loading: loadingReducer,
      error: errorReducer
    },
  });