import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ROLES, type Role, type AuthUser } from "../../types";

export { ROLES };
export type { Role, AuthUser };

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  authChecked: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  authChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },

    setAuthChecked: (state, action: PayloadAction<boolean>) => {
      state.authChecked = action.payload;
    },
  },
});

export const { setUser, clearUser, setAuthChecked } = authSlice.actions;

export default authSlice.reducer;
