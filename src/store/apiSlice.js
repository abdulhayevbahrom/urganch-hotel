import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout, refreshEmployeeAuth } from "./authSlice";
import API_CONFIG from "../config/apiConfig";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_CONFIG.MAIN_API.apiUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = getState()?.auth?.token;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

let refreshInFlight = null;

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const { sessionVersion, token: requestToken } = api.getState().auth;
  const isCurrentSession = () => api.getState().auth.sessionVersion === sessionVersion;
  const sessionChanged = () => ({ error: { status: "CUSTOM_ERROR", error: "Session changed" } });
  let result = await rawBaseQuery(args, api, extraOptions);
  // A late response from the previous profile must never affect the new login.
  if (!isCurrentSession()) return sessionChanged();
  if (result?.error?.status !== 401 || !requestToken) return result;
  const message =
    result?.error?.data?.message || result?.error?.data?.innerData;
  const isSessionRevoked =
    result?.error?.status === 401 &&
    String(message || "")
      .toLowerCase()
      .includes("session bekor qilingan");
  const isExpiredToken =
    result?.error?.status === 401 &&
    String(message || "")
      .toLowerCase()
      .includes("jwt expired");

  if (isSessionRevoked) {
    api.dispatch(logout());
    return result;
  }

  // Har qanday boshqa 401 ham yaroqsiz yoki bekor qilingan sessiya deb
  // qabul qilinadi. `RequireAuth` token tozalangach foydalanuvchini login
  // sahifasiga qaytaradi.
  if (!isExpiredToken) {
    api.dispatch(logout());
    return result;
  }

  // Another request may already have refreshed this profile's access token.
  if (api.getState().auth.token !== requestToken) {
    result = await rawBaseQuery(args, api, extraOptions);
    if (!isCurrentSession()) return sessionChanged();
    if (result?.error?.status === 401) api.dispatch(logout());
    return result;
  }

  const refreshToken = api.getState()?.auth?.refreshToken;
  if (!refreshToken) {
    api.dispatch(logout());
    return result;
  }

  if (!refreshInFlight || refreshInFlight.sessionVersion !== sessionVersion) {
    refreshInFlight = {
      sessionVersion,
      // Refresh belongs to the session, rather than an individual query's lifetime.
      promise: rawBaseQuery(
        { url: "/employee/refresh", method: "POST", body: { refreshToken } },
        { ...api, signal: new AbortController().signal },
        extraOptions,
      ).then((refreshResult) => {
        const refreshed = refreshResult?.data?.innerData;
        if (isCurrentSession() && refreshed?.token) {
          api.dispatch(refreshEmployeeAuth(refreshed));
        }
        return refreshResult;
      }),
    };
  }
  const pendingRefresh = refreshInFlight;
  const refreshResult = await pendingRefresh.promise;
  if (refreshInFlight === pendingRefresh) refreshInFlight = null;
  if (!isCurrentSession()) return sessionChanged();

  const refreshed = refreshResult?.data?.innerData;
  if (refreshed?.token) {
    result = await rawBaseQuery(args, api, extraOptions);
    if (!isCurrentSession()) return sessionChanged();
    if (result?.error?.status === 401) api.dispatch(logout());
    return result;
  }

  api.dispatch(logout());
  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Employee",
    "Room",
    "Guest",
    "VipRequest",
    "Expense",
    "Settings",
    "Service",
    "HallBooking",
    "GroupBooking",
    "Dashboard",
    "Cash",
    "Payroll",
  ],
  endpoints: () => ({}),
});
