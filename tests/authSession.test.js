import { after, afterEach, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { AUTH_KEY, loadAuth, saveAuth, clearAuth } from "../src/utils/authStorage.js";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
  clear() { this.values.clear(); }
}

globalThis.localStorage = new MemoryStorage();
globalThis.sessionStorage = new MemoryStorage();
const auth = (role, token = `${role}-token`) => ({
  token, refreshToken: `${role}-refresh`, user: { id: role, role, firstname: role, sections: ["cash"] },
});
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json" },
});
const deferred = () => {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
};
const waitFor = async (predicate) => {
  const deadline = Date.now() + 2000;
  while (!predicate()) {
    assert.ok(Date.now() < deadline, "timed out waiting for request");
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
};
let server, store, employeeApi, setEmployeeAuth, logout;
before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)), configFile: false,
    server: { middlewareMode: true, ws: false, hmr: false },
    optimizeDeps: { noDiscovery: true }, appType: "custom", logLevel: "error",
  });
  ({ store } = await server.ssrLoadModule("/src/store/index.js"));
  ({ employeeApi } = await server.ssrLoadModule("/src/store/employeeApi.js"));
  ({ setEmployeeAuth, logout } = await server.ssrLoadModule("/src/store/authSlice.js"));
});
afterEach(() => {
  store.dispatch(logout());
  localStorage.clear();
  sessionStorage.clear();
});
after(async () => { await server.close(); });
const cash = () => store.dispatch(employeeApi.endpoints.getCashSummary.initiate(
  { page: 1, limit: 50 }, { subscribe: false },
));

test("two tabs keep separate logins and logging out does not change the other tab", () => {
  const cashierTab = new MemoryStorage();
  const adminTab = new MemoryStorage();
  globalThis.sessionStorage = cashierTab;
  saveAuth(auth("kassir"));
  globalThis.sessionStorage = adminTab;
  assert.equal(loadAuth(), null);
  saveAuth(auth("admin"));
  globalThis.sessionStorage = cashierTab;
  assert.equal(loadAuth().user.role, "kassir");
  clearAuth();
  globalThis.sessionStorage = adminTab;
  assert.equal(loadAuth().user.role, "admin");
  assert.equal(localStorage.getItem(AUTH_KEY), null);
});

test("legacy shared login migrates into this tab once", () => {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth("kassir")));
  assert.equal(loadAuth().user.role, "kassir");
  assert.equal(localStorage.getItem(AUTH_KEY), null);
  assert.equal(JSON.parse(sessionStorage.getItem(AUTH_KEY)).user.role, "kassir");
  globalThis.sessionStorage = new MemoryStorage();
  assert.equal(loadAuth(), null);
});

test("switching admin and cashier resets cached cash data with identical query arguments", async (t) => {
  const tokens = [];
  t.mock.method(globalThis, "fetch", async (request) => {
    const token = request.headers.get("authorization");
    tokens.push(token);
    return json({ innerData: { canApprove: token === "Bearer admin-token", token } });
  });
  for (const role of ["admin", "kassir", "admin"]) {
    store.dispatch(setEmployeeAuth(auth(role)));
    assert.equal(Object.keys(store.getState().api.queries).length, 0);
    const result = await cash().unwrap();
    assert.equal(result.innerData.canApprove, role === "admin");
    assert.equal(result.innerData.token, `Bearer ${role}-token`);
  }
  assert.deepEqual(tokens, ["Bearer admin-token", "Bearer kassir-token", "Bearer admin-token"]);
});

test("a late unauthorized response from the old profile cannot log out a new profile", async (t) => {
  const oldResponse = deferred();
  let started = false;
  t.mock.method(globalThis, "fetch", async (request) => {
    if (request.headers.get("authorization") === "Bearer kassir-token") {
      started = true;
      return oldResponse.promise;
    }
    return json({ innerData: { canApprove: true } });
  });
  store.dispatch(setEmployeeAuth(auth("kassir")));
  const previousRequest = cash();
  await waitFor(() => started);
  store.dispatch(setEmployeeAuth(auth("admin")));
  oldResponse.resolve(json({ message: "Session bekor qilingan" }, 401));
  assert.notEqual((await previousRequest).status, "fulfilled");
  assert.equal((await cash().unwrap()).innerData.canApprove, true);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(store.getState().auth.token, "admin-token");
});

test("parallel expired requests share one token refresh without clearing their session", async (t) => {
  const refreshResponse = deferred();
  let refreshCount = 0;
  t.mock.method(globalThis, "fetch", async (request) => {
    if (new URL(request.url).pathname.endsWith("/employee/refresh")) {
      refreshCount += 1;
      return refreshResponse.promise;
    }
    if (request.headers.get("authorization") === "Bearer kassir-token") {
      return json({ message: "jwt expired" }, 401);
    }
    return json({ innerData: { refreshed: true } });
  });
  store.dispatch(setEmployeeAuth(auth("kassir")));
  const version = store.getState().auth.sessionVersion;
  const pendingCash = cash();
  const pendingSettings = store.dispatch(employeeApi.endpoints.getSettings.initiate(undefined, { subscribe: false }));
  await waitFor(() => refreshCount > 0);
  refreshResponse.resolve(json({ innerData: auth("kassir", "fresh-token") }));
  const results = await Promise.all([pendingCash.unwrap(), pendingSettings.unwrap()]);
  assert.equal(refreshCount, 1);
  assert.ok(results.every((result) => result.innerData.refreshed));
  assert.equal(store.getState().auth.token, "fresh-token");
  assert.equal(store.getState().auth.sessionVersion, version);
  assert.equal(Object.keys(store.getState().api.queries).length, 2);
});

test("an old profile's token refresh cannot overwrite a new login", async (t) => {
  const refreshResponse = deferred();
  let refreshing = false;
  t.mock.method(globalThis, "fetch", async (request) => {
    if (new URL(request.url).pathname.endsWith("/employee/refresh")) {
      refreshing = true;
      return refreshResponse.promise;
    }
    return json({ message: "jwt expired" }, 401);
  });
  store.dispatch(setEmployeeAuth(auth("kassir")));
  const request = cash();
  await waitFor(() => refreshing);
  store.dispatch(setEmployeeAuth(auth("admin")));
  refreshResponse.resolve(json({ innerData: auth("kassir", "old-profile-fresh-token") }));
  await request;
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(store.getState().auth.token, "admin-token");
  assert.equal(store.getState().auth.user.role, "admin");
});

test("invalid login keeps its error message without cancelling the login request", async (t) => {
  t.mock.method(globalThis, "fetch", async () => json({ message: "Login yoki parol noto'g'ri" }, 401));
  const version = store.getState().auth.sessionVersion;
  const result = await store.dispatch(employeeApi.endpoints.employeeLogin.initiate({ login: "test", password: "wrong" }));
  assert.equal(result.error.status, 401);
  assert.equal(result.error.data.message, "Login yoki parol noto'g'ri");
  assert.equal(store.getState().auth.sessionVersion, version);
});
