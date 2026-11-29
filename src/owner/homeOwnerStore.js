// The home page's owner state, loaded with import() alongside HomeOwner.jsx, and only on a
// device with a confirmed owner session (src/lib/ownerDevice.js).
//   Public view   no request and no Supabase: the header just shows the switch.
//   Private view  the private block for the current year from /api/wrap-private (no-store, in
//                 memory only).
// The view is the same per-device setting as the wrap's (localStorage batchwrap:view).

import { devSampleRequested, loadDevSample, loadStoredSession, readViewPref, writeViewPref } from "./session.js";

// Development only: ?private=sample shows the synthetic sample without signing in.
async function loadForDevice(year, signal) {
  if (devSampleRequested()) {
    const block = await loadDevSample();
    return block ? { status: "owner", block } : { status: "idle" };
  }
  return loadStoredSession(year, signal);
}

const FETCH_TIMEOUT_MS = 10000;

// A tiny store the home section subscribes to (useSyncExternalStore), so the section itself
// needs no hooks from this lazy file.
//   status  "checking" (loading the private block), "owner" (switch shown), "unavailable"
//           (the private block could not load; the switch offers a retry) or "gone" (no owner
//           session after all: the section is exactly the public one)
//   showPrivate  true only with the owner's block loaded and the view on Private
export function createHomeOwner(year, { load = loadForDevice } = {}) {
  let state = { status: "owner", view: readViewPref(), block: null, showPrivate: false };
  const listeners = new Set();
  let controller = null;
  let stopped = false;

  const set = (next) => {
    state = { ...state, ...next };
    state.showPrivate = state.status === "owner" && state.view === "private" && Boolean(state.block);
    for (const listener of listeners) listener();
  };

  async function fetchBlock() {
    controller?.abort();
    const own = new AbortController();
    controller = own;
    const timer = setTimeout(() => own.abort(), FETCH_TIMEOUT_MS);
    set({ status: "checking" });
    let result;
    try {
      result = await load(year, own.signal);
    } catch {
      result = { status: "unavailable" };
    } finally {
      clearTimeout(timer);
    }
    if (stopped || controller !== own) return;
    if (result.status === "owner") set({ status: "owner", block: result.block });
    // "idle": no session, or the API said it is not the owner's (session.js signed it out).
    else if (result.status === "idle") set({ status: "gone", block: null });
    else set({ status: "unavailable", block: null });
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get: () => state,
    start() {
      if (state.view === "private") fetchBlock();
    },
    setView(view) {
      writeViewPref(view);
      set({ view });
      if (view === "private" && !state.block && state.status !== "checking") fetchBlock();
    },
    retry: () => fetchBlock(),
    stop() {
      stopped = true;
      controller?.abort();
      listeners.clear();
    },
  };
}
