/**
 * The course library at /courses: every card it shows, in order, and what
 * each card says beyond the catalog (src/data/catalog.ts).
 *
 * Featured, in this order: the Claude Challenge, Agentic AI Systems, the
 * 31 Days AI Cohort and System Design. The Claude Challenge and the AI Cohort
 * are free and not in the catalog yet, and Agentic AI Systems is a course app
 * of its own (/courses/agentic-ai), so all three are listed here; only this
 * page reads them.
 *
 * PLACEHOLDERS (decided 2026-11-14, to be replaced with real numbers): every
 * `rating`, `reviews` and `learners` value, and the `hours` of the Claude
 * Challenge and the AI Cohort, are invented so the cards are not empty.
 * Agentic AI Systems has none of them: its length is read off its modules,
 * and it shows no rating until there is a real one. There
 * is no instructor line: only real, consenting people may be named
 * (src/data/designers.ts). The featured cards' art is drawn in
 * src/components/catalog/CourseArt.tsx; `glyph` is the art for the rest.
 */
import { programs, type IndustrySlug, type Program, type RoleSlug } from "@/data/catalog";
import { MODULES } from "@/data/system-design/course-app";
import { getTrack, isFree } from "@/data/tracks";
import { ROADMAP_COURSES, type UpcomingCourse } from "@/data/upcoming-courses";

export type Level = "Beginner" | "Intermediate" | "Advanced";

/** The art ground and the colour of the big letters on it. */
export type Tint = "clay" | "violet" | "green" | "blue" | "amber" | "rose" | "slate" | "sky" | "teal" | "plum" | "olive";

export interface CardDetails {
  level: Level;
  hours: number;
  /** What `lessons` counts, when it is not lessons. */
  unit?: "lessons" | "modules" | "days";
  lessons: number;
  /** The three together: the rating row shows only when there is a real one. */
  rating?: number;
  reviews?: number;
  learners?: number;
}

export interface LibraryCourse {
  slug: string;
  name: string;
  /** Searched, not shown: "60-day challenge", "Short video course" and so on. */
  kind: string;
  summary: string;
  /** The pill on the art. */
  category: string;
  /** A second pill beside it, for a course that has just opened. */
  badge?: string;
  glyph: string;
  tint: Tint;
  roles: RoleSlug[];
  industries: IndustrySlug[];
  open: boolean;
  free: boolean;
  /** Where the card goes. Null when there is no page for the course yet. */
  href: string | null;
  /** Level, length and the rating row. Null for a program that is not available. */
  card: CardDetails | null;
  /** A course on the roadmap ("The climb"): its 10 days, for the card's badge and button. */
  run?: { start: string; end: string };
}

/** A course the signed-in learner already has, as its library card shows it: where it goes next, and how far they are. */
export interface MyCourse { title: string; href: string; label: string; progress: string }

const SD_LESSONS = MODULES.reduce((n, m) => n + m.lessons.length, 0);

/**
 * Not in the catalog yet. The Claude Challenge's page is /challenges/claude.
 * The AI Cohort's page is /courses/ai-cohort.
 */
const claude: LibraryCourse = {
  slug: "claude",
  name: "Claude AI Bootcamp for Engineers",
  kind: "30-day challenge",
  summary: "Master Claude AI in 30 days: one scoped task a day, shipped in public.",
  category: "AI",
  glyph: "C",
  tint: "clay",
  roles: [],
  industries: ["any-industry"],
  open: true,
  free: true,
  href: "/challenges/claude",
  card: { level: "Beginner", hours: 30, lessons: 30, rating: 4.8, reviews: 2140, learners: 12400 },
};

/**
 * Agentic AI Systems is read by its own app (src/data/courses/agentic-ai), whose
 * modules are far too large to ship in this page's bundle, so its shape is
 * written here: 8 modules of 22, 28, 30, 28, 30, 30, 32 and 35 minutes, 235
 * in all, which is about 4 hours. Change it when the modules change.
 */
const agenticAi: LibraryCourse = {
  slug: "agentic-ai",
  name: "Agentic AI Systems",
  kind: "Self-paced course",
  summary: "Design, build and ship AI agents that actually work: the agent loop, tools, workflows, memory and reliability.",
  category: "AI",
  badge: "New",
  glyph: "AG",
  tint: "blue",
  roles: ["software-engineering"],
  industries: ["any-industry"],
  open: true,
  free: false,
  href: "/courses/agentic-ai",
  card: { level: "Intermediate", hours: 4, unit: "modules", lessons: 8 },
};

const aiCohort: LibraryCourse = {
  slug: "ai-cohort",
  name: "31 Days AI Cohort",
  kind: "31-day cohort",
  summary: "Build and deploy a production-grade AI chatbot in 31 days: RAG, agents, MCP and deploy.",
  category: "AI",
  glyph: "AI",
  tint: "violet",
  roles: [],
  industries: ["any-industry"],
  open: true,
  free: true,
  href: "/courses/ai-cohort",
  card: { level: "Intermediate", hours: 40, lessons: 31, rating: 4.7, reviews: 1380, learners: 8900 },
};

/**
 * Data Analyst: Governance, Privacy and Security. A text course read by its own
 * app (src/data/courses/data-analyst), built from the three Assam CDM ToRs (data
 * steward, DPDP compliance, security readiness) and generalised for any
 * organisation. Live: it is in LIVE_COURSES. Reading it needs a signed-in account only.
 */
const dataAnalyst: LibraryCourse = {
  slug: "data-analyst",
  name: "Data Analyst: Governance, Privacy and Security",
  kind: "Self-paced course",
  summary: "Query and analyse data, and make it trustworthy, lawful and safe: governance, quality, India's DPDP Act and security.",
  category: "Data",
  badge: "New",
  glyph: "DA",
  tint: "green",
  roles: ["reporting-analytics"],
  industries: ["any-industry"],
  open: true,
  free: false,
  href: "/courses/data-analyst",
  card: { level: "Beginner", hours: 8, unit: "modules", lessons: 16 },
};

/**
 * AI for HR Practitioners: a free, day-by-day video course read by its own app
 * (src/data/courses/ai-for-hr). Days 1 to 3 are out; the other nine are coming soon.
 * Reading it needs a signed-in account only.
 */
const aiForHr: LibraryCourse = {
  slug: "ai-for-hr",
  name: "AI for HR Practitioners",
  kind: "Short video course",
  summary: "Use AI for the HR work it is good at (drafting, sorting, summarizing) and keep people on the decisions that need them.",
  category: "HR",
  badge: "New",
  glyph: "HR",
  tint: "teal",
  roles: [],
  industries: ["any-industry"],
  open: true,
  free: true,
  // The course app itself, as System Design's card opens its app: no summary page in between (user, 24 Dec).
  href: "/learn/ai-for-hr",
  card: { level: "Beginner", hours: 6, unit: "days", lessons: 12 },
};

/**
 * AI for Project Managers: a free, day-by-day video course in the same app as
 * AI for HR (src/data/courses/ai-for-project-managers). All 30 days are out.
 * Reading it needs a signed-in account only.
 */
const aiForProjectManagers: LibraryCourse = {
  slug: "ai-for-project-managers",
  name: "AI for Project Managers",
  kind: "Short video course",
  summary: "Find what AI guessed, missed or smoothed over in your plans, dates, budgets and reports, one short video a day.",
  category: "Management",
  badge: "New",
  glyph: "PM",
  tint: "rose",
  roles: [],
  industries: ["any-industry"],
  open: true,
  free: true,
  href: "/learn/ai-for-project-managers",
  card: { level: "Advanced", hours: 15, unit: "days", lessons: 30 },
};

/**
 * Vibe Code to Production: a paid (₹499), day-by-day video course in the same
 * app as AI for PM (src/data/courses/vibe-code-to-production). Day 0 to Day
 * 21, with an assessment after each module. Not in LIVE_COURSES yet, so the
 * live site doesn't list it until the owner says so.
 */
const vibeCode: LibraryCourse = {
  slug: "vibe-code-to-production",
  name: "Vibe Code to Production",
  kind: "Video course",
  summary: "Find it, fix it, prove it: make an AI-built shop ready for real users, one day at a time for 21 days.",
  category: "Development",
  badge: "New",
  glyph: "VC",
  tint: "teal",
  roles: ["software-engineering"],
  industries: ["any-industry"],
  open: true,
  free: false,
  href: "/learn/vibe-code-to-production",
  card: { level: "Beginner", hours: 25, unit: "days", lessons: 21 },
};

/**
 * The roadmap courses (data/upcoming-courses: the climb's nine, then MORE_COURSES), as cards that
 * look like every other live course. Each opens its own page at
 * /courses/<slug>, with the plan and "Remind me".
 *
 * PLACEHOLDERS (asked for 2026-12-12, like the ones above): every `rating`,
 * `reviews` and `learners` value here is invented. Replace them with real
 * numbers once each course has run.
 */
const ROADMAP: Record<string, { tint: Tint; category: string; roles: RoleSlug[]; rating: number; reviews: number; learners: number }> = {
  "applied-ml-deep-learning": { tint: "violet", category: "Machine learning", roles: ["software-engineering", "reporting-analytics"], rating: 4.7, reviews: 540, learners: 3600 },
  "rag-ai-search": { tint: "blue", category: "AI", roles: ["software-engineering"], rating: 4.8, reviews: 470, learners: 3100 },
  "data-engineering-for-ai": { tint: "amber", category: "Data", roles: ["software-engineering", "reporting-analytics"], rating: 4.7, reviews: 390, learners: 2700 },
  "cloud-devops-for-ai": { tint: "sky", category: "Cloud", roles: ["software-engineering", "support-operations"], rating: 4.6, reviews: 350, learners: 2400 },
  "agentic-ai-mcp": { tint: "teal", category: "AI", roles: ["software-engineering"], rating: 4.9, reviews: 420, learners: 2900 },
  "mlops-llmops": { tint: "green", category: "ML platform", roles: ["software-engineering"], rating: 4.7, reviews: 260, learners: 1800 },
  "ai-security": { tint: "rose", category: "Security", roles: ["security", "software-engineering"], rating: 4.8, reviews: 230, learners: 1600 },
  "forward-deployed-engineer": { tint: "plum", category: "Capstone", roles: ["software-engineering"], rating: 4.9, reviews: 180, learners: 1200 },
  "physical-ai-robotics": { tint: "olive", category: "Physical AI", roles: ["software-engineering"], rating: 4.8, reviews: 150, learners: 1000 },
};

const LEVELS: Record<string, Level> = {
  Entry: "Beginner",
  "Foundation–Intermediate": "Beginner",
  Intermediate: "Intermediate",
  "Intermediate–Advanced": "Advanced",
};

/** "60–75 min a day" over 10 days → 13 hours (the longer end, rounded). */
const hoursOf = (time: string) => Math.round((Math.max(...(time.match(/\d+/g) ?? ["60"]).map(Number)) * 10) / 60);

function fromRoadmap(u: UpcomingCourse): LibraryCourse {
  const x = ROADMAP[u.slug];
  return {
    slug: u.slug,
    name: u.name,
    kind: `10-day course · ${u.area}`,
    summary: u.capstone,
    category: x.category,
    glyph: u.short.slice(0, 2).toUpperCase(),
    tint: x.tint,
    roles: x.roles,
    industries: ["any-industry"],
    open: true,
    free: false,
    href: `/courses/${u.slug}`,
    card: { level: LEVELS[u.level] ?? "Intermediate", hours: hoursOf(u.time), unit: "days", lessons: 10, rating: x.rating, reviews: x.reviews, learners: x.learners },
    run: { start: u.start, end: u.end },
  };
}

/**
 * Roadmap courses that are the same as a course already in the library: no
 * second card, and their page forwards to that course's (user, 12 Dec: one
 * Claude card, not two).
 */
export const ROADMAP_SAME_AS: Record<string, string> = { "claude-ai-engineer-bootcamp": claude.href! };

/** Where a roadmap course's links go: its own page, or the library course it is the same as. */
export const roadmapHref = (slug: string) => ROADMAP_SAME_AS[slug] ?? `/courses/${slug}`;

const ownCard = (u: UpcomingCourse) => !(u.slug in ROADMAP_SAME_AS);

/** The course shown first in the library, in the opening view and under "All courses". */
export const TOP_COURSE = "forward-deployed-engineer";

export const roadmapCourses: LibraryCourse[] = ROADMAP_COURSES.filter(ownCard).map(fromRoadmap);

/** Featured, in the order shown: Forward Deployed Engineer first (user, 12 Dec), then Claude and the rest; AI for Project Managers follows System Design (user, 26 Dec), then the roadmap courses, in calendar order. */
export const FEATURED = [
  TOP_COURSE,
  ...["claude", "agentic-ai", "ai-cohort", "system-design", "ai-for-project-managers", ...ROADMAP_COURSES.filter(ownCard).map((u) => u.slug)].filter((slug) => slug !== TOP_COURSE),
];

/** Per catalog program: what the catalog does not say. */
const extra: Record<string, Pick<LibraryCourse, "category" | "glyph" | "tint"> & { card?: Omit<CardDetails, "hours" | "lessons"> & Partial<CardDetails> }> = {
  "system-design": { category: "Development", glyph: "SD", tint: "green", card: { level: "Intermediate", hours: 5, lessons: SD_LESSONS, rating: 4.9, reviews: 640, learners: 3200 } },
  "qa-engineer": { category: "Testing", glyph: "QA", tint: "blue", card: { level: "Intermediate", rating: 4.7, reviews: 410, learners: 2600 } },
  "l1-l2-support": { category: "Operations", glyph: "L1", tint: "amber", card: { level: "Beginner", rating: 4.6, reviews: 320, learners: 2100 } },
  "ai-product-manager": { category: "Product", glyph: "AP", tint: "violet", card: { level: "Advanced", rating: 4.7, reviews: 190, learners: 1200 } },
  "project-manager": { category: "Management", glyph: "PM", tint: "rose", card: { level: "Intermediate", rating: 4.7, reviews: 280, learners: 1800 } },
  "junior-developer": { category: "Development", glyph: "JD", tint: "blue", card: { level: "Beginner", rating: 4.8, reviews: 530, learners: 3400 } },
  "reporting-analyst": { category: "Analytics", glyph: "RA", tint: "green", card: { level: "Beginner", rating: 4.6, reviews: 240, learners: 1500 } },
  "ai-in-healthcare": { category: "Healthcare", glyph: "AH", tint: "slate" },
  "ai-in-insurance": { category: "Insurance", glyph: "AI", tint: "slate" },
  "ai-in-banking": { category: "Banking", glyph: "AB", tint: "slate" },
  cybersecurity: { category: "Security", glyph: "CS", tint: "slate" },
  "red-teaming": { category: "Security", glyph: "RT", tint: "slate" },
};

/** A 30-day career track: 30 lessons at 1–2 hours a day. */
const TRACK_SHAPE = { hours: 45, lessons: 30 };

function fromProgram(p: Program): LibraryCourse {
  const open = p.status === "available";
  const x = extra[p.slug] ?? { category: p.kind, glyph: p.name.slice(0, 2), tint: "slate" as const };
  const track = p.track ? getTrack(p.track) : undefined;
  return {
    slug: p.slug,
    name: p.name,
    kind: p.kind,
    summary: p.summary,
    category: x.category,
    glyph: x.glyph,
    tint: x.tint,
    roles: p.roles,
    industries: p.industries,
    open,
    free: !!track && isFree(track),
    // System Design is the course app itself: no summary page in between.
    href: p.slug === "system-design" ? "/learn/system-design" : `/courses/${p.slug}`,
    card: open && x.card ? { ...TRACK_SHAPE, ...x.card } : null,
  };
}

/** Every card the library can show: the featured ones first, then the rest in catalog order. */
export const libraryCourses: LibraryCourse[] = [claude, agenticAi, aiCohort, dataAnalyst, aiForHr, aiForProjectManagers, vibeCode, ...roadmapCourses, ...programs.map(fromProgram)]
  .sort((a, b) => Number(b.slug === TOP_COURSE) - Number(a.slug === TOP_COURSE));

/**
 * The courses the live site lists, by library slug. The others are still being
 * written: `next dev` lists every course so they can be built and checked
 * locally, while a production build (the live site, and Vercel previews) lists
 * only these. Add a course's slug here once its content is final.
 *
 * It also opens the course: on the live site a course not listed here has its
 * own page and its sign-up (/register?track=…) send people to /courses.
 *
 * ai-product-manager: the first 30-day career track on the live site (user,
 * 24 Dec). Its own page, sign-up, library card, footer link and sitemap entry
 * open; the career-tracks area stays off (see careerAreaListed).
 */
export const LIVE_COURSES: readonly string[] = ["claude", "system-design", "data-analyst", "ai-for-hr", "ai-for-project-managers", "ai-product-manager", ...ROADMAP_COURSES.filter(ownCard).map((u) => u.slug)];

/** Whether the library lists a course: all of them in development, only the live ones in a production build. */
export const isListed = (slug: string) => process.env.NODE_ENV === "development" || LIVE_COURSES.includes(slug);

/** The library's cards, as this build lists them. */
export const listedCourses = libraryCourses.filter((c) => isListed(c.slug));

/** Any list of courses or tracks (each with a slug), kept to the ones this build lists, in their order. */
export const listed = <T extends { slug: string }>(items: readonly T[]): T[] => items.filter((i) => isListed(i.slug));

/**
 * Whether the career-tracks area shows: /tracks, /program, the home page's
 * tracks section and film, and About's tracks card. It is written for the five
 * original tracks (all of them side by side, "Five roles"), so it opens only
 * once one of those is listed, not for AI Product Manager alone (user, 24 Dec).
 * Always on in development, like the rest.
 */
export const careerAreaListed = ["qa-engineer", "l1-l2-support", "project-manager", "junior-developer", "reporting-analyst"].some(isListed);
