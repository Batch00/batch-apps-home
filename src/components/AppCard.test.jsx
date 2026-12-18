import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import AppCard from "./AppCard.jsx";
import { apps } from "../data/apps.js";
import { OWNER_KEY } from "../lib/ownerDevice.js";
import { SESSION_ENTRY, installStorage, removeStorage } from "../owner/testStorage.js";

// A Private app's card opens only on a device with a confirmed owner session. Everyone else sees
// "Owner only" and no link. Cards with any other status are the same for everyone.
const ROOT = join(import.meta.dirname, "..", "..");
const OWNER = { ...SESSION_ENTRY, [OWNER_KEY]: "1" };
const quest = apps.find((app) => app.name === "BatchQuest");

function render(app, storage = {}) {
  installStorage(storage);
  return renderToStaticMarkup(<AppCard app={app} />);
}

afterEach(removeStorage);

describe("a Private card", () => {
  it("is BatchQuest, the last app in the grid", () => {
    expect(apps.at(-1)).toBe(quest);
    expect(quest.status).toBe("Private");
    expect(apps).toHaveLength(6);
  });

  it("shows a visitor the blue Private pill and Owner only, with no link", () => {
    const html = render(quest);
    expect(html).toMatch(/bg-\[#3b82f6\]\/10 text-\[#3b82f6\] border-\[#3b82f6\]\/20"><span class="[^"]*bg-\[#3b82f6\]"><\/span>Private<\/span>/);
    expect(html).toContain("Owner only");
    expect(html).not.toMatch(/<a[\s>]|href=|Open App/);
    expect(html).not.toContain(quest.url);
  });

  it("hides the Lock icon from screen readers", () => {
    expect(render(quest)).toMatch(/<svg[^>]*lucide-lock[^>]*aria-hidden="true"[^>]*>.*<\/svg>Owner only<\/p>/);
  });

  it("stays closed with only half of a confirmed owner session, or no storage at all", () => {
    expect(render(quest, SESSION_ENTRY)).not.toMatch(/<a[\s>]|Open App/);
    expect(render(quest, { [OWNER_KEY]: "1" })).not.toMatch(/<a[\s>]|Open App/);
    removeStorage();
    expect(renderToStaticMarkup(<AppCard app={quest} />)).toContain("Owner only");
  });

  it("opens the app for a confirmed owner", () => {
    const html = render(quest, OWNER);
    expect(html).toMatch(/<a href="https:\/\/batchquest\.batch-apps\.com" target="_blank" rel="noopener noreferrer"[^>]*>Open App</);
    expect(html).toContain("Private</span>");
    expect(html).not.toContain("Owner only");
  });
});

describe("every other card", () => {
  const app = { name: "Sample", description: "What it does.", icon: "🔧", status: "Live", url: "https://example.com", tags: ["React"] };

  // The exact markup from before the Private status existed.
  const LIVE_CARD =
    '<div class="card-hover flex flex-col p-6 rounded-xl bg-[#111111] border border-[#222222] h-full"><div class="flex items-start justify-between mb-4"><span class="text-3xl">🔧</span><span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-green-400/10 text-green-400 border-green-400/20"><span class="w-1.5 h-1.5 rounded-full bg-green-400"></span>Live</span></div><h3 class="text-base font-bold text-[#f5f5f5] mb-1">Sample</h3><p class="text-sm text-[#888888] leading-relaxed flex-1 mb-4">What it does.</p><div class="flex flex-wrap gap-1.5 mb-5"><span class="px-2 py-0.5 rounded text-xs text-[#888888] bg-[#1a1a1a] border border-[#222222]">React</span></div><a href="https://example.com" target="_blank" rel="noopener noreferrer" class="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[#3b82f6] hover:text-[#60a5fa] transition-colors group">Open App<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-external-link transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true"><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg></a></div>';

  it("keeps the Live card's markup exactly, for a visitor and for the owner", () => {
    expect(render(app)).toBe(LIVE_CARD);
    expect(render(app, OWNER)).toBe(LIVE_CARD);
  });

  it("keeps Open App on Beta and Coming Soon", () => {
    for (const status of ["Beta", "Coming Soon"]) {
      const html = render({ ...app, status });
      expect(html, status).toMatch(/<a href="https:\/\/example\.com"[^>]*>Open App</);
      expect(html, status).toContain(`${status}</span>`);
      expect(html, status).not.toContain("Owner only");
    }
  });
});

describe("what the card downloads", () => {
  it("never reaches into src/owner/", () => {
    const code = readFileSync(join(ROOT, "src/components/AppCard.jsx"), "utf8");
    expect(code).not.toMatch(/["'][./]*owner\//);
  });
});
