export const apps = [
  {
    name: "BatchFlow",
    description: "A smart budgeting tool to track income, expenses, and financial goals.",
    icon: "💸",
    status: "Live",
    url: "https://batchflow.batch-apps.com",
    tags: ["React", "Supabase", "Tailwind"],
  },
  {
    name: "BatchFolio",
    description: "Track your investment portfolio across accounts, monitor stock performance, and get a full picture of your net worth.",
    icon: "📈",
    status: "Live",
    url: "https://batchfolio.batch-apps.com",
    tags: ["Next.js", "Supabase", "Recharts"],
  },
  {
    name: "BatchBurn",
    description: "A full-stack workout tracking app supporting manual activity logging, Strava OAuth sync, shoe tracking, race logging, and analytics dashboards.",
    icon: "🔥",
    status: "Live",
    url: "https://batchburn.batch-apps.com",
    tags: ["Next.js 15", "Supabase", "Tailwind CSS"],
  },
  {
    name: "BatchFlix",
    description: "Track every movie and TV show you watch. Rate, organize into lists, and explore your viewing stats.",
    icon: "🎬",
    status: "Live",
    url: "https://batchflix.batch-apps.com",
    tags: ["Next.js", "Supabase", "TMDB API"],
  },
  {
    name: "BatchPort",
    description: "Travel tracker built on an interactive 3D globe. Log trips, destinations, and experiences, and explore your journeys through stats and maps.",
    icon: "🌍",
    status: "Live",
    url: "https://batchport.batch-apps.com",
    tags: ["Next.js", "Supabase", "MapLibre", "PostGIS"],
  },
  {
    name: "BatchQuest",
    description: "A private card game where real life deals the hand. Workouts, films, staying on budget and travel from the other apps become cards, played each Sunday against a weekly Trial.",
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
