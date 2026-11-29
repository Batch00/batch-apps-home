// A Map-backed localStorage for tests that run in node (no DOM). Not shipped: only tests import it.
export function installStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  const localStorage = {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
  globalThis.window = { ...(globalThis.window ?? {}), localStorage };
  return map;
}

export function removeStorage() {
  delete globalThis.window;
}

// Shaped like supabase-js's key; the value is fake.
export const SESSION_ENTRY = { "sb-testref-auth-token": '{"access_token":"fake"}' };
