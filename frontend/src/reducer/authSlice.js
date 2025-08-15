// redux/slices/authSlice.js
import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    empId: null
  },
  reducers: {
    setEmpId: (state, action) => {
      state.empId = action.payload;
    }
  }
});

export const { setEmpId } = authSlice.actions;
export default authSlice.reducer;
