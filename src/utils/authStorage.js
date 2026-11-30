const AUTH_KEY = "oydin_auth";

export const loadAuth = () => {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw);
    // Move an existing login to this tab once, then stop sharing it across tabs.
    const legacy = localStorage.getItem(AUTH_KEY);
    if (!legacy) return null;
    const auth = JSON.parse(legacy);
    saveAuth(auth);
    return auth;
  } catch (_) {
    return null;
  }
};

export const saveAuth = (auth) => {
  sessionStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  localStorage.removeItem(AUTH_KEY);
};

export const clearAuth = () => {
  sessionStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(AUTH_KEY);
};

export { AUTH_KEY };
