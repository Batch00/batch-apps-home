import { hook } from "../../data/career";
import Card from "./Card";

function ArcStep({ label, index }) {
  const current = index === hook.arc.length - 1;
  // The line into the current step is the bright one.
  const line = index === hook.arc.length - 2 ? "bg-accent/55" : "bg-[#22344f]";
  return (
    <li className="min-w-0">
      <div className="flex h-3 items-center" aria-hidden="true">
        {current ? (
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_rgba(59,130,246,0.25),0_0_12px_rgba(59,130,246,0.7)]" />
        ) : (
          <>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#4b5f7d]" />
            <span className={`mx-2 h-px flex-1 ${line}`} />
          </>
        )}
      </div>
      <p
        className={`mt-2.5 text-xs leading-[1.4] ${
          current ? "font-semibold text-text-primary" : "mr-3 font-medium text-text-muted"
        }`}
      >
        {label}
      </p>
    </li>
  );
}

export default function HookCard() {
  return (
    <Card tone="navy" className="flex flex-col p-7 lg:col-span-2">
      <p className="mb-4 text-[13px] leading-normal text-text-muted">
        <span className="font-semibold text-text-primary">{hook.name}</span> · {hook.title}
      </p>
      <h3 className="mb-4 text-2xl font-extrabold leading-[1.18] tracking-[-0.01em] text-text-primary sm:text-[30px] sm:leading-[1.18]">
        {hook.lines.map((line) => (
          <span key={line} className="block [text-wrap:balance]">{line}</span>
        ))}
      </h3>
      <p className="max-w-[620px] text-sm leading-[1.65] text-text-muted">{hook.body}</p>

      <div className="min-h-6 flex-1" />

      <div className="border-t border-[#162740] pt-[18px]">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">{hook.arcLabel}</p>
          <p className="text-xs text-text-muted">{hook.arcRange}</p>
        </div>
        <ol aria-label={hook.arcLabel} className="grid grid-cols-3">
          {hook.arc.map((label, i) => (
            <ArcStep key={label} label={label} index={i} />
          ))}
        </ol>
      </div>
    </Card>
  );
}
