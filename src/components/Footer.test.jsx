import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import Footer from "./Footer.jsx";
import { OWNER_KEY } from "../lib/ownerDevice.js";
import { SESSION_ENTRY, installStorage, removeStorage } from "../owner/testStorage.js";

// The footer's "Owner sign in" shows only in the installed home-screen app, and only until the
// device holds a confirmed owner session. A browser tab gets exactly the old footer.
const ROOT = join(import.meta.dirname, "..", "..");

function device({ standaloneMedia = false, iosStandalone, storage = {} } = {}) {
  installStorage(storage);
  window.matchMedia = (query) => ({ matches: standaloneMedia && query === "(display-mode: standalone)" });
  window.navigator = iosStandalone === undefined ? {} : { standalone: iosStandalone };
}

const render = () => renderToStaticMarkup(<Footer />);

afterEach(removeStorage);

describe("footer in a browser tab", () => {
  it("has no sign-in, signed out or not", () => {
    device();
    expect(render()).not.toMatch(/sign in|data-owner-sign-in/i);
    device({ iosStandalone: false, storage: SESSION_ENTRY });
    expect(render()).not.toMatch(/sign in/i);
  });

  it("has no sign-in with no window at all", () => {
    removeStorage();
    expect(render()).not.toMatch(/sign in/i);
  });
});

describe("footer in the installed app", () => {
  it("offers a quiet sign-in in display-mode standalone", () => {
    device({ standaloneMedia: true });
    const html = render();
    expect(html).toMatch(/<button[^>]*data-owner-sign-in=""[^>]*>Owner sign in<\/button>/);
    // A button that opens the dialog in place, not a link to /owner.
    expect(html).not.toContain('href="/owner"');
  });

  it("offers it on iOS through navigator.standalone", () => {
    device({ iosStandalone: true });
    expect(render()).toContain("Owner sign in");
  });

  it("offers it with an unconfirmed session (a Safari sign-in never carries over)", () => {
    device({ iosStandalone: true, storage: SESSION_ENTRY });
    expect(render()).toContain("Owner sign in");
  });

  it("hides it once the device holds a confirmed owner session", () => {
    device({ iosStandalone: true, storage: { ...SESSION_ENTRY, [OWNER_KEY]: "1" } });
    expect(render()).not.toMatch(/sign in/i);
  });
});

describe("what the footer downloads", () => {
  it("reaches the dialog only through import() on tap, never Supabase directly", () => {
    const code = readFileSync(join(ROOT, "src/components/Footer.jsx"), "utf8");
    expect(code).not.toMatch(/^import[^;]*owner\//m);
    expect(code).not.toMatch(/supabase/);
    expect(code).toMatch(/const openSignIn = \(\) => \{\s+import\("\.\.\/owner\/OwnerSignInHost\.jsx"\)/);
    // The host and its dialog reach Supabase only through session.js, on submit.
    for (const file of ["src/owner/OwnerSignInHost.jsx", "src/owner/SignInDialog.jsx"]) {
      expect(readFileSync(join(ROOT, file), "utf8"), file).not.toMatch(/supabase/);
    }
  });
});
