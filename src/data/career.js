import {
  Activity,
  AppWindow,
  Bot,
  ChartColumn,
  Cloud,
  CodeXml,
  Database,
  GitBranch,
  Layers,
  Map,
  Presentation,
  Rocket,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";

// Every word of the About section lives here and in builds.js, never in a component. The repo is
// public: see the copy rule under "About section" in CLAUDE.md before adding to it.

export const section = { eyebrow: "About", title: "The person behind it" };

export const labels = { career: "Career", toolsAtWork: "Tools at work", builderStack: "Builder stack" };

// The number on this card is counted from apps.js (shippedCount in src/lib/builds.js).
export const appsShipped = { label: "Apps shipped", caption: "+ BatchBrain, the AI layer across them" };

export const hook = {
  name: "Carson Batchelor",
  title: "Analytics Engineer at Continental Properties",
  lines: ["Turning data into insights.", "Turning problems into apps."],
  body: "I build the governed data foundation that lets a whole company ask its data questions in plain English and get the same answer every time. After hours, I build the apps above.",
  arcLabel: "How the work changed",
  arcRange: "Oct 2025 to now",
  arc: ["Building reports", "Engineering the BI practice", "Owning the AI data platform"], // the last step is current
};

export const roles = [
  {
    title: "Analytics Engineer",
    chip: "Now",
    current: true,
    meta: "Continental Properties · Dec 2026 to now",
    summary: "Own the company's AI data platform: the Claude MCP server people use to ask governed Snowflake data questions in plain English, and the gold layer underneath it.",
    cards: [
      {
        icon: Bot, featured: true, badge: "Company-wide", title: "AI data platform",
        text: "Scaling a custom Claude MCP server from one team to the whole company, with SQL guardrails on every query, single sign-on, and a reviewed dev, test and prod release path.",
        tags: ["Python", "MCP", "Snowflake", "Azure", "CI/CD"],
      },
      {
        icon: Layers, badge: "One source of truth", title: "Gold layer and certified metrics",
        text: "Domain-based dbt models in Snowflake that Claude and Power BI both read. Each metric is defined once, as code, and tested against questions with known answers.",
        tags: ["dbt", "Snowflake", "Semantic views", "DataHub"],
      },
    ],
  },
  {
    title: "Business Intelligence Analyst",
    chip: "First full-time role",
    meta: "Continental Properties · Oct 2025 to Dec 2026",
    summary: "Turned broad stakeholder ideas into production Power BI used across the company, then made the BI practice itself run more like engineering.",
    extra: {
      icon: Users,
      lead: "Data Ambassador Lead",
      text: "for Acquisitions, Development and Tax: the data team's point person for each department's ambassador.",
    },
    cards: [
      {
        icon: GitBranch, badge: "First on the team", title: "Version control and CI/CD",
        text: "Adopted PBIP early and proved out Git and Azure DevOps CI/CD in a local test lab, using real reports and stakeholder reviews. Presented it to the team, betting that reports as code would one day let AI agents build them.",
        tags: ["PBIP", "Git", "Azure DevOps"],
      },
      {
        icon: Sparkles, badge: "First on the team", title: "Claude, from model to report",
        text: "First on semantic models through the Power BI Modeling MCP. Months later, a Claude Code and skills workflow that builds whole report pages from my ideas, saving countless hours.",
        tags: ["Modeling MCP", "Claude Code", "Skills"],
      },
      {
        icon: Activity, badge: "Self-initiated", title: "Monitoring and lineage app",
        text: "Refreshes, failure alerts, usage and lineage back through Snowflake in one view, so a failed table shows exactly which reports break. Began as my local tool, now runs in Azure.",
        tags: ["Python", "Streamlit", "Postgres", "Azure"],
      },
      {
        icon: Presentation, badge: "Company first", title: "Marketing insights web app",
        text: "The company's first web app pilot: every community's leasing, marketing and financial data in one place, plus AI insights each morning. It replaced dozens of reports in weekly prep.",
        tags: ["Claude Code", "React", "Snowflake", "Azure"],
      },
    ],
    plus: "Plus a cleaner Azure DevOps sprint review behind the biweekly stakeholder deck, a trial audit agent that checks reports against team best practices, Logic Apps automation and row-level security.",
  },
];

export const pattern = {
  label: "Same pattern, two scales",
  columns: ["At work", "At home"],
  rows: [
    { label: "Ask", work: "Claude", home: "Claude" },
    { label: "Serve", work: "MCP server", home: "BatchBrain MCP" },
    { label: "Model", work: "Gold layer, dbt", home: "Semantic layer", highlight: true },
    { label: "Store", work: "Snowflake", home: "Postgres" },
  ],
  caption: "One governed model and one definition per metric, so the answer matches every time.",
  linkLabel: "How BatchBrain works", // href is platform.url from apps.js
};

export const toolsAtWork = [
  { name: "AI and MCP", icon: Sparkles, items: ["Claude", "Claude Code", "MCP", "FastMCP", "Plugins and skills"] },
  { name: "Warehouse", icon: Database, items: ["Snowflake", "dbt", "SQL", "Semantic views", "Dimensional modeling"] },
  { name: "BI", icon: ChartColumn, items: ["Power BI", "DAX", "Power Query", "PBIP", "TMDL", "Row-level security"] },
  { name: "Code", icon: CodeXml, items: ["Python", "PowerShell", "Streamlit", "REST APIs"] },
  { name: "Platform", icon: Cloud, items: ["Azure", "Azure DevOps", "Git", "OpenTofu", "Docker", "Entra ID"] },
  { name: "Data ops", icon: Workflow, items: ["DataHub", "Matillion", "Logic Apps"] },
];

export const builderStack = [
  { name: "Frontend", icon: AppWindow, items: ["React", "Next.js", "TypeScript", "Tailwind", "shadcn/ui"] },
  { name: "Data", icon: Database, items: ["Supabase", "Postgres", "PostGIS", "pg_cron"] },
  { name: "AI", icon: Sparkles, items: ["Claude Code", "MCP", "OAuth"] },
  { name: "Maps, charts", icon: Map, items: ["MapLibre", "d3-geo", "Recharts"] },
  { name: "Ship", icon: Rocket, items: ["Vercel", "Resend", "GitHub"] },
];
