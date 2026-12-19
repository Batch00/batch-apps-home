// The month axis in the About section. When a new build ships, add it here as well as in apps.js.
// Months are first commits, as YYYY-MM. Two builds in one month would overlap on the axis.

export const buildsLabel = "Built after hours";

// {count} and {month} are filled in from the list below.
export const buildsIntro = "{count} builds since {month}, each one something I wanted to exist.";

export const builds = [
  { name: "BatchFlow", month: "2026-02", blurb: "Budgeting" },
  { name: "BatchFolio", month: "2026-03", blurb: "Investments and net worth" },
  { name: "BatchBurn", month: "2026-04", blurb: "Workouts and races" },
  { name: "BatchFlix", month: "2026-05", blurb: "Film and TV" },
  { name: "BatchPort", month: "2026-06", until: "2026-10", blurb: "Travel on a 3D globe", note: "Built Jun to Oct, the biggest one" },
  { name: "BatchBrain", month: "2026-10", blurb: "AI layer across the apps", highlight: true },
  { name: "BatchWrap", month: "2026-11", blurb: "Year in review, on this site" },
  { name: "BatchQuest", month: "2026-12", blurb: "Real life as a card game" },
];
