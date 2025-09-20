// redux/slice/userProfile.js
import { createSlice } from "@reduxjs/toolkit";

const userProfile = createSlice({
  name: "user",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    setUserProfile: (state, action) => {
      state.data = action.payload;
    },
    clearUserProfile: (state) => {
      state.data = null;
    },
  },
});

export const { setUserProfile, clearUserProfile } = userProfile.actions;

// Selector
export const getUserProfile = (state) => state.user.data;

// Reducer
export const userProfileReducer = userProfile.reducer;
