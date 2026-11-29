import { Suspense, lazy } from "react";

// /owner, the owner sign-in page, is a lazy chunk like the wrap, so the home page never
// downloads it.
const OwnerPage = lazy(() => import("./owner/OwnerPage.jsx"));

export default function OwnerRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0a]" />}>
      <OwnerPage />
    </Suspense>
  );
}
