import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { captureScrollAnchor } from "../engine/scrollAnchor";
import { OwnerContext } from "./ownerContext";
import {
  devSampleRequested,
  hasStoredSession,
  loadDevSample,
  loadStoredSession,
  readViewPref,
  signOut as clearSession,
  writeViewPref,
} from "../../owner/session";

const FETCH_TIMEOUT_MS = 10000;
// On load with a stored session, the page waits this long for the private view before showing
// the public one, so the owner does not see the story rebuild under them.
const SETTLE_MS = 4000;

// Runs the stored-session check with a timeout on the private request.
async function withTimeout(run) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

export function OwnerProvider({ year, children }) {
  const [state, setState] = useState(() => ({
    status: devSampleRequested() || hasStoredSession() ? "checking" : "idle",
    block: null,
  }));
  const [view, setViewState] = useState(readViewPref);
  const [settled, setSettled] = useState(() => !hasStoredSession() && !devSampleRequested());
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Any change that adds or removes the private chapters keeps the reader where they are.
  const update = useCallback((next) => {
    captureScrollAnchor();
    setState(next);
  }, []);

  const check = useCallback(async () => {
    if (devSampleRequested()) {
      const block = await loadDevSample();
      if (alive.current) update(block ? { status: "owner", block } : { status: "idle", block: null });
      return;
    }
    let result;
    try {
      result = await withTimeout((signal) => loadStoredSession(year, signal));
    } catch {
      result = { status: "unavailable" };
    }
    if (!alive.current) return;
    // "idle": no session, or the API said it is not the owner's (session.js cleared it).
    // "unavailable": the session is kept, and the top bar offers a retry.
    update(result.status === "owner" ? { status: "owner", block: result.block } : { status: result.status, block: null });
  }, [year, update]);

  useEffect(() => {
    if (state.status !== "checking") return undefined;
    const timer = setTimeout(() => setSettled(true), SETTLE_MS);
    check().finally(() => {
      clearTimeout(timer);
      if (alive.current) setSettled(true);
    });
    return () => clearTimeout(timer);
    // Runs once on load; later checks go through retry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = useCallback(async () => {
    update({ status: "idle", block: null });
    await clearSession();
  }, [update]);

  const setView = useCallback((next) => {
    captureScrollAnchor();
    writeViewPref(next);
    setViewState(next);
  }, []);

  const retry = useCallback(() => {
    setState({ status: "checking", block: null });
    check();
  }, [check]);

  const value = useMemo(
    () => ({
      status: state.status,
      block: state.block,
      view,
      showPrivate: state.status === "owner" && view === "private" && Boolean(state.block),
      settled,
      signOut,
      setView,
      retry,
    }),
    [state, view, settled, signOut, setView, retry],
  );

  return <OwnerContext.Provider value={value}>{children}</OwnerContext.Provider>;
}
