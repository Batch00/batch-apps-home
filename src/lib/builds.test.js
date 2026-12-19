import { describe, expect, it } from "vitest";
import { apps } from "../data/apps.js";
import { buildAxis, fillIntro, longMonth, monthsBetween, numberWord, shippedCount, shortMonth } from "./builds.js";

describe("month helpers", () => {
  it("counts months across a year end", () => {
    expect(monthsBetween("2026-02", "2026-02")).toBe(0);
    expect(monthsBetween("2026-02", "2026-12")).toBe(10);
    expect(monthsBetween("2026-11", "2027-02")).toBe(3);
  });

  it("formats months without a time zone shift", () => {
    expect(shortMonth("2026-01")).toBe("Jan 2026");
    expect(longMonth("2026-12")).toBe("December 2026");
  });
});

describe("numberWord", () => {
  it("spells out up to twenty, then uses digits", () => {
    expect([1, 8, 20, 21].map(numberWord)).toEqual(["One", "Eight", "Twenty", "21"]);
  });
});

describe("buildAxis", () => {
  it("puts the first month at 0, the last at 1 and the rest in proportion", () => {
    const axis = buildAxis([
      { name: "A", month: "2026-02" },
      { name: "B", month: "2026-07", until: "2026-12" },
      { name: "C", month: "2026-12" },
    ]);
    expect(axis.first).toBe("2026-02");
    expect(axis.spanMonths).toBe(10);
    expect(axis.rows.map((row) => row.position)).toEqual([0, 0.5, 1]);
    expect(axis.rows.map((row) => row.untilPosition)).toEqual([null, 1, null]);
  });

  it("handles a single build", () => {
    expect(buildAxis([{ name: "A", month: "2026-02" }]).rows[0].position).toBe(0);
  });
});

describe("fillIntro", () => {
  it("writes the count in words and the first month in full", () => {
    const builds = [{ month: "2026-03" }, { month: "2026-02" }];
    expect(fillIntro("{count} builds since {month}.", builds)).toBe("Two builds since February 2026.");
  });
});

describe("shippedCount", () => {
  it("counts Live and Private, nothing else", () => {
    const list = ["Live", "Private", "Beta", "Coming Soon"].map((status) => ({ status }));
    expect(shippedCount(list)).toBe(2);
  });

  it("is 6 for today's apps", () => {
    expect(shippedCount(apps)).toBe(6);
  });
});
