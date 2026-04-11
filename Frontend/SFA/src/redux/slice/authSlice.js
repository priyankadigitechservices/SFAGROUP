import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isAuthenticated: false,
  accessToken: null,
  allRoles: [],
  currentRole: null,
  isActive: true,
  isImpersonating: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { accessToken, allRoles, currentRole, isActive, isImpersonating } = action.payload;
      state.isAuthenticated = true;
      state.accessToken = accessToken;
      state.allRoles = allRoles;
      state.currentRole = currentRole;
      state.isActive = isActive !== false;
      state.isImpersonating = !!isImpersonating;
    },
    setImpersonation: (state, action) => {
      state.isImpersonating = action.payload;
    },
    setCurrentRole: (state, action) => {
      state.currentRole = action.payload;
    },
    logout: (state) => {
      return initialState;
    },
  },
});
export const { loginSuccess, logout, setImpersonation, setCurrentRole } = authSlice.actions;
export const selectAuth = (state) => state.auth;
export default authSlice.reducer;
