import { describe, expect, it } from "vitest";
import fixture from "../wrap/fixtures/2026.json";
import fixture2025 from "../wrap/fixtures/2025.json";
import sample from "../wrap/fixtures/private/sample.json";
import { moneyGlance, netWorthLine, planBar, savingsDetail } from "./money.js";

const withPrivate = (base, block = sample.private) => ({ ...structuredClone(base), private: structuredClone(block) });

describe("savingsDetail", () => {
  it("saves income minus budget spend, the same definition as the rate", () => {
    const s = savingsDetail(withPrivate(fixture));
    expect(s.saved).toBe(9500);
    expect(s.income).toBe(33000);
    expect(Math.round((s.saved / s.income) * 1000) / 10).toBe(s.ratePct);
    expect(s.amounts).toBe("$9,500 saved of $33,000 income");
  });

  it("names the best completed month, never the month in progress", () => {
    expect(savingsDetail(withPrivate(fixture)).best).toEqual({ month: 3, ratePct: 36.7 });
    expect(savingsDetail(withPrivate(fixture2025)).best).toEqual({ month: 11, ratePct: 40 });
  });

  it("picks the earliest month on a tie", () => {
    const block = structuredClone(sample.private);
    for (const m of block.money.monthly) m.savings_rate_pct = 20;
    expect(savingsDetail(withPrivate(fixture, block)).bestLine).toBe("Best month: January, 20%");
  });

  it("drops the amounts line when income is not sent, and is null without a rate", () => {
    const block = structuredClone(sample.private);
    delete block.money.totals.income;
    const s = savingsDetail(withPrivate(fixture, block));
    expect(s.amounts).toBeNull();
    expect(s.ratePct).toBe(28.8);

    delete block.money.totals.savings_rate_pct;
    expect(savingsDetail(withPrivate(fixture, block))).toBeNull();
    expect(savingsDetail(fixture)).toBeNull();
  });

  it("is what moneyGlance hands the home page and the finale", () => {
    const d = withPrivate(fixture);
    expect(moneyGlance(d).savings).toEqual(savingsDetail(d));
  });
});

describe("planBar", () => {
  it("fills the share spent under plan, with no marker", () => {
    expect(planBar({ spend: 21700, planned: 22000 })).toEqual({ over: false, fillPct: (21700 / 22000) * 100, markerPct: null, overflowPct: 0 });
    expect(planBar({ spend: 22000, planned: 22000 }).over).toBe(false);
  });

  it("over plan, puts the marker at 100% of plan and the overflow past it", () => {
    const bar = planBar({ spend: 25000, planned: 20000 });
    expect(bar.over).toBe(true);
    expect(bar.markerPct).toBe(80);
    expect(bar.fillPct).toBe(80);
    expect(bar.overflowPct).toBe(20);
  });

  it("is null without a plan", () => {
    expect(planBar(null)).toBeNull();
    expect(planBar({ spend: 10, planned: 0 })).toBeNull();
  });
});

describe("netWorthLine", () => {
  it("labels the first and last points with short month names", () => {
    const line = netWorthLine(withPrivate(fixture));
    expect(line.from).toBe("Jan");
    expect(line.to).toBe("Nov");
    expect(line.points).toHaveLength(11);
  });

  it("starts where tracking started", () => {
    const block = structuredClone(sample.private);
    block.money.net_worth.monthly = block.money.net_worth.monthly.filter((m) => m.month >= 4);
    const line = netWorthLine(withPrivate(fixture, block));
    expect([line.from, line.to]).toEqual(["Apr", "Nov"]);
    expect(moneyGlance(withPrivate(fixture, block)).netWorth.line).toEqual(line);
  });

  it("needs two points", () => {
    const block = structuredClone(sample.private);
    block.money.net_worth.monthly = [{ month: 11, value: 48000 }];
    expect(netWorthLine(withPrivate(fixture, block))).toBeNull();
    expect(netWorthLine(fixture)).toBeNull();
  });
});
