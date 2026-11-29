// The /owner page's sign-in: password sign-in, then the owner check against the private endpoint
// for the current year. The block it returns is dropped, since the page moves straight on to the
// home page, which loads what it needs. A confirmed owner gets the view set to Private.

import { currentYear } from "../lib/ytd.js";
import { SignInError, signInAndLoad, writeViewPref } from "./session.js";

const FETCH_TIMEOUT_MS = 10000;

const MESSAGES = {
  credentials: "That email and password do not match an account.",
  rate: "Too many attempts. Wait a minute, then try again.",
  network: "Sign-in could not reach the server. Try again in a moment.",
  forbidden: "That account is not the owner of this site, so it has been signed out. The site stays public.",
  unavailable: "Signed in, but the owner check could not finish. Try again in a moment.",
};

export async function ownerSignIn(email, password) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  let result;
  try {
    result = await signInAndLoad(currentYear(), email, password, controller.signal);
  } catch (err) {
    return { ok: false, message: MESSAGES[err instanceof SignInError ? err.kind : "network"] };
  } finally {
    clearTimeout(timer);
  }
  if (result.status !== "owner") return { ok: false, message: MESSAGES[result.status] ?? MESSAGES.unavailable };
  writeViewPref("private");
  return { ok: true };
}
