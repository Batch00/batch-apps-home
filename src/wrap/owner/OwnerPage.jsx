import { useEffect } from "react";
import "../wrap.css";
import { isKnownOwner } from "../../lib/ownerDevice";
import { ownerSignIn } from "../../owner/ownerSignIn";
import { SignInDialog } from "./SignInDialog";

// /owner: the only way to sign in. It is linked from nowhere, left out of the manifest and
// marked noindex (owner.html, an X-Robots-Tag header in vercel.json, and the meta tag below for
// the dev server). Supabase loads only when the form is submitted, so even a visitor who finds
// this page downloads none of it by looking.
// Signing in (src/owner/ownerSignIn.js) checks the account with the private endpoint; a
// confirmed owner lands on the home page with the view set to Private.

function goHome() {
  window.location.replace("/");
}

export default function OwnerPage() {
  useEffect(() => {
    document.title = "Sign in · Batch Apps";
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex, nofollow";
  }, []);

  const onSignIn = async (email, password) => {
    const result = await ownerSignIn(email, password);
    if (result.ok) goHome();
    return result;
  };

  return (
    <div className="wrap-root min-h-stage bg-background font-sans text-text-primary">
      <SignInDialog
        onSignIn={onSignIn}
        onClose={goHome}
        notice={isKnownOwner() ? "This device is already signed in as the owner." : null}
      />
    </div>
  );
}
