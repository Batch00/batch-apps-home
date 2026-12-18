import { apps } from "../data/apps";

// The apps a visitor can ask for: every Live app in src/data/apps.js, so never a Private one. The
// BatchBrain platform export is not an app.
export const requestAccessApps = apps.filter((app) => app.status === "Live").map((app) => app.name);
