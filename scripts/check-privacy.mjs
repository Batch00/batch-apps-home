// Checks the built site (dist/) for private data. Run after a build: npm run check:privacy.
//
//   1. No built file carries the synthetic private sample (its marker text or names), so the
//      development-only fallback and its fixture never ship.
//   2. The home page bundle (what index.html loads up front, followed through static imports)
//      carries no wrap code and no private key names.
//   3. The share pages (index.html, wrap.html) and the /owner shell carry no private words.
//   4. Supabase is never in what a visitor downloads: not in the home bundle, the /owner page's
//      bundle, the wrap chunk, the home page's owner chunks or the installed app's footer sign-in (each followed through its static
//      imports). It is only ever reached through import(), on sign-in or a stored session.
//
// The lazy wrap chunk does name the private keys (it reads data.private for the signed-in owner);
// it never carries private values, which only arrive from /api/wrap-private at runtime.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import process from "node:process";

const ROOT = join(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const sample = JSON.parse(readFileSync(join(ROOT, "src/wrap/fixtures/private/sample.json"), "utf8"));

const failures = [];
const fail = (message) => failures.push(message);

function filesUnder(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...filesUnder(path));
    else out.push(path);
  }
  return out;
}

try {
  statSync(DIST);
} catch {
  console.error("dist/ is missing: run npm run build first.");
  process.exit(1);
}

const files = filesUnder(DIST);
const textFiles = files.filter((f) => /\.(html|js|css|json|txt|map)$/.test(f));

// 1. The sample's marker and its made-up names, which appear nowhere else.
const SAMPLE_MARKERS = [
  sample._comment.slice(0, 40),
  ...sample.private.travel_private.trips.map((t) => t.name),
  ...sample.private.travel_private.trips.flatMap((t) => t.stops.map((s) => s.city)),
  "fixtures/private",
];
for (const file of textFiles) {
  const text = readFileSync(file, "utf8");
  for (const marker of SAMPLE_MARKERS) {
    if (text.includes(marker)) fail(`${relative(ROOT, file)} contains the private sample (${marker})`);
  }
}

// Every file a page or chunk pulls in through static imports (import "x", import {..} from "x").
// Dynamic import() chunks are lazy and left out.
function staticClosure(start) {
  const queue = [...start];
  const seen = new Set();
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const code = readFileSync(file, "utf8");
    for (const m of code.matchAll(/(?:^|[;\s}])import\s*(?:[^"'()]*?\sfrom\s*)?["'](\.{1,2}\/[^"']+\.js)["']/g)) {
      queue.push(join(dirname(file), m[1]));
    }
  }
  return seen;
}

function pageScripts(page) {
  const html = readFileSync(join(DIST, page), "utf8");
  return [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((m) => join(DIST, m[1]));
}

// 2. The home page bundle: scripts and modulepreloads in index.html, plus their static imports.
const PRIVATE_NAMES = ["travel_private", "fitness_private", "trip_spend_share", "savings_rate_pct", "wrap-private", "Private view"];
const seen = staticClosure(pageScripts("index.html"));
for (const file of seen) {
  const code = readFileSync(file, "utf8");
  for (const name of PRIVATE_NAMES) {
    if (code.includes(name)) fail(`home bundle ${relative(ROOT, file)} contains "${name}"`);
  }
  // Wrap-only class names and engine code (the lazy chunk's file name may appear, its code may not).
  if (/wrap-chapter|wrap-reveal|beatStops/.test(code)) fail(`home bundle ${relative(ROOT, file)} contains wrap code`);
}
if (!seen.size) fail("index.html loads no script: the home bundle check did not run");

// 3. Share pages and the /owner shell.
for (const page of ["index.html", "wrap.html", "owner.html"]) {
  const html = readFileSync(join(DIST, page), "utf8");
  if (/private|savings|net worth|spend/i.test(html)) fail(`${page} mentions private data`);
}

// 4. Supabase (supabase-js bundles its auth client as GoTrueClient) stays lazy for visitors.
const SUPABASE = /GoTrueClient/;
const LAZY_OWNER_CHUNKS = /^(WrapApp|OwnerPage|OwnerSignInHost|HomeOwner|homeOwnerStore)-.+\.js$/;
const assets = files.filter((f) => f.startsWith(join(DIST, "assets")) && f.endsWith(".js"));
if (!assets.some((f) => SUPABASE.test(readFileSync(f, "utf8")))) fail("no built chunk contains Supabase: the check below did not run");
const roots = [
  ...["index.html", "wrap.html", "owner.html"].map((page) => ({ name: page, files: pageScripts(page) })),
  ...assets.filter((f) => LAZY_OWNER_CHUNKS.test(basename(f))).map((f) => ({ name: relative(ROOT, f), files: [f] })),
];
if (roots.length < 8) fail(`expected 3 pages and 5 owner chunks, found ${roots.length}: the Supabase check did not cover them`);
for (const root of roots) {
  for (const file of staticClosure(root.files)) {
    if (SUPABASE.test(readFileSync(file, "utf8"))) fail(`${root.name} statically loads Supabase (${relative(ROOT, file)})`);
  }
}

if (failures.length) {
  console.error(`Privacy check failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(`Privacy check passed: ${textFiles.length} built files, ${seen.size} in the home bundle, Supabase lazy in ${roots.length} pages and chunks.`);
