import { useState } from "react";
import { showFooterSignIn } from "../lib/ownerDevice";

// Installed home-screen apps keep their own storage and have no address bar to reach /owner, so
// there, and only until this device holds a confirmed owner session, the footer carries a quiet
// "Owner sign in". It opens the sign-in dialog in place; the dialog's code (src/owner/) is only
// imported on tap, and Supabase only on submit. A normal browser tab renders the footer as before.
export default function Footer() {
  const year = new Date().getFullYear();
  const [signInOffered] = useState(showFooterSignIn);
  const [Dialog, setDialog] = useState(null);

  const openSignIn = () => {
    import("../owner/OwnerSignInHost.jsx")
      .then((m) => setDialog(() => m.default))
      .catch(() => {
        // Offline or a failed chunk: nothing opens, and the footer stays as it is.
      });
  };

  return (
    <footer className="border-t border-[#1f1f1f] py-8 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-[#f5f5f5]">Batch Apps</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
        </div>
        <p className="text-xs text-[#888888]">
          © {year} Batch Apps. All rights reserved.
        </p>
        {signInOffered && (
          <button
            type="button"
            onClick={openSignIn}
            data-owner-sign-in=""
            className="rounded text-xs text-[#555555] underline decoration-[#555555]/50 underline-offset-4 transition-colors hover:text-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          >
            Owner sign in
          </button>
        )}
      </div>
      {Dialog && <Dialog onClose={() => setDialog(null)} />}
    </footer>
  );
}
