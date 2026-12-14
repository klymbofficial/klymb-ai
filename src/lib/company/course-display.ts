/**
 * Which courses a company's Upskill page shows (user, 14 Dec), and how.
 *
 * A Klymb admin sets each course, per company, to Show, Coming soon or Hide
 * at /admin/companies. Only Coming soon and Hide are stored
 * (course.companies.course_display, 0127); a course not stored shows as it
 * always has, so existing companies and courses added later keep showing.
 *
 * Pure, so it can be tested; the Upskill page and the admin action read it.
 */
import { COMPANY_COURSES } from "@/data/company-courses";
import { LIVE_COURSES, TOP_COURSE, libraryCourses, type LibraryCourse } from "@/data/course-cards";
import { AI_ENGINEERING_COURSE, trackedCourse } from "@/lib/company/upskill-course";

import { DISPLAYS, type CourseDisplay } from "@/lib/company/course-display-labels";

export { DISPLAYS, DISPLAY_LABEL, type CourseDisplay } from "@/lib/company/course-display-labels";

/** What is stored: only the courses that don't simply show. */
export type DisplayMap = Readonly<Record<string, Exclude<CourseDisplay, "show">>>;

// ── The Upskill page's courses, in the order it shows them ───────────────

/** The live library's courses: the ones with lesson progress first (AI Engineering, which isn't in the library, follows them on the page). */
const LIVE = libraryCourses.filter((c) => LIVE_COURSES.includes(c.slug));
export const TRACKED: readonly LibraryCourse[] = LIVE.filter((c) => trackedCourse(c.slug));
/** Then the rest, shown but not assigned, with the company-only ones straight after Forward Deployed Engineer (user, 14 Dec). */
const REST = LIVE.filter((c) => !trackedCourse(c.slug));
const AFTER_TOP = REST.findIndex((c) => c.slug === TOP_COURSE) + 1;
export const UNTRACKED: readonly LibraryCourse[] = [...REST.slice(0, AFTER_TOP), ...COMPANY_COURSES, ...REST.slice(AFTER_TOP)];

/** Every course a company's Upskill page can show, as the admin lists them. */
export const UPSKILL_COURSES: readonly { slug: string; name: string }[] = [
  ...TRACKED.map((c) => ({ slug: c.slug, name: c.name })),
  { slug: AI_ENGINEERING_COURSE, name: "AI Engineering for Beginners" },
  ...UNTRACKED.map((c) => ({ slug: c.slug, name: c.name })),
];
const KNOWN = new Set(UPSKILL_COURSES.map((c) => c.slug));

/**
 * The courses that exist today (user, 14 Dec): the admin's "Unbuilt as
 * coming soon" shortcut leaves these showing. Nothing else uses this list.
 */
export const BUILT_COURSES: readonly string[] = [...TRACKED.map((c) => c.slug), AI_ENGINEERING_COURSE, "claude", "data-analyst"];

// ── Reading and saving ──────────────────────────────────────────────────

/** The stored setting as read: anything unknown or malformed is dropped, so it shows. */
export function readDisplay(raw: unknown): DisplayMap {
  const out: Record<string, "soon" | "hide"> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [slug, v] of Object.entries(raw)) if (KNOWN.has(slug) && (v === "soon" || v === "hide")) out[slug] = v;
  return out;
}

export const displayOf = (map: DisplayMap, slug: string): CourseDisplay => map[slug] ?? "show";

/**
 * What an admin sent, ready to store: every value must be one of the three,
 * every course one the page knows. "show" is left out of what is stored.
 */
export function parseDisplay(raw: unknown): { ok: true; value: DisplayMap } | { ok: false; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, message: "Choose how each course shows." };
  const out: Record<string, "soon" | "hide"> = {};
  for (const [slug, v] of Object.entries(raw)) {
    if (!KNOWN.has(slug)) return { ok: false, message: "That course is no longer on the list. Reload and try again." };
    if (!DISPLAYS.includes(v as CourseDisplay)) return { ok: false, message: "Choose Show, Coming soon or Hide for each course." };
    if (v !== "show") out[slug] = v as "soon" | "hide";
  }
  return { ok: true, value: out };
}

/** The admin's shortcut: every course shows (today's behaviour). */
export const allShown = (): Record<string, CourseDisplay> => Object.fromEntries(UPSKILL_COURSES.map((c) => [c.slug, "show"]));

/** The admin's shortcut: built courses show, the rest are coming soon. */
export const unbuiltSoon = (): Record<string, CourseDisplay> =>
  Object.fromEntries(UPSKILL_COURSES.map((c) => [c.slug, BUILT_COURSES.includes(c.slug) ? "show" : "soon"]));
