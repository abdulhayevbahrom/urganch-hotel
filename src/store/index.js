import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import authReducer from "./authSlice";
import { apiSlice } from "./apiSlice";

const resetApiOnSessionChange = ({ getState, dispatch }) => (next) => (action) => {
  const previousSession = getState().auth.sessionVersion;
  const result = next(action);
  if (getState().auth.sessionVersion !== previousSession) {
    const runningRequests = [
      ...dispatch(apiSlice.util.getRunningQueriesThunk()),
      ...dispatch(apiSlice.util.getRunningMutationsThunk()),
    ];
    runningRequests.forEach((request) => request.abort());
    dispatch(apiSlice.util.resetApiState());
  }
  return result;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(resetApiOnSessionChange, apiSlice.middleware),
});

setupListeners(store.dispatch);
