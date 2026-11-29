import { Eye, Landmark, Lock, PiggyBank, RotateCw, Wallet } from "lucide-react";
import { moneyGlance } from "./money.js";

// The home page's owner extras for the YTD section, loaded with import() only when
// src/lib/ownerDevice.js says this device holds a confirmed owner session (state lives in
// homeOwnerStore.js). Visitors never load this file, so the home bundle carries none of it.
//   Public view   the switch on the section header, nothing else.
//   Private view  the money tiles and a Private label on the header, once the block is in.

const money = (v) =>
  typeof v === "number" && Number.isFinite(v) ? `${v < 0 && Math.round(Math.abs(v)) > 0 ? "-" : ""}$${Math.round(Math.abs(v)).toLocaleString("en-US")}` : null;
const pct = (v, decimals = 0) =>
  typeof v === "number" && Number.isFinite(v) ? `${v.toLocaleString("en-US", { maximumFractionDigits: decimals })}%` : null;
const plural = (n, one, many = `${one}s`) => (n === 1 ? one : many);

function ViewOption({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active ? "bg-accent text-white" : "text-text-muted hover:text-text-primary"
      }`}
    >
      <Icon size={13} aria-hidden="true" />
      {children}
    </button>
  );
}

export function PrivateLabel() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
      <Lock size={11} aria-hidden="true" />
      Private
    </span>
  );
}

// The section header's owner controls: the same [Private | Public] switch as the wrap.
export function OwnerSwitch({ state, store }) {
  if (state.status === "gone") return null;
  const isPrivate = state.view === "private";
  return (
    <div className="flex items-center gap-2">
      {state.status === "unavailable" && isPrivate && (
        <button
          type="button"
          onClick={store.retry}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <RotateCw size={13} aria-hidden="true" />
          Private tiles failed, retry
        </button>
      )}
      <p role="status" className="sr-only">
        {isPrivate ? "Private view" : "Public view"}
      </p>
      <div role="group" aria-label="View" className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5">
        <ViewOption active={isPrivate} onClick={() => !isPrivate && store.setView("private")} icon={Lock}>
          Private
        </ViewOption>
        <ViewOption active={!isPrivate} onClick={() => isPrivate && store.setView("public")} icon={Eye}>
          Public
        </ViewOption>
      </div>
    </div>
  );
}

function MoneyTile({ icon: Icon, app, children }) {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-accent/25 bg-surface p-5 sm:p-6 md:order-5 md:col-span-4">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted sm:text-xs">
        <Icon size={15} className="flex-shrink-0 text-accent" aria-hidden="true" />
        {app}
        <span className="ml-auto">
          <PrivateLabel />
        </span>
      </p>
      {children}
    </div>
  );
}

function Big({ children }) {
  return <p className="text-4xl font-extrabold tabular-nums leading-none text-text-primary sm:text-5xl">{children}</p>;
}

function Sparkline({ monthly }) {
  const points = monthly.filter((m) => m && Number.isInteger(m.month) && typeof m.value === "number");
  if (points.length < 2) return null;
  const values = points.map((m) => m.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const d = points
    .map((m, i) => `${i ? "L" : "M"}${(((m.month - 1) / 11) * 100).toFixed(2)},${(22 - ((m.value - min) / span) * 20).toFixed(2)}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-auto h-10 w-full overflow-visible pt-4" aria-hidden="true">
      <path d={d} fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

// Three tiles under the public bento: spend against plan (completed months only, as in the
// wrap), the savings rate, and net worth with its change since tracking started.
export function MoneyTiles({ data, block }) {
  const d = { ...data, private: block };
  const glance = moneyGlance(d);
  if (!glance) return null;
  const { plan, savings, netWorth, topFlexible } = glance;
  const final = data.is_partial === false;
  const span = netWorth?.since ? `since ${netWorth.since}` : final ? `in ${data.year}` : "this year";

  return (
    <>
      {plan && (
        <MoneyTile icon={Wallet} app="BatchFlow">
          <Big>{pct(plan.pct)}</Big>
          <p className="mt-2 text-sm text-text-muted">
            of plan spent: {money(plan.spend)} of {money(plan.planned)} over {plan.months}
            {final ? "" : " full"} {plural(plan.months, "month")}
          </p>
          <span className="mt-auto block pt-4" aria-hidden="true">
            <span className="block h-1.5 overflow-hidden rounded-full bg-border">
              <span
                className={`block h-full rounded-full ${plan.spend > plan.planned ? "bg-accent" : "bg-[#5a5a5a]"}`}
                style={{ width: `${Math.max(2, Math.min(100, (plan.spend / plan.planned) * 100))}%` }}
              />
            </span>
          </span>
          <p className="mt-2 text-xs text-text-muted">
            {plan.monthsUnder} of {plan.months} months under plan
            {topFlexible ? `. Outside fixed bills, ${topFlexible.category} led.` : "."}
          </p>
        </MoneyTile>
      )}
      {savings && (
        <MoneyTile icon={PiggyBank} app="BatchFlow">
          <Big>{pct(savings.ratePct, 1)}</Big>
          <p className="mt-2 text-sm text-text-muted">of income saved{final ? "" : " so far"}</p>
        </MoneyTile>
      )}
      {netWorth && (
        <MoneyTile icon={Landmark} app="BatchFolio">
          <Big>{money(netWorth.latest)}</Big>
          <p className="mt-2 text-sm text-text-muted">
            net worth
            {typeof netWorth.change === "number" && Math.round(netWorth.change) !== 0 && (
              <>
                ,{" "}
                <span className={netWorth.change > 0 ? "font-semibold text-accent" : "font-semibold text-text-primary"}>
                  {netWorth.change > 0 ? "up" : "down"} {money(Math.abs(netWorth.change))}
                </span>{" "}
                {span}
              </>
            )}
          </p>
          <Sparkline monthly={block?.money?.net_worth?.monthly ?? []} />
        </MoneyTile>
      )}
    </>
  );
}

// Replaces the section's "counts only" line while the private tiles show.
export function PrivateNote() {
  return <>Private view: the money tiles are shown to you only, on this device.</>;
}
