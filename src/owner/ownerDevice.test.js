import { afterEach, describe, expect, it } from "vitest";
import { OWNER_KEY, VIEW_KEY, homeOwnerMode, isKnownOwner, isOwnerPath, rememberOwner } from "../lib/ownerDevice.js";
import { SESSION_ENTRY, installStorage, removeStorage } from "./testStorage.js";

afterEach(removeStorage);

describe("homeOwnerMode", () => {
  it("is visitor with nothing stored, so the home page loads no owner code", () => {
    installStorage();
    expect(homeOwnerMode()).toBe("visitor");
  });

  it("is visitor with storage blocked", () => {
    removeStorage();
    expect(homeOwnerMode()).toBe("visitor");
  });

  it("is visitor with a session the API never confirmed (an invited user, say)", () => {
    installStorage({ ...SESSION_ENTRY, [VIEW_KEY]: "private" });
    expect(homeOwnerMode()).toBe("visitor");
  });

  it("is visitor with the owner flag but no session (signed out elsewhere)", () => {
    installStorage({ [OWNER_KEY]: "1" });
    expect(isKnownOwner()).toBe(false);
    expect(homeOwnerMode()).toBe("visitor");
  });

  it("follows the shared view switch for a confirmed owner session", () => {
    const store = installStorage({ ...SESSION_ENTRY, [OWNER_KEY]: "1" });
    expect(homeOwnerMode()).toBe("private");
    store.set(VIEW_KEY, "public");
    expect(homeOwnerMode()).toBe("public");
    rememberOwner(false);
    expect(homeOwnerMode()).toBe("visitor");
  });
});

describe("isOwnerPath", () => {
  it("matches /owner only", () => {
    expect(isOwnerPath("/owner")).toBe(true);
    expect(isOwnerPath("/owner/")).toBe(true);
    for (const path of ["/", "/owners", "/owner/x", "/2026", "/wrap", "/x/owner"]) expect(isOwnerPath(path)).toBe(false);
  });
});
