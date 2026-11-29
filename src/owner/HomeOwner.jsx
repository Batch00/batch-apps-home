import { Eye, Landmark, Lock, PiggyBank, RotateCw, Wallet } from "lucide-react";
import { moneyGlance, planBar } from "./money.js";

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

// The three money tiles share one shape, so they stay the same height side by side on desktop and
// stacked on a phone: the number, a text slot of up to two lines, a picture slot of a fixed
// height, and a caption slot of up to two lines.
function MoneyTile({ icon: Icon, app, value, text, picture, caption }) {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-accent/25 bg-surface p-5 sm:p-6 md:order-5 md:col-span-4">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted sm:text-xs">
        <Icon size={15} className="flex-shrink-0 text-accent" aria-hidden="true" />
        {app}
        <span className="ml-auto">
          <PrivateLabel />
        </span>
      </p>
      <p className="text-4xl font-extrabold tabular-nums leading-none text-text-primary sm:text-5xl">{value}</p>
      <p className="mt-2 min-h-[2.5rem] text-sm leading-5 text-text-muted">{text}</p>
      <div className="mt-auto flex h-12 items-end pt-3" aria-hidden="true">
        {picture}
      </div>
      <p className="mt-2 min-h-[2rem] text-xs leading-4 text-text-muted">{caption}</p>
    </div>
  );
}

// Spend against plan (planBar in money.js). Over plan, a thin marker stands at 100% of plan and
// the overflow past it is a lighter blue.
function PlanBar({ plan }) {
  const bar = planBar(plan);
  if (!bar) return null;
  return (
    <span className="relative block h-1.5 w-full" data-over={bar.over ? "" : undefined}>
      <span className="absolute inset-0 overflow-hidden rounded-full bg-border">
        <span
          className={`absolute inset-y-0 left-0 ${bar.over ? "bg-accent" : "rounded-full bg-[#5a5a5a]"}`}
          style={{ width: `${bar.fillPct}%` }}
        />
        {bar.over && (
          <span data-overflow="" className="absolute inset-y-0 right-0 bg-[#93c5fd]" style={{ width: `${bar.overflowPct}%` }} />
        )}
      </span>
      {bar.over && (
        <span
          data-plan-marker=""
          className="absolute -bottom-1 -top-1 w-0.5 -translate-x-1/2 rounded-full bg-text-primary"
          style={{ left: `${bar.markerPct}%` }}
        />
      )}
    </span>
  );
}

// Savings rate by month; the month in progress is dimmer, as in the wrap's Money chapter.
function SavingsBars({ months }) {
  const byMonth = new Map(months.map((m) => [m.month, m]));
  const max = Math.max(1, ...months.map((m) => m.ratePct));
  return (
    <span className="flex h-full w-full items-end gap-1">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
        const m = byMonth.get(month);
        if (!m) return <span key={month} className="h-px flex-1 bg-border" />;
        return (
          <span
            key={month}
            data-month={month}
            data-partial={m.partial ? "" : undefined}
            className={`flex-1 rounded-t-[2px] ${m.ratePct > 0 ? "bg-accent/75" : "bg-border"} ${m.partial ? "opacity-45" : ""}`}
            style={{ height: `${m.ratePct > 0 ? Math.max(8, (m.ratePct / max) * 100) : 6}%` }}
          />
        );
      })}
    </span>
  );
}

// Net worth by month (netWorthLine in money.js), its first and last points labeled with short
// month names so a line that starts mid-year reads as tracking that began then. The labels sit
// inside the tile's fixed picture slot, so the tile keeps its height.
function Sparkline({ line }) {
  if (!line) return null;
  const { points, from, to } = line;
  const values = points.map((m) => m.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const x = (month) => ((month - 1) / 11) * 100;
  const d = points.map((m, i) => `${i ? "L" : "M"}${x(m.month).toFixed(2)},${(22 - ((m.value - min) / span) * 20).toFixed(2)}`).join(" ");
  const first = points[0].month;
  const last = points.at(-1).month;
  // Points under three months apart share one label, so the two never overlap.
  const close = last - first < 3;
  return (
    <span className="flex h-full w-full flex-col">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="min-h-0 w-full flex-1 overflow-visible">
        <path d={d} fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <span className="relative mt-1 block h-3 text-[10px] leading-3 text-text-muted">
        {!close && (
          <span data-label="from" className="absolute" style={{ left: `${x(first)}%` }}>
            {from}
          </span>
        )}
        <span data-label="to" className="absolute" style={{ right: `${100 - x(last)}%` }}>
          {close ? `${from} to ${to}` : to}
        </span>
      </span>
    </span>
  );
}

// Three tiles under the public bento: spend against plan (completed months only, as in the
// wrap), the savings rate, and net worth with its change since tracking started. The figures and
// the savings lines come from src/owner/money.js, shared with the wrap's At a glance finale.
export function MoneyTiles({ data, block }) {
  const glance = moneyGlance({ ...data, private: block });
  if (!glance) return null;
  const { plan, savings, netWorth, topFlexible } = glance;
  const final = data.is_partial === false;
  const span = netWorth?.since ? `since ${netWorth.since}` : final ? `in ${data.year}` : "this year";
  const moved = typeof netWorth?.change === "number" && Math.round(netWorth.change) !== 0;

  return (
    <>
      {plan && (
        <MoneyTile
          icon={Wallet}
          app="BatchFlow"
          value={pct(plan.pct)}
          text={`of plan spent: ${money(plan.spend)} of ${money(plan.planned)} over ${plan.months}${final ? "" : " full"} ${plural(plan.months, "month")}`}
          picture={<PlanBar plan={plan} />}
          caption={`${plan.monthsUnder} of ${plan.months} months under plan${topFlexible ? `. Outside fixed bills, ${topFlexible.category} led.` : "."}`}
        />
      )}
      {savings && (
        <MoneyTile
          icon={PiggyBank}
          app="BatchFlow"
          value={pct(savings.ratePct, 1)}
          text={
            <>
              of income saved{final ? "" : " so far"}
              {savings.amounts && (
                <>
                  <br />
                  <span className="font-semibold text-text-primary">{savings.amounts}</span>
                </>
              )}
            </>
          }
          picture={savings.monthly.length > 1 ? <SavingsBars months={savings.monthly} /> : null}
          caption={savings.bestLine}
        />
      )}
      {netWorth && (
        <MoneyTile
          icon={Landmark}
          app="BatchFolio"
          value={money(netWorth.latest)}
          text={
            <>
              net worth
              {moved && (
                <>
                  ,{" "}
                  <span className={netWorth.change > 0 ? "font-semibold text-accent" : "font-semibold text-text-primary"}>
                    {netWorth.change > 0 ? "up" : "down"} {money(Math.abs(netWorth.change))}
                  </span>{" "}
                  {span}
                </>
              )}
            </>
          }
          picture={<Sparkline line={netWorth.line} />}
          caption={
            typeof netWorth.start === "number"
              ? netWorth.since
                ? `Started at ${money(netWorth.start)} on ${netWorth.since}, when tracking began.`
                : `Started the year at ${money(netWorth.start)}.`
              : null
          }
        />
      )}
    </>
  );
}

// Replaces the section's "counts only" line while the private tiles show.
export function PrivateNote() {
  return <>Private view: the money tiles are shown to you only, on this device.</>;
}
