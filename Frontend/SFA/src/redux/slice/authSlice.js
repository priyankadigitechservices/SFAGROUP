import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isAuthenticated: false,
  accessToken: null,
  allRoles: [],
  currentRole: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { accessToken, allRoles, currentRole } = action.payload;
      state.isAuthenticated = true;
      state.accessToken = accessToken;
      state.allRoles = allRoles;
      state.currentRole = currentRole;
    },
    logout: (state) => {
      return initialState;
    },
  },
});
export const { loginSuccess, logout } = authSlice.actions;
export const selectAuth = (state) => state.auth;
export default authSlice.reducer;
