import { afterEach, describe, expect, it, vi } from "vitest";
import { VIEW_KEY } from "../lib/ownerDevice.js";
import { createHomeOwner } from "./homeOwnerStore.js";
import { installStorage, removeStorage } from "./testStorage.js";

// The home page's owner state. load stands in for session.loadStoredSession (which is what loads
// Supabase and calls /api/wrap-private), so these tests count exactly when that happens.
const BLOCK = { version: 1, money: { totals: { spend: 1 } } };
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(removeStorage);

describe("createHomeOwner", () => {
  it("in the Public view makes no request and loads no Supabase", async () => {
    installStorage({ [VIEW_KEY]: "public" });
    const load = vi.fn();
    const store = createHomeOwner(2026, { load });
    store.start();
    await settle();
    expect(load).not.toHaveBeenCalled();
    expect(store.get()).toMatchObject({ status: "owner", view: "public", showPrivate: false, block: null });
  });

  it("in the Private view loads the block and shows it to the owner", async () => {
    installStorage({ [VIEW_KEY]: "private" });
    const load = vi.fn(async () => ({ status: "owner", block: BLOCK }));
    const store = createHomeOwner(2026, { load });
    store.start();
    expect(store.get().status).toBe("checking");
    await settle();
    expect(load).toHaveBeenCalledTimes(1);
    expect(load.mock.calls[0][0]).toBe(2026);
    expect(store.get()).toMatchObject({ status: "owner", showPrivate: true, block: BLOCK });
  });

  it("hides the tiles when the owner switches to Public, and keeps the setting shared", async () => {
    const storage = installStorage({ [VIEW_KEY]: "private" });
    const store = createHomeOwner(2026, { load: async () => ({ status: "owner", block: BLOCK }) });
    store.start();
    await settle();
    store.setView("public");
    expect(store.get().showPrivate).toBe(false);
    expect(storage.get(VIEW_KEY)).toBe("public");
  });

  it("loads the block when switched from Public to Private", async () => {
    installStorage({ [VIEW_KEY]: "public" });
    const load = vi.fn(async () => ({ status: "owner", block: BLOCK }));
    const store = createHomeOwner(2026, { load });
    store.start();
    store.setView("private");
    await settle();
    expect(load).toHaveBeenCalledTimes(1);
    expect(store.get().showPrivate).toBe(true);
  });

  it("goes back to the public section when the session is not the owner's", async () => {
    installStorage({ [VIEW_KEY]: "private" });
    const store = createHomeOwner(2026, { load: async () => ({ status: "idle" }) });
    store.start();
    await settle();
    expect(store.get()).toMatchObject({ status: "gone", showPrivate: false, block: null });
  });

  it("shows no tiles when the block cannot load, and can retry", async () => {
    installStorage({ [VIEW_KEY]: "private" });
    const load = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce({ status: "owner", block: BLOCK });
    const store = createHomeOwner(2026, { load });
    store.start();
    await settle();
    expect(store.get()).toMatchObject({ status: "unavailable", showPrivate: false });
    store.retry();
    await settle();
    expect(store.get().showPrivate).toBe(true);
  });
});
