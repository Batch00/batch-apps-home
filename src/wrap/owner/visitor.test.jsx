import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import fixture from "../fixtures/2026.json";
import { chaptersFor } from "../chapters/index.js";
import Closing from "../chapters/Closing.jsx";
import { TopBar } from "../components/Chrome.jsx";
import { yearState } from "../format.js";
import { OwnerContext } from "./ownerContext.js";

// Visitors see no way to sign in anywhere in the wrap; the owner keeps the switch and sign out.
const ROOT = join(import.meta.dirname, "..", "..", "..");

const ctx = (over = {}) => ({
  status: "idle",
  view: "private",
  showPrivate: false,
  block: null,
  settled: true,
  signOut: async () => {},
  setView: () => {},
  retry: () => {},
  ...over,
});

function render(node, value = ctx()) {
  return renderToStaticMarkup(<OwnerContext.Provider value={value}>{node}</OwnerContext.Provider>);
}

const chapters = chaptersFor(fixture);
const closingMeta = (() => {
  const c = chapters.find((ch) => ch.id === "closing");
  return { id: c.id, label: c.label, length: c.length, number: c.number };
})();

describe("the wrap for a visitor", () => {
  it("has no sign-in in the top bar", () => {
    for (const status of ["idle", "checking"]) {
      const html = render(<TopBar label="2026 so far" chapters={chapters} />, ctx({ status }));
      expect(html).not.toMatch(/sign in|lucide-lock/i);
      expect(html).not.toMatch(/Private|Public/);
    }
  });

  it("has no sign-in link in the closing chapter", () => {
    const html = render(<Closing data={fixture} meta={closingMeta} state={yearState(fixture)} />);
    expect(html).not.toMatch(/sign in/i);
    expect(html).toContain("Back to Batch Apps");
  });

  it("ships no sign-in dialog or sign-in call", () => {
    for (const file of ["src/wrap/WrapApp.jsx", "src/wrap/owner/OwnerProvider.jsx", "src/wrap/owner/OwnerControls.jsx", "src/wrap/chapters/Closing.jsx"]) {
      const code = readFileSync(join(ROOT, file), "utf8");
      expect(code, file).not.toMatch(/SignInDialog|signInAndLoad|openSignIn|signInWithPassword/);
    }
  });
});

describe("the wrap for the signed-in owner", () => {
  it("keeps the Private | Public switch and sign out", () => {
    const html = render(<TopBar label="2026 so far" chapters={chapters} />, ctx({ status: "owner", block: {}, showPrivate: true }));
    expect(html).toContain('aria-label="View"');
    expect(html).toMatch(/Private/);
    expect(html).toMatch(/Public/);
    expect(html).toMatch(/Sign out/);
  });
});
