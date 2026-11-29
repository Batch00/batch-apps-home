// What this device remembers about the owner, read from localStorage only.
//
// It ships in the home page bundle, so it stays tiny and never loads Supabase: it only looks for
// the key supabase-js stores its session under. Everything that talks to Supabase or the private
// endpoint lives in src/owner/ and is loaded with import() once this says the device is the
// owner's. Visitors never get past these checks, so they never download any of it.

// supabase-js v2 stores its session under sb-<project ref>-auth-token.
const SESSION_KEY = /^sb-.+-auth-token$/;
// The owner's Private | Public choice, shared by the home page and every wrap on this device.
export const VIEW_KEY = "batchwrap:view";
// Set once the API has confirmed this device's session is the owner's; cleared on sign out or
// when the API refuses it. It holds no data and grants nothing: the private endpoint checks the
// session token on every request. It only decides whether the home page loads the owner code.
export const OWNER_KEY = "batchwrap:owner";

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// Whether this device remembers a Supabase session, without loading Supabase.
export function hasStoredSession() {
  const store = storage();
  if (!store) return false;
  try {
    for (let i = 0; i < store.length; i++) {
      if (SESSION_KEY.test(store.key(i) ?? "")) return true;
    }
  } catch {
    // Storage blocked (private mode, a strict browser): treat as signed out.
  }
  return false;
}

// "public" when the owner last chose the public view on this device, else "private".
export function readViewPref() {
  try {
    return storage()?.getItem(VIEW_KEY) === "public" ? "public" : "private";
  } catch {
    return "private";
  }
}

export function writeViewPref(view) {
  try {
    storage()?.setItem(VIEW_KEY, view === "public" ? "public" : "private");
  } catch {
    // Not remembered on this device; the switch still works for this visit.
  }
}

export function rememberOwner(isOwner) {
  try {
    if (isOwner) storage()?.setItem(OWNER_KEY, "1");
    else storage()?.removeItem(OWNER_KEY);
  } catch {
    // Not remembered: the home page stays public until the next confirmed sign-in.
  }
}

// A stored session that the API has confirmed is the owner's.
export function isKnownOwner() {
  try {
    return hasStoredSession() && storage()?.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
}

// What the home page's YTD section does on this device:
//   "visitor"  exactly the public section; no owner code, no Supabase, no private request
//   "public"   the owner chose Public: the public section plus the view switch (no request)
//   "private"  the owner chose Private: load the private block and add the money tiles
// Development only: ?private=sample previews the owner tiles on the synthetic sample, as the
// wrap does (stripped from production builds).
export function homeOwnerMode() {
  if (import.meta.env.DEV && devSampleInUrl()) return "private";
  if (!isKnownOwner()) return "visitor";
  return readViewPref();
}

// Whether the site runs as an installed home-screen app: display-mode standalone, or Safari's
// navigator.standalone on iOS. An installed app keeps its own storage (a Safari sign-in does not
// carry over) and has no address bar to reach /owner, so the footer offers a way in there only.
export function isInstalledApp() {
  try {
    if (window.matchMedia?.("(display-mode: standalone)").matches) return true;
    return window.navigator?.standalone === true;
  } catch {
    return false;
  }
}

// The footer's "Owner sign in": in the installed app, and only until this device holds a
// confirmed owner session. A normal browser tab never shows it.
export function showFooterSignIn() {
  return isInstalledApp() && !isKnownOwner();
}

function devSampleInUrl() {
  try {
    return new URLSearchParams(window.location.search).get("private") === "sample";
  } catch {
    return false;
  }
}

// /owner (optionally with a trailing slash): the unlinked owner sign-in page.
export function isOwnerPath(pathname) {
  return /^\/owner\/?$/.test(pathname ?? "");
}
