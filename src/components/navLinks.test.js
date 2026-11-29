import { afterEach, describe, expect, it, vi } from "vitest";
import { navLinks } from "./navLinks.js";

afterEach(() => vi.useRealTimers());

describe("home nav", () => {
  it("puts the current year between Apps and About, linking to #ytd", () => {
    expect(navLinks(true, 2026).map((l) => [l.label, l.href])).toEqual([
      ["Apps", "#apps"],
      ["2026", "#ytd"],
      ["About", "#about"],
      ["Contact", "#contact"],
    ]);
  });

  it("leaves the year out while the YTD section is missing", () => {
    expect(navLinks(false, 2026).map((l) => l.id)).toEqual(["apps", "about", "contact"]);
  });

  it("rolls over on January 1 in Chicago time, not UTC", () => {
    vi.useFakeTimers();
    // 23:30 on December 31 in Chicago, already January 1 in UTC.
    vi.setSystemTime(new Date("2027-01-01T05:30:00Z"));
    expect(navLinks(true)[1].label).toBe("2026");
    // 00:30 on January 1 in Chicago.
    vi.setSystemTime(new Date("2027-01-01T06:30:00Z"));
    expect(navLinks(true)[1].label).toBe("2027");
  });
});
