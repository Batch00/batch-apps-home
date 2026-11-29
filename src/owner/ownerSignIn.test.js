import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installStorage, removeStorage } from "./testStorage.js";

// The /owner page's sign-in, with Supabase and fetch stood in: nothing here reaches the network.
const auth = {
  signInWithPassword: vi.fn(),
  getSession: vi.fn(),
  signOut: vi.fn(async () => ({ error: null })),
};
vi.mock("../lib/supabase.js", () => ({ supabase: { auth } }));

const { ownerSignIn } = await import("./ownerSignIn.js");
const { API_MARKER } = await import("./session.js");
const { currentYear } = await import("../lib/ytd.js");

function response(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", [API_MARKER]: "1" } });
}

let storage;
let fetchMock;

beforeEach(() => {
  vi.stubEnv("DEV", false);
  storage = installStorage({ "batchwrap:view": "public" });
  auth.signInWithPassword.mockResolvedValue({ data: { session: { access_token: "fake.token.value" } }, error: null });
  fetchMock = vi.fn(async () => response(200, { year: currentYear(), private: { version: 1 } }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  removeStorage();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("ownerSignIn (/owner)", () => {
  it("confirms the owner for the current year, then sets the shared view to Private", async () => {
    expect(await ownerSignIn("owner@example.test", "pw")).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][0]).toBe(`/api/wrap-private?year=${currentYear()}`);
    expect(storage.get("batchwrap:view")).toBe("private");
    expect(storage.get("batchwrap:owner")).toBe("1");
  });

  it("signs a non-owner straight out and leaves the device public", async () => {
    fetchMock.mockResolvedValueOnce(response(403, { error: "This view is for the owner only" }));
    const result = await ownerSignIn("someone@example.test", "pw");
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/not the owner/);
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(storage.has("batchwrap:owner")).toBe(false);
    expect(storage.get("batchwrap:view")).toBe("public");
  });

  it("says so when the password is wrong", async () => {
    auth.signInWithPassword.mockResolvedValueOnce({ data: { session: null }, error: { status: 400, message: "Invalid login credentials" } });
    expect(await ownerSignIn("owner@example.test", "nope")).toEqual({ ok: false, message: "That email and password do not match an account." });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
