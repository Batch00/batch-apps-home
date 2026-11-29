import { Eye, Lock, LogOut, RotateCw } from "lucide-react";
import { useOwner } from "./ownerContext";

const QUIET_BUTTON =
  "inline-flex items-center gap-1.5 rounded-full text-caption font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function SignOutButton() {
  const owner = useOwner();
  return (
    <button
      type="button"
      onClick={owner.signOut}
      className={`${QUIET_BUTTON} p-2 text-text-muted hover:text-text-primary`}
      title="Sign out"
    >
      <LogOut size={16} aria-hidden="true" />
      <span className="sr-only lg:not-sr-only">Sign out</span>
    </button>
  );
}

// One side of the view switch. The active side is filled; the other is a quiet tap target.
function ViewOption({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 py-1.5 text-caption font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active ? "bg-accent text-white" : "bg-transparent text-text-muted hover:text-text-primary"
      }`}
    >
      <Icon size={13} aria-hidden="true" />
      {children}
    </button>
  );
}

// Top bar, signed in as the owner: a segmented [Private | Public] switch, then sign out.
// The choice is remembered on this device (localStorage batchwrap:view, shared with the home
// page). Visitors see nothing here: the only way in is the unlinked /owner page.
export function OwnerControls() {
  const owner = useOwner();

  if (owner.status === "idle" || owner.status === "checking") return null;

  if (owner.status === "unavailable") {
    return (
      <div className="flex items-center gap-1 sm:gap-2">
        <button type="button" onClick={owner.retry} className={`${QUIET_BUTTON} px-2 py-1.5 text-secondary hover:text-text-primary`}>
          <RotateCw size={14} aria-hidden="true" />
          Private view failed, retry
        </button>
        <SignOutButton />
      </div>
    );
  }

  const isPrivate = owner.showPrivate;
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <p role="status" className="sr-only">
        {isPrivate ? "Private view" : "Public view"}
      </p>
      <div role="group" aria-label="View" className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5">
        <ViewOption active={isPrivate} onClick={() => !isPrivate && owner.setView("private")} icon={Lock}>
          Private
        </ViewOption>
        <ViewOption active={!isPrivate} onClick={() => isPrivate && owner.setView("public")} icon={Eye}>
          Public
        </ViewOption>
      </div>
      <SignOutButton />
    </div>
  );
}

// Closing chapter, private view: what this view shows.
export function ClosingOwnerNote() {
  const owner = useOwner();
  if (!owner.showPrivate) return null;
  return (
    <p className="mt-3 flex max-w-xl items-center gap-2 text-caption text-accent">
      <Lock size={13} aria-hidden="true" />
      Private view. Amounts, trip names and dates are shown to you only.
    </p>
  );
}
