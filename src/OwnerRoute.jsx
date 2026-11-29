import { Suspense, lazy } from "react";

// /owner, the unlinked owner sign-in page, is a lazy chunk (JS and CSS) like the wrap, so the
// home page never downloads it.
const OwnerPage = lazy(() => import("./wrap/owner/OwnerPage.jsx"));

export default function OwnerRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0a]" />}>
      <OwnerPage />
    </Suspense>
  );
}
