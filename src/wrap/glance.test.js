import { describe, expect, it } from "vitest";
import fixture from "./fixtures/2026.json";
import fixture2025 from "./fixtures/2025.json";
import sample from "./fixtures/private/sample.json";
import { glance, insight, isChapterEligible } from "./insights.js";

// The At a glance finale, pinned on the real public fixtures and on the synthetic private sample.
const withPrivate = (base, block = sample.private) => ({ ...structuredClone(base), private: structuredClone(block) });
const brief = (tiles) => tiles.map(({ id, value, label, detail, extra, chips }) => ({ id, value, label, detail, extra, chips }));

describe("public tiles", () => {
  it("shows every app's headline on the open year", () => {
    expect(brief(glance(fixture))).toEqual([
      { id: "workouts", value: "131", label: "workouts", detail: "134.4 active hours", extra: undefined, chips: undefined },
      { id: "titles", value: "116", label: "titles", detail: "Top rated: Chernobyl", extra: undefined, chips: undefined },
      {
        id: "countries",
        value: "4",
        label: "countries",
        detail: "New this year",
        extra: undefined,
        chips: ["Greece", "Hungary", "Czechia", "Arizona", "Montana"],
      },
      { id: "data-points", value: "1,116", label: "data points", detail: "About 3.4 a day", extra: undefined, chips: undefined },
    ]);
  });

  it("works for a frozen year, with the chip row capped", () => {
    const tiles = glance(fixture2025);
    expect(tiles.map((t) => t.id)).toEqual(["workouts", "titles", "countries", "data-points"]);
    expect(tiles.find((t) => t.id === "countries").chips).toEqual([
      "United Kingdom",
      "France",
      "Netherlands",
      "Germany",
      "Switzerland",
      "Italy",
      "+7 more",
    ]);
    // A final year divides by every day of the year.
    expect(tiles.find((t) => t.id === "data-points").detail).toBe("About 0.6 a day");
    expect(isChapterEligible("glance", fixture2025)).toBe(true);
  });

  it("carries the week strip and the top-rated poster", () => {
    const tiles = glance(fixture);
    expect(tiles.find((t) => t.id === "workouts").weekly.length).toBe(fixture.weekly.length);
    expect(tiles.find((t) => t.id === "titles").poster.title).toBe("Chernobyl");
  });

  it("never carries money or a private tile without the private block", () => {
    for (const payload of [fixture, fixture2025]) {
      const tiles = glance(payload);
      expect(tiles.some((t) => t.private)).toBe(false);
      expect(JSON.stringify(brief(tiles))).not.toContain("$");
    }
  });

  it("stays out when the year is too thin", () => {
    const thin = { ...structuredClone(fixture), totals: { workouts: 3 } };
    expect(isChapterEligible("glance", thin)).toBe(false);
  });
});

describe("private tiles", () => {
  it("adds BatchFlow and BatchFolio on the sample, completed months only", () => {
    const tiles = glance(withPrivate(fixture));
    expect(tiles.map((t) => t.id)).toEqual(["workouts", "titles", "countries", "data-points", "flow", "savings", "folio"]);
    expect(brief(tiles.filter((t) => t.private))).toEqual([
      {
        id: "flow",
        value: "99%",
        label: "of plan spent",
        detail: "$21,700 of $22,000 over ten full months",
        extra: undefined,
        chips: undefined,
      },
      {
        id: "savings",
        value: "28.8%",
        label: "of income saved so far",
        detail: "$9,500 saved of $33,000 income",
        extra: "Best month: March, 36.7%",
        chips: undefined,
      },
      { id: "folio", value: "$48,000", label: "net worth", detail: "Up $9,000 this year", extra: undefined, chips: undefined },
    ]);
  });

  it("charts every month's savings rate, the month in progress marked partial", () => {
    const { savingsMonths } = glance(withPrivate(fixture)).find((t) => t.id === "savings");
    expect(savingsMonths.map((m) => m.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    // as_of is in November: November is partial, so its 40% never counts as the best month.
    expect(savingsMonths.filter((m) => m.partial)).toEqual([{ month: 11, ratePct: 40, partial: true }]);
  });

  it("matches the Money chapter's plan figure", () => {
    const d = withPrivate(fixture);
    expect(insight(d, "spend-vs-plan")).toContain(`${glance(d).find((t) => t.id === "flow").value} of the`);
  });

  it("speaks for a frozen year, with no partial month", () => {
    const tiles = glance(withPrivate(fixture2025)).filter((t) => t.private);
    expect(tiles.map((t) => t.detail)).toEqual(["$23,500 of $24,200 over eleven months", "$9,500 saved of $33,000 income", "Up $9,000 in 2025"]);
    const savings = tiles.find((t) => t.id === "savings");
    expect(savings.label).toBe("of income saved");
    // A final year has no month in progress, so November's 40% is the best month.
    expect(savings.extra).toBe("Best month: November, 40%");
    expect(savings.savingsMonths.some((m) => m.partial)).toBe(false);
  });

  it("hands the finale the same plan bar and net worth line as the home tiles", () => {
    const tiles = glance(withPrivate(fixture));
    const folio = tiles.find((t) => t.id === "folio");
    expect([folio.line.from, folio.line.to]).toEqual(["Jan", "Nov"]);
    expect(tiles.find((t) => t.id === "flow").plan).toMatchObject({ spend: 21700, planned: 22000 });
  });

  it("runs net worth from its start date when tracking began mid-year", () => {
    const block = structuredClone(sample.private);
    block.money.net_worth.start_date = "2026-04-09";
    const folio = glance(withPrivate(fixture, block)).find((t) => t.id === "folio");
    expect(folio.detail).toBe("Up $9,000 since April 9");
  });
});
