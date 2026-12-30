export const apps = [
  {
    name: "BatchFlow",
    description: "Zero-based budgeting for every dollar. Plan by category, split and schedule transactions, and see cash flow, savings rate and spending trends.",
    icon: "💸",
    status: "Live",
    url: "https://batchflow.batch-apps.com",
    tags: ["React", "Supabase", "Tailwind"],
  },
  {
    name: "BatchFolio",
    description: "Investments and net worth in one place. Accounts sync nightly from the bank, with holdings, allocation, a watchlist and research on any stock.",
    icon: "📈",
    status: "Live",
    url: "https://batchfolio.batch-apps.com",
    tags: ["Next.js", "Supabase", "Recharts"],
  },
  {
    name: "BatchBurn",
    description: "Workout tracking for runs, lifting and races. Garmin import, a weekly strength plan, mileage goals, shoe tracking, automatic PRs and analytics.",
    icon: "🔥",
    status: "Live",
    url: "https://batchburn.batch-apps.com",
    tags: ["Next.js", "Supabase", "Tailwind CSS"],
  },
  {
    name: "BatchFlix",
    description: "A personal film and TV tracker. Rate what you watch, build lists, discover what to watch next, and see your taste in stats and a year in review.",
    icon: "🎬",
    status: "Live",
    url: "https://batchflix.batch-apps.com",
    tags: ["Next.js", "Supabase", "TMDB API"],
  },
  {
    name: "BatchPort",
    description: "A travel tracker on an interactive 3D globe. Log trips, places, photos and journals, replay your routes, and keep a bucket list and travel stats.",
    icon: "🌍",
    status: "Live",
    url: "https://batchport.batch-apps.com",
    tags: ["Next.js", "Supabase", "MapLibre", "PostGIS"],
  },
  {
    name: "BatchQuest",
    description: "A card game dealt by real life. Workouts, films, travel and staying on budget become cards, played each Sunday against a weekly Trial.",
    icon: "🃏",
    status: "Private",
    url: "https://batchquest.batch-apps.com",
    tags: ["Next.js", "Supabase", "BatchBrain"],
  },
];

// Platform layer that sits across the apps above. Rendered by PlatformCard, not AppCard.
export const platform = {
  name: "BatchBrain",
  tagline: "Ask Claude anything across all my apps",
  description: "An AI layer over BatchFlow, BatchBurn, BatchFlix, BatchFolio and BatchPort: a semantic layer in Postgres plus an MCP server, so Claude can answer plain-English questions from web, desktop or phone. BatchQuest and BatchWrap are built on it too.",
  status: "Private",
  url: "https://brain.batch-apps.com",
  tags: ["MCP", "Postgres", "OAuth"],
  connects: ["BatchFlow", "BatchBurn", "BatchFlix", "BatchFolio", "BatchPort"],
};
