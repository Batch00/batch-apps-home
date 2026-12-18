import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { apps } from "../data/apps.js";
import { requestAccessApps } from "./requestAccessApps.js";

// Visitors can ask for Live apps only. A Private app is in the grid but never an option.
describe("the Request Access options", () => {
  it("are exactly the Live apps, without BatchQuest", () => {
    expect(requestAccessApps).toEqual(["BatchFlow", "BatchFolio", "BatchBurn", "BatchFlix", "BatchPort"]);
    expect(apps.map((app) => app.name)).toContain("BatchQuest");
    expect(requestAccessApps).not.toContain("BatchQuest");
  });

  it("are what the form lists", () => {
    const code = readFileSync(join(import.meta.dirname, "RequestAccess.jsx"), "utf8");
    expect(code).toContain("{requestAccessApps.map((app) =>");
    expect(code).not.toContain("data/apps");
  });
});
