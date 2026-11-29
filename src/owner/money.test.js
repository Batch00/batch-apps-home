import { describe, expect, it } from "vitest";
import fixture from "../wrap/fixtures/2026.json";
import fixture2025 from "../wrap/fixtures/2025.json";
import sample from "../wrap/fixtures/private/sample.json";
import { moneyGlance, savingsDetail } from "./money.js";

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
