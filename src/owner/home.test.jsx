import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import fixture from "../wrap/fixtures/2026.json";
import sample from "../wrap/fixtures/private/sample.json";
import { YtdBento } from "../components/YtdSection.jsx";
import * as ui from "./HomeOwner.jsx";

// The home page's YTD section: the money tiles show only with a confirmed owner session and the
// Private view; visitors get exactly today's section.
const ROOT = join(import.meta.dirname, "..", "..");
const store = { setView: () => {}, retry: () => {} };
const owner = (state) => ({ ui, store, state: { view: "private", block: null, showPrivate: false, ...state } });
const MONEY = /BatchFlow|BatchFolio|net worth|of plan spent|income saved|\$\d/;

describe("the home YTD section", () => {
  it("is the public section for a visitor: no switch, no Private label, no money", () => {
    const html = renderToStaticMarkup(<YtdBento data={fixture} />);
    expect(html).not.toMatch(MONEY);
    expect(html).not.toMatch(/Private|aria-label="View"/);
    expect(html).toContain("Real data, counts only.");
  });

  it("shows the switch but no money in the owner's Public view", () => {
    const html = renderToStaticMarkup(<YtdBento data={fixture} owner={owner({ status: "owner", view: "public" })} />);
    expect(html).toContain('aria-label="View"');
    expect(html).not.toMatch(MONEY);
    expect(html).toContain("Real data, counts only.");
  });

  it("shows no money while the block is loading or after it failed", () => {
    for (const status of ["checking", "unavailable"]) {
      const html = renderToStaticMarkup(<YtdBento data={fixture} owner={owner({ status })} />);
      expect(html, status).not.toMatch(MONEY);
    }
  });

  it("is the public section again when the session turned out not to be the owner's", () => {
    const html = renderToStaticMarkup(<YtdBento data={fixture} owner={owner({ status: "gone" })} />);
    expect(html).not.toMatch(/aria-label="View"|Private/);
    expect(html).not.toMatch(MONEY);
  });

  it("adds the money tiles and the Private label with an owner session and the Private view", () => {
    const html = renderToStaticMarkup(
      <YtdBento data={fixture} owner={owner({ status: "owner", block: sample.private, showPrivate: true })} />,
    );
    expect(html).toContain('aria-label="View"');
    expect(html).toMatch(/>Private</);
    // Completed months only, as in the wrap: ten full months on the November sample.
    expect(html).toContain("99%");
    expect(html).toMatch(/\$21,700 of \$22,000 over 10 full months/);
    expect(html).toContain("28.8%");
    expect(html).toContain("$9,500 saved of $33,000 income");
    expect(html).toContain("Best month: March, 36.7%");
    // Eleven monthly savings bars, November (the month in progress) dimmer.
    expect(html.match(/data-month="/g)).toHaveLength(11);
    expect(html).toMatch(/data-month="11" data-partial=""[^>]*opacity-45/);
    expect(html).not.toMatch(/data-month="3" data-partial/);
    expect(html).toContain("$48,000");
    expect(html).toMatch(/up \$9,000/);
    expect(html).toContain("Outside fixed bills, Groceries led.");
    expect(html).not.toContain("Real data, counts only.");
  });

  it("labels the net worth line with its first and last months", () => {
    const html = renderToStaticMarkup(
      <YtdBento data={fixture} owner={owner({ status: "owner", block: sample.private, showPrivate: true })} />,
    );
    expect(html).toMatch(/data-label="from"[^>]*>Jan</);
    expect(html).toMatch(/data-label="to"[^>]*>Nov</);

    const block = structuredClone(sample.private);
    block.money.net_worth.monthly = block.money.net_worth.monthly.filter((m) => m.month >= 4);
    block.money.net_worth.start_date = "2026-04-09";
    const midYear = renderToStaticMarkup(<YtdBento data={fixture} owner={owner({ status: "owner", block, showPrivate: true })} />);
    expect(midYear).toMatch(/data-label="from"[^>]*>Apr</);
    expect(midYear).toContain("since April 9");
  });

  it("marks 100% of plan and the overflow when spending ran over", () => {
    const under = renderToStaticMarkup(
      <YtdBento data={fixture} owner={owner({ status: "owner", block: sample.private, showPrivate: true })} />,
    );
    expect(under).not.toMatch(/data-plan-marker|data-overflow/);

    const block = structuredClone(sample.private);
    for (const m of block.money.monthly) m.spend = m.planned * 1.25;
    const over = renderToStaticMarkup(<YtdBento data={fixture} owner={owner({ status: "owner", block, showPrivate: true })} />);
    expect(over).toContain("125%");
    expect(over).toMatch(/data-plan-marker=""[^>]*left:80%/);
    expect(over).toMatch(/data-overflow=""[^>]*bg-\[#93c5fd\][^>]*width:20%/);
  });
});

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

// Source files that ship (tests and their helpers are not bundled).
const shipped = filesUnder(join(ROOT, "src")).filter((f) => /\.(js|jsx)$/.test(f) && !/\.test\.jsx?$|testStorage\.js$/.test(f));

describe("what visitors download", () => {
  it("reaches Supabase only through import(), from the owner session code and the invite overlay", () => {
    const users = shipped.filter((f) => /lib\/supabase/.test(readFileSync(f, "utf8")));
    expect(users.map((f) => relative(ROOT, f).replaceAll("\\", "/")).sort()).toEqual(["src/App.jsx", "src/owner/session.js"]);
    for (const file of users) {
      const code = readFileSync(file, "utf8");
      expect(code, file).not.toMatch(/^import[^;]*lib\/supabase/m);
      expect(code, file).toMatch(/import\(["'][./]*lib\/supabase/);
    }
    expect(readFileSync(join(ROOT, "src/App.jsx"), "utf8")).toMatch(/if \(password|showPasswordSetup/);
  });

  it("reaches the owner code from the home page only through import(), behind homeOwnerMode", () => {
    const home = [join(ROOT, "src/main.jsx"), join(ROOT, "src/App.jsx"), ...shipped.filter((f) => ["components", "lib", "hooks"].some((dir) => f.startsWith(join(ROOT, "src", dir))))];
    expect(home.length).toBeGreaterThan(10);
    for (const file of home) {
      const code = readFileSync(file, "utf8");
      expect(code, file).not.toMatch(/from ["'][./]*owner\//);
    }
    const section = readFileSync(join(ROOT, "src/components/YtdSection.jsx"), "utf8");
    expect(section).toMatch(/if \(homeOwnerMode\(\) === "visitor"\) return undefined;\s+let cancelled = false;\s+let store = null;\s+Promise\.all\(\[import\("\.\.\/owner\/HomeOwner\.jsx"\)/);
  });
});

describe("/owner", () => {
  it("is routed by main.jsx to the lazy owner page", () => {
    const main = readFileSync(join(ROOT, "src/main.jsx"), "utf8");
    expect(main).toMatch(/isOwnerPath\(window\.location\.pathname\)/);
    expect(main).toMatch(/<OwnerRoute \/>/);
    expect(readFileSync(join(ROOT, "src/OwnerRoute.jsx"), "utf8")).toMatch(/lazy\(\(\) => import\("\.\/wrap\/owner\/OwnerPage\.jsx"\)\)/);
  });

  it("is served as owner.html, noindex, and built by Vite", () => {
    const html = readFileSync(join(ROOT, "owner.html"), "utf8");
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(html).not.toMatch(/og:|twitter:|private|savings|net worth|spend/i);
    const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
    expect(vercel.rewrites).toContainEqual({ source: "/owner", destination: "/owner.html" });
    const robots = vercel.headers.find((h) => h.source === "/owner(.*)");
    expect(robots.headers).toContainEqual({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    expect(readFileSync(join(ROOT, "vite.config.js"), "utf8")).toMatch(/owner: resolve\(import\.meta\.dirname, 'owner\.html'\)/);
  });

  it("is linked from nowhere and left out of the manifest", () => {
    expect(readFileSync(join(ROOT, "public/manifest.webmanifest"), "utf8")).not.toMatch(/owner/i);
    for (const file of [...shipped, join(ROOT, "index.html"), join(ROOT, "wrap.html")]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/["'`]\/owner\/?["'`]/);
    }
  });
});
