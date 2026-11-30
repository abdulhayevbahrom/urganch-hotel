import { createSlice } from "@reduxjs/toolkit";
import { clearAuth, loadAuth, saveAuth } from "../utils/authStorage";
import { allSections } from "../constants/navItems";

const persisted = loadAuth();

const initialState = {
  token: persisted?.token || "",
  refreshToken: persisted?.refreshToken || "",
  user: persisted?.user || null,
  sessionVersion: 0,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setEmployeeAuth(state, action) {
      state.sessionVersion += 1;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken || "";
      state.user = action.payload.user;
      saveAuth({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
      });
    },
    setAdminAuth(state, action) {
      state.sessionVersion += 1;
      state.token = action.payload.token;
      state.refreshToken = "";
      state.user = {
        role: "admin",
        firstname: "Admin",
        lastname: "",
        sections: allSections,
      };
      saveAuth({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
      });
    },
    refreshEmployeeAuth(state, action) {
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken || "";
      state.user = action.payload.user;
      saveAuth({ token: state.token, refreshToken: state.refreshToken, user: state.user });
    },
    logout(state) {
      state.sessionVersion += 1;
      state.token = "";
      state.refreshToken = "";
      state.user = null;
      clearAuth();
    },
  },
});

export const { setEmployeeAuth, setAdminAuth, refreshEmployeeAuth, logout } = authSlice.actions;
export default authSlice.reducer;
