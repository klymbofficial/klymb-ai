#!/usr/bin/env node
/**
 * Fails when a course page would show the site's "Job-Ready in 30 Days" card
 * when its link is shared, instead of the course's own.
 *
 * Next.js gives a page with no share tags the root layout's, without a word,
 * so each new course page brought the wrong card back. Runs before every
 * build, beside check-banned-names. To fix a page it names, spread
 * shareTags("<slug>", { title, description }) from src/lib/share-card.ts into
 * its metadata.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Every folder that holds course pages. */
const ROOTS = ["(site)/courses", "(site)/tracks", "(site)/challenges", "(course)", "(learn)/learn/tracks", "(learn)/learn/courses"];
/** Pages that only forward or list, and never open on the live site by themselves. */
const EXEMPT = new Set(["(site)/tracks/page.tsx", "(site)/courses/ai-for-hr/page.tsx"]);

const app = path.join(process.argv[2] ?? process.cwd(), "src/app");
const read = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");

function* pages(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) yield* pages(path.join(dir, e.name));
    else if (e.name === "page.tsx") yield path.join(dir, e.name);
  }
}

/** The page's own tags or picture count, and so do a parent folder's, unless the page sets openGraph itself and so drops them. */
function covered(page) {
  const source = read(page);
  if (/\.\.\.shareTags\(/.test(source)) return true;
  if (existsSync(path.join(path.dirname(page), "opengraph-image.tsx"))) return true;
  if (/\bopenGraph\b/.test(source)) return false;
  for (let dir = path.dirname(page); dir !== app; dir = path.dirname(dir)) {
    if (/\bshareTags\(/.test(read(path.join(dir, "layout.tsx")))) return true;
  }
  return false;
}

const missing = [];
for (const root of ROOTS) {
  for (const page of pages(path.join(app, root))) {
    const name = path.relative(app, page).split(path.sep).join("/");
    if (!EXEMPT.has(name) && !covered(page)) missing.push(name);
  }
}

if (missing.length) {
  console.error(`These course pages have no share card of their own, so a shared link would show the site's "Job-Ready in 30 Days" card:\n${missing.map((m) => `  src/app/${m}`).join("\n")}\nAdd ...shareTags("<slug>", { title, description }) from src/lib/share-card.ts to each page's metadata.`);
  process.exit(1);
}
console.log("Every course page has its own share card.");
