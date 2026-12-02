import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getInitialAuthenticationState } from "./authentication.storage";
import type { AuthenticationState } from "./authentication.types";

const authenticationSlice = createSlice({
  name: "authentication",
  initialState: getInitialAuthenticationState(),
  reducers: {
    clearAuthenticationError: state => {
      state.errorMessage = null;
    },
    setAuthenticationError: (state, action: PayloadAction<string>) => {
      state.errorMessage = action.payload;
    },
    signInSucceeded: state => {
      state.errorMessage = null;
      state.isAuthenticated = true;
    },
    signOutSucceeded: (): AuthenticationState => ({
      errorMessage: null,
      isAuthenticated: false,
    }),
  },
});

export const {
  clearAuthenticationError,
  setAuthenticationError,
  signInSucceeded,
  signOutSucceeded,
} = authenticationSlice.actions;

export default authenticationSlice.reducer;
