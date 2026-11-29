// Money figures from the private block, shared by the wrap (the Money chapter, its lines in
// insights.js and the At a glance finale) and the home page's owner tiles, so every place that
// shows "spend vs plan" or "net worth" computes it the same way.
//
// Every function takes the page's data: the public payload with the private block added as
// data.private (only in the signed-in owner's private view). Without it they return null or [].
// Spending is budget_spend (BatchFlow, Savings excluded); it is never added to trip spend.

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

export function priv(d) {
  return d?.private && typeof d.private === "object" ? d.private : null;
}

function sum(list, key) {
  return list.reduce((total, item) => total + num(item[key]), 0);
}

// Months that are over: every month of a final year, else the months before the refresh month,
// whose figures can still change.
export function fullMonths(d, list) {
  if (d.is_partial === false) return list;
  const asOfMonth = Number(/^\d{4}-(\d{2})/.exec(d.as_of ?? "")?.[1]) || 13;
  return list.filter((m) => m.month < asOfMonth);
}

export function spendMonths(d) {
  return (priv(d)?.money?.monthly ?? []).filter((m) => m && Number.isInteger(m.month) && isNum(m.spend));
}

export function plannedMonths(d) {
  return spendMonths(d).filter((m) => num(m.planned) > 0);
}

// Bills paid in one go reach 100% of plan early in the month, so they never lead the "where it
// went" line. BatchBrain sends its list as money.fixed_bill_categories (migration 0019, from
// brain.config); a per-category is_fixed_bill flag wins over it, and this default only applies
// when neither is sent. Student Loans is not fixed: its amount varies by month.
export const DEFAULT_FIXED_BILLS = ["Insurance", "Taxes"];

export function isFixedBill(d, category) {
  if (typeof category?.is_fixed_bill === "boolean") return category.is_fixed_bill;
  const list = priv(d)?.money?.fixed_bill_categories;
  const names = Array.isArray(list) ? list : DEFAULT_FIXED_BILLS;
  const name = String(category?.category ?? "").toLowerCase();
  return names.some((n) => String(n).toLowerCase() === name);
}

// The biggest category that is not a fixed bill.
export function topFlexibleCategory(d) {
  return (priv(d)?.money?.top_categories ?? []).find((c) => num(c.spend) > 0 && !isFixedBill(d, c)) ?? null;
}

// Whole dollars, "-$1,234" below zero (the wrap's formatMoney, kept here so home and wrap agree).
export function formatDollars(value) {
  if (!isNum(value)) return "";
  const rounded = Math.round(Math.abs(value));
  return `${value < 0 && rounded > 0 ? "-" : ""}$${rounded.toLocaleString("en-US")}`;
}

function formatRate(value) {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
}

// The savings rate and what is behind it, for the BatchFlow savings tiles on the home page and
// in At a glance. saved is income minus budget_spend, the same definition as the rate itself.
//   ratePct         the year's savings_rate_pct
//   saved, income   year-to-date dollars, or null when income is not sent
//   amounts         "$9,500 saved of $33,000 income", or null
//   monthly         [{ month, ratePct, partial }]: partial is the month in progress (open year only)
//   best            the best completed month { month, ratePct }, or null
//   bestLine        "Best month: March, 36.7%", or null
export function savingsDetail(d) {
  const money = priv(d)?.money;
  const rate = money?.totals?.savings_rate_pct;
  if (!isNum(rate)) return null;

  const income = money.totals.income;
  const spend = money.totals.spend;
  const saved = isNum(income) && isNum(spend) ? income - spend : null;

  const asOfMonth = d.is_partial === false ? null : Number(/^\d{4}-(\d{2})/.exec(d.as_of ?? "")?.[1]) || null;
  const rated = (money.monthly ?? []).filter((m) => m && Number.isInteger(m.month) && isNum(m.savings_rate_pct));
  const monthly = rated.map((m) => ({ month: m.month, ratePct: m.savings_rate_pct, partial: m.month === asOfMonth }));

  // Completed months only; the earliest month wins a tie.
  let best = null;
  for (const m of fullMonths(d, rated)) {
    if (!best || m.savings_rate_pct > best.ratePct) best = { month: m.month, ratePct: m.savings_rate_pct };
  }

  return {
    ratePct: rate,
    saved,
    income: isNum(income) ? income : null,
    amounts: saved !== null ? `${formatDollars(saved)} saved of ${formatDollars(income)} income` : null,
    monthly,
    best,
    bestLine: best ? `Best month: ${MONTHS[best.month - 1]}, ${formatRate(best.ratePct)}` : null,
  };
}

// When the year's first net worth snapshot came after January 1 (BatchFolio began mid-year),
// BatchBrain's net_worth.start is that snapshot. Returns "April 9" from net_worth.start_date when
// it is sent, else "April" from the first month with a value, or null when tracking covers the
// whole year.
export function netWorthSince(d) {
  const nw = priv(d)?.money?.net_worth ?? {};
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nw.start_date ?? "");
  if (date) {
    const [year, month, day] = [Number(date[1]), Number(date[2]), Number(date[3])];
    if (year !== d.year || (month === 1 && day === 1)) return null;
    return `${MONTHS[month - 1]} ${day}`;
  }
  const first = (nw.monthly ?? []).find((m) => m && Number.isInteger(m.month) && isNum(m.value));
  return first && first.month > 1 ? MONTHS[first.month - 1] : null;
}

// Spend against plan as one bar, in percent of the bar's width.
//   Under plan: the full width is the plan and the fill is the share spent; no marker.
//   Over plan: the full width is the spend. The fill runs to the plan, a marker sits there (100%
//   of plan), and the overflow fills the rest.
export function planBar(plan) {
  if (!plan || !(num(plan.planned) > 0)) return null;
  if (num(plan.spend) <= plan.planned) {
    return { over: false, fillPct: Math.max(2, (num(plan.spend) / plan.planned) * 100), markerPct: null, overflowPct: 0 };
  }
  const markerPct = (plan.planned / plan.spend) * 100;
  return { over: true, fillPct: markerPct, markerPct, overflowPct: 100 - markerPct };
}

// Net worth month by month for the sparklines, with short names for its first and last points
// ("Apr", "Nov") so a line that starts mid-year reads as tracking that began then. Null with
// fewer than two points.
export function netWorthLine(d) {
  const points = (priv(d)?.money?.net_worth?.monthly ?? [])
    .filter((m) => m && Number.isInteger(m.month) && m.month >= 1 && m.month <= 12 && isNum(m.value))
    .map((m) => ({ month: m.month, value: m.value }))
    .sort((a, b) => a.month - b.month);
  if (points.length < 2) return null;
  const short = (month) => MONTHS[month - 1].slice(0, 3);
  return { points, from: short(points[0].month), to: short(points.at(-1).month) };
}

// The headline money numbers, for the At a glance finale and the home page's owner tiles.
//   plan       spend against plan over completed months only (the month in progress has its
//              full plan but only part of its spend, so counting it would flatter the year):
//              { spend, planned, pct, months, monthsUnder }, or null
//   savings    savingsDetail(d), or null
//   netWorth   { latest, start, change, since, line } (line is netWorthLine) where change runs from net_worth.start (since is
//              "April 9" when tracking began after January 1, else null), or null
//   topFlexible  the biggest category outside fixed bills, or null
export function moneyGlance(d) {
  const money = priv(d)?.money;
  if (!money) return null;

  const done = fullMonths(d, plannedMonths(d));
  const planned = sum(done, "planned");
  const spend = sum(done, "spend");
  const plan =
    done.length > 0 && planned > 0
      ? {
          spend,
          planned,
          pct: Math.round((spend / planned) * 100),
          months: done.length,
          monthsUnder: done.filter((m) => m.spend <= m.planned).length,
        }
      : null;

  const savings = savingsDetail(d);

  const nw = money.net_worth ?? {};
  const change = isNum(nw.latest) && isNum(nw.start) ? nw.latest - nw.start : isNum(nw.change) ? nw.change : null;
  const start = isNum(nw.start) ? nw.start : isNum(nw.latest) && isNum(change) ? nw.latest - change : null;
  const netWorth = isNum(nw.latest) ? { latest: nw.latest, start, change, since: netWorthSince(d), line: netWorthLine(d) } : null;

  if (!plan && !savings && !netWorth) return null;
  return { plan, savings, netWorth, topFlexible: topFlexibleCategory(d) };
}
