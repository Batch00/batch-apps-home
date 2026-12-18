import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import PlatformCard from "./PlatformCard.jsx";
import { apps, platform } from "../data/apps.js";
import { OWNER_KEY } from "../lib/ownerDevice.js";
import { SESSION_ENTRY, installStorage, removeStorage } from "../owner/testStorage.js";

// BatchBrain is Private like BatchQuest, but its link goes to a public page that explains it, so
// the card is the same for everyone and keeps that link.
const OWNER = { ...SESSION_ENTRY, [OWNER_KEY]: "1" };
const SOURCES = ["BatchFlow", "BatchBurn", "BatchFlix", "BatchFolio", "BatchPort"];

function render(storage = {}) {
  installStorage(storage);
  return renderToStaticMarkup(<PlatformCard />);
}

afterEach(removeStorage);

describe.each([
  ["a visitor", {}],
  ["the owner", OWNER],
])("the BatchBrain card for %s", (_who, storage) => {
  it("shows the blue Private pill", () => {
    const html = render(storage);
    expect(html).toMatch(/bg-blue-400\/10 text-blue-400 border-blue-400\/20"><span class="[^"]*bg-blue-400"><\/span>Private<\/span>/);
    expect(html).not.toContain("Live</span>");
  });

  it("links How it works to the public explainer", () => {
    const html = render(storage);
    expect(html).toMatch(/<a href="https:\/\/brain\.batch-apps\.com" target="_blank" rel="noopener noreferrer"[^>]*>How it works</);
    expect(html).not.toMatch(/Owner only|Open BatchBrain/);
  });

  it("connects exactly the five source apps, without BatchQuest", () => {
    const [, connected] = render(storage).split("Connected apps");
    const links = [...connected.matchAll(/<a href="([^"]+)".*?<span class="text-sm[^"]*">([^<]+)<\/span><\/a>/g)];
    expect(links.map(([, url, name]) => [name, url])).toEqual(
      SOURCES.map((name) => [name, apps.find((app) => app.name === name).url]),
    );
    expect(connected).not.toContain("BatchQuest");
  });
});

describe("the BatchBrain card", () => {
  it("is the same markup for a visitor and the owner", () => {
    expect(render(OWNER)).toBe(render());
  });

  it("names what else is built on BatchBrain", () => {
    expect(platform.description).toMatch(/ BatchQuest and BatchWrap are built on it too\.$/);
    expect(render()).toContain("BatchQuest and BatchWrap are built on it too.");
  });
});
