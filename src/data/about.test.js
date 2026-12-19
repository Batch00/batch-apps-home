import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { apps, platform } from "./apps.js";
import { builds } from "./builds.js";
import { builderStack, hook, pattern, roles, toolsAtWork } from "./career.js";

const filled = (value) => typeof value === "string" && value.trim().length > 0;

describe("career data", () => {
  it("has one current role, listed first", () => {
    expect(roles.map((role) => Boolean(role.current))).toEqual([true, false]);
  });

  it("gives every role and work card what its component draws", () => {
    for (const role of roles) {
      expect([role.title, role.chip, role.meta, role.summary].every(filled)).toBe(true);
      for (const card of role.cards) {
        expect([card.badge, card.title, card.text].every(filled), card.title).toBe(true);
        expect(card.icon, card.title).toBeTruthy();
        expect(card.tags.length, card.title).toBeGreaterThan(0);
      }
    }
  });

  it("features only the AI data platform", () => {
    const featured = roles.flatMap((role) => role.cards).filter((card) => card.featured);
    expect(featured.map((card) => card.title)).toEqual(["AI data platform"]);
  });

  it("gives every tool group a name, an icon and items", () => {
    for (const group of [...toolsAtWork, ...builderStack]) {
      expect(filled(group.name) && Boolean(group.icon) && group.items.length > 0, group.name).toBe(true);
    }
  });

  it("has three steps in the arc and highlights the Model row", () => {
    expect(hook.arc).toHaveLength(3);
    expect(pattern.rows.filter((row) => row.highlight).map((row) => row.label)).toEqual(["Model"]);
  });
});

describe("builds data", () => {
  it("uses YYYY-MM months in order", () => {
    const months = builds.map((build) => build.month);
    for (const build of builds) {
      expect(build.month, build.name).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      if (build.until) expect(build.until > build.month, build.name).toBe(true);
    }
    expect(months).toEqual([...months].sort());
  });

  it("has no two builds in one month, which would overlap on the axis", () => {
    expect(new Set(builds.map((build) => build.month)).size).toBe(builds.length);
  });

  it("lists every shipped app and the platform", () => {
    const names = builds.map((build) => build.name);
    const shipped = apps.filter((app) => app.status === "Live" || app.status === "Private");
    for (const { name } of [...shipped, platform]) expect(names).toContain(name);
  });
});

describe("public copy", () => {
  it.each(["career.js", "builds.js"])("%s has no em or en dashes", (file) => {
    expect(readFileSync(join(import.meta.dirname, file), "utf8")).not.toMatch(/[\u2013\u2014]/);
  });
});
