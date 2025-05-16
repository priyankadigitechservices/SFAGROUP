import { createSlice } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";

const storedUser = JSON.parse(localStorage.getItem("user"));

const userSlice = createSlice({
  name: "user",
  initialState: {
    loading: storedUser ? false : true,
    user: storedUser?.data || null,
    role: storedUser?.data?.role || null,
    error: false,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload.data;
      state.role = action.payload.data.role;
      state.loading = false;
      localStorage.setItem("user", JSON.stringify(action.payload)); 
    },
    clearUser: (state) => {
      state.user = null;
      state.role = null;
      state.loading = false;
      localStorage.removeItem("user");
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export const userRole = (state) => state.user.role;
export default userSlice.reducer;
