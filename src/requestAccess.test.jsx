import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BackToTopButton } from "./components/BackToTop.jsx";

// REQUEST_ACCESS_ENABLED (src/config.js) on and off, whatever it is set to today. The api side is in
// api/_lib/access-routes.node-test.js.

// The year-to-date section reads a client-only store, so it cannot render to a string.
vi.mock("./components/YtdSection", () => ({ default: () => null }));

async function renderHome(enabled) {
  vi.resetModules();
  vi.doMock("./config", () => ({ REQUEST_ACCESS_ENABLED: enabled }));
  const { default: App } = await import("./App.jsx");
  return renderToStaticMarkup(<App />);
}

afterEach(() => {
  vi.doUnmock("./config");
  vi.resetModules();
});

describe("the home page", () => {
  it("shows the floating button when Request Access is on", async () => {
    expect(await renderHome(true)).toMatch(/<button[^>]*>Request Access<\/button>/);
  });

  it("invites nobody when it is off, and keeps the rest of the page", async () => {
    const html = await renderHome(false);
    expect(html).not.toMatch(/request.?access|invite.only|get access/i);
    for (const id of ["apps", "about", "contact"]) expect(html).toContain(`id="${id}"`);
    expect(html).toContain("https://batchflow.batch-apps.com");
  });

  it("handles #request-access only in the component that is left out when it is off", () => {
    const files = readdirSync(import.meta.dirname, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && /\.jsx?$/.test(f.name) && !/\.test\.jsx?$/.test(f.name) && f.name !== "config.js")
      .map((f) => join(f.parentPath, f.name))
      .filter((path) => readFileSync(path, "utf8").includes("request-access"))
      .map((path) => relative(import.meta.dirname, path).replaceAll("\\", "/"));
    expect(files).toEqual(["components/RequestAccess.jsx"]);
  });
});

describe("the back-to-top button", () => {
  it("sits above the Request Access button when that is on", () => {
    const html = renderToStaticMarkup(<BackToTopButton raised />);
    expect(html).toMatch(/ bottom-\[3\.25rem\] .* sm:bottom-\[88px\] /);
  });

  it("takes the corner on phones and keeps clear of the footer above that when it is off", () => {
    const html = renderToStaticMarkup(<BackToTopButton raised={false} />);
    expect(html).toMatch(/ bottom-4 .* sm:bottom-\[88px\] /);
    expect(html).not.toContain("bottom-[3.25rem]");
  });
});
