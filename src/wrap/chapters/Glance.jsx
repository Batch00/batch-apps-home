import { Lock } from "lucide-react";
import { Chapter, Frame } from "../components/Chapter";
import { Reveal } from "../components/motion";
import { Poster } from "../components/Poster";
import { PrivateTag } from "../components/PrivateTag";
import { Eyebrow } from "../components/type";
import { glance } from "../insights";

// The finale, just before Closing: every app's headline numbers on one screen, as a bento.
// Public view: BatchBurn, BatchFlix, BatchPort and BatchBrain. The owner's private view adds
// BatchFlow (spend vs plan, then savings) and BatchFolio, the same three tiles as the home page. Tiles and captions come from glance() in insights.js; this file only
// lays them out. One beat: the tiles arrive in turn and stay. Numbers are set, not counted up
// (the one big count-up is the opening's).

// A small version of the fitness chapter's week strip: one bar per calendar week.
function MiniWeeks({ weekly }) {
  const byWeek = new Map(weekly.map((w) => [w.week, w.workouts ?? 0]));
  const last = Math.max(0, ...byWeek.keys());
  const max = Math.max(1, ...byWeek.values());
  return (
    <div className="mt-2 flex h-8 items-end gap-px sm:mt-3 sm:h-14 sm:gap-[2px]" aria-hidden="true">
      {Array.from({ length: 52 }, (_, i) => i + 1).map((week) => {
        const value = byWeek.get(week);
        if (week > last || value == null) return <span key={week} className="h-px flex-1 bg-faint" />;
        return (
          <span
            key={week}
            className={`flex-1 rounded-t-[1px] ${value > 0 ? "bg-accent/75" : "bg-[#2a2a2a]"}`}
            style={{ height: `${value > 0 ? Math.max(8, (value / max) * 100) : 4}%` }}
          />
        );
      })}
    </div>
  );
}

// Spend against plan as one bar: full width is the plan, blue past it.
function PlanBar({ plan }) {
  const over = plan.spend > plan.planned;
  const width = Math.min(100, (plan.spend / plan.planned) * 100);
  return (
    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-faint sm:mt-3" aria-hidden="true">
      <span className={`block h-full rounded-full ${over ? "bg-accent" : "bg-[#5a5a5a]"}`} style={{ width: `${Math.max(2, width)}%` }} />
    </span>
  );
}

function Sparkline({ monthly }) {
  if (monthly.length < 2) return null;
  const values = monthly.map((m) => m.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const x = (month) => ((month - 1) / 11) * 100;
  const y = (value) => 22 - ((value - min) / span) * 20;
  const path = monthly.map((m, i) => `${i ? "L" : "M"}${x(m.month).toFixed(2)},${y(m.value).toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-2 h-6 w-full overflow-visible sm:mt-3 sm:h-10" aria-hidden="true">
      <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

// Monthly savings rate as small bars, the month in progress dimmer (as in the Money chapter).
// Months below zero show as a stub on the baseline.
function SavingsBars({ months }) {
  if (months.length < 2) return null;
  const byMonth = new Map(months.map((m) => [m.month, m]));
  const max = Math.max(1, ...months.map((m) => m.ratePct));
  return (
    <div className="mt-2 flex h-6 items-end gap-[2px] sm:mt-3 sm:h-10 sm:gap-1" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
        const m = byMonth.get(month);
        if (!m) return <span key={month} className="h-px flex-1 bg-faint" />;
        return (
          <span
            key={month}
            className={`flex-1 rounded-t-[1px] ${m.ratePct > 0 ? "bg-accent/75" : "bg-[#2a2a2a]"} ${m.partial ? "opacity-45" : ""}`}
            style={{ height: `${m.ratePct > 0 ? Math.max(8, (m.ratePct / max) * 100) : 4}%` }}
          />
        );
      })}
    </div>
  );
}

// Phones: two columns, the week strip across both (and data points too in the public view).
// Wide screens: two by two in the public view; with the private tiles, the four public tiles on
// one row and the three money tiles (as on the home page) on the next.
function spanFor(id, withPrivate) {
  if (id === "workouts") return withPrivate ? "col-span-2 lg:col-span-3" : "col-span-2 lg:col-span-1";
  if (id === "data-points") return withPrivate ? "lg:col-span-3" : "col-span-2 lg:col-span-1";
  if (!withPrivate) return "";
  return ["flow", "savings", "folio"].includes(id) ? "lg:col-span-4" : "lg:col-span-3";
}

function Chips({ names, className }) {
  return (
    <ul className={`mt-2 flex-wrap gap-1 ${className}`} aria-label="New this year">
      {names.map((name) => (
        <li
          key={name}
          className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[0.6875rem] font-medium text-text-primary"
        >
          {name}
        </li>
      ))}
    </ul>
  );
}

// Phones fit all seven tiles on one screen: tighter padding, smaller type, a lock in place of the
// Private tag, and the short chip list (also on wide screens once the public tiles share a row).
function Tile({ tile, compact }) {
  const small = "text-[0.75rem] leading-snug sm:text-caption";
  return (
    <div className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-surface p-3 sm:p-5">
      <p className="flex items-center gap-2 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-text-muted sm:text-[0.6875rem] sm:tracking-[0.18em]">
        <span className="truncate">{tile.app}</span>
        {tile.private && (
          <>
            <Lock size={11} className="shrink-0 text-accent sm:hidden" aria-label="Private" />
            <span className="hidden sm:inline-flex">
              <PrivateTag />
            </span>
          </>
        )}
      </p>
      <div className="mt-1.5 flex min-w-0 flex-1 gap-3 sm:mt-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[clamp(1.5rem,4.2vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-text-primary">
            {tile.value}
          </p>
          <p className={`mt-1 text-secondary ${small}`}>{tile.label}</p>
          {tile.detail && <p className={`mt-0.5 text-text-muted sm:mt-1 ${small}`}>{tile.detail}</p>}
          {tile.chips?.length > 0 &&
            (compact ? (
              <Chips names={tile.chipsShort ?? tile.chips} className="flex" />
            ) : (
              <>
                <Chips names={tile.chipsShort ?? tile.chips} className="flex sm:hidden" />
                <Chips names={tile.chips} className="hidden sm:flex" />
              </>
            ))}
          {tile.plan && <PlanBar plan={tile.plan} />}
          {tile.monthly && <Sparkline monthly={tile.monthly} />}
          {tile.savingsMonths && <SavingsBars months={tile.savingsMonths} />}
          {tile.extra && <p className={`mt-1 text-text-muted sm:mt-2 ${small}`}>{tile.extra}</p>}
        </div>
        {tile.poster && (
          <Poster
            title={tile.poster.title}
            path={tile.poster.poster_path}
            year={tile.poster.release_year}
            className="w-10 shrink-0 self-start sm:w-20"
          />
        )}
      </div>
      {tile.weekly && <MiniWeeks weekly={tile.weekly} />}
    </div>
  );
}

export default function Glance({ data, meta }) {
  const tiles = glance(data);
  const withPrivate = tiles.some((tile) => tile.private);

  return (
    <Chapter {...meta}>
      <Frame>
        <Reveal on="enter" at={0.5}>
          <Eyebrow number={meta.number} className="mb-4 sm:mb-8">
            {meta.label}
          </Eyebrow>
        </Reveal>
        <ul className={`grid max-w-[60rem] grid-cols-2 gap-2 sm:gap-3 lg:gap-4 ${withPrivate ? "lg:grid-cols-12" : "lg:grid-cols-2"}`}>
          {tiles.map((tile, i) => (
            <Reveal as="li" key={tile.id} on="enter" at={0.5} delay={150 + i * 90} y={18} className={`min-w-0 ${spanFor(tile.id, withPrivate)}`}>
              <Tile tile={tile} compact={withPrivate} />
            </Reveal>
          ))}
        </ul>
      </Frame>
    </Chapter>
  );
}
