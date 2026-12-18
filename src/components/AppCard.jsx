import { useState } from "react";
import { ExternalLink, Lock } from "lucide-react";
import { isKnownOwner } from "../lib/ownerDevice";
import { statusConfig } from "./statusConfig";

function OpenApp({ url }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[#3b82f6] hover:text-[#60a5fa] transition-colors group"
    >
      Open App
      <ExternalLink
        size={14}
        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );
}

// A Private app opens only on a device with a confirmed owner session (read once per page load);
// everyone else sees "Owner only" and no link. This hides the link, not the app: the app's own
// sign-in is what protects it.
function PrivateAction({ url }) {
  const [owner] = useState(isKnownOwner);
  if (owner) return <OpenApp url={url} />;
  return (
    <p className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[#888888]">
      <Lock size={14} aria-hidden="true" />
      Owner only
    </p>
  );
}

export default function AppCard({ app }) {
  const status = statusConfig[app.status] ?? statusConfig["Coming Soon"];

  return (
    <div className="card-hover flex flex-col p-6 rounded-xl bg-[#111111] border border-[#222222] h-full">
      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <span className="text-3xl">{app.icon}</span>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${status.bg} ${status.text} ${status.border}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>

      {/* Name & description */}
      <h3 className="text-base font-bold text-[#f5f5f5] mb-1">{app.name}</h3>
      <p className="text-sm text-[#888888] leading-relaxed flex-1 mb-4">
        {app.description}
      </p>

      {/* Tags */}
      {app.tags && app.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-5">
          {app.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-xs text-[#888888] bg-[#1a1a1a] border border-[#222222]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* CTA */}
      {app.status === "Private" ? <PrivateAction url={app.url} /> : <OpenApp url={app.url} />}
    </div>
  );
}
