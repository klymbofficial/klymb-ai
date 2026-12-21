import { AGENTIC, AGENTIC_TITLE, GENAI, GENAI_TITLE } from "@/data/genai-rag/catalog";
import { BUILT_LESSONS, MODULES } from "@/data/system-design/course-app";
import { FINAL_MARK, FINAL_TRIES } from "@/lib/sd-pace";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * The courses Upskill tracks (user, 26 Nov: tracked courses only). Today
 * that is System Design Essentials, the one course whose progress Klymb
 * records per person. Lesson ids are "module-lesson", zero-based.
 */

export interface TrackedLesson { id: string; no: number; title: string; minutes: number; module: number }
export interface TrackedCourse {
  slug: string;
  title: string;
  summary: string;
  modules: { title: string; lessons: TrackedLesson[] }[];
  lessons: TrackedLesson[];
  videoMinutes: number;
  finalMark: number;
  finalTries: number;
}

const minutes = (d: string) => { const [m, s] = d.split(":").map(Number); return m + (s || 0) / 60; };
const moduleName = (title: string) => title.replace(/^Days?\s+[\d–-]+\s*·\s*/, "");

const built = new Set(BUILT_LESSONS);
let n = 0;
const modules = MODULES.map((m, mi) => ({
  title: moduleName(m.title),
  lessons: m.lessons
    .map(([title, d], li) => ({ id: `${mi}-${li}`, title, minutes: minutes(d), module: mi }))
    .filter((l) => built.has(l.id))
    .map((l) => ({ ...l, no: ++n })),
}));
const lessons = modules.flatMap((m) => m.lessons);

export const SYSTEM_DESIGN: TrackedCourse = {
  slug: SD_COURSE,
  title: "System Design Essentials",
  summary: "Short video lessons with a quick check after each, then a final assessment.",
  modules,
  lessons,
  videoMinutes: Math.round(lessons.reduce((s, l) => s + l.minutes, 0)),
  finalMark: FINAL_MARK,
  finalTries: FINAL_TRIES,
};

export const TRACKED_COURSES: readonly TrackedCourse[] = [SYSTEM_DESIGN];
export const trackedCourse = (slug: string) => TRACKED_COURSES.find((c) => c.slug === slug) ?? null;

/** The first lesson this person hasn't passed, for "pick up where you left off". */
export function nextLesson(course: TrackedCourse, passed: ReadonlySet<string>): TrackedLesson | null {
  return course.lessons.find((l) => !passed.has(l.id)) ?? null;
}

/**
 * The courses a company can assign (user, 12 Dec: AI Engineering for
 * Beginners joins System Design, checked from GitHub rather than lesson
 * quizzes). Left out means System Design, as before; anything else unknown
 * is refused. The database check (0124) allows the same two.
 */
export const AI_ENGINEERING_COURSE = "ai-engineering-beginners";
/** The Claude AI Bootcamp: learned on the learner app, progress read from its day submissions (user, 21 Dec; 0138 allows it). */
export const CLAUDE_COURSE = "claude";
const ASSIGNABLE = [
  { slug: SD_COURSE, title: SYSTEM_DESIGN.title, short: "System Design" },
  { slug: AI_ENGINEERING_COURSE, title: "AI Engineering for Beginners", short: "AI Engineering for Beginners" },
  // Eight modules, labs, a final and a certificate (user, 15 + 17 Dec; 0131 allows it).
  { slug: "content-integrity", title: "AI Content Integrity & Trust Operations", short: "AI Content Integrity & Trust Operations" },
  { slug: GENAI, title: GENAI_TITLE, short: "Gen AI and RAG" },
  { slug: AGENTIC, title: AGENTIC_TITLE, short: "Agentic AI" },
  { slug: CLAUDE_COURSE, title: "Claude AI Bootcamp for Engineers", short: "Claude AI Bootcamp" },
] as const;
export type AssignableCourse = (typeof ASSIGNABLE)[number];
export function assignableCourse(slug?: string | null): AssignableCourse | null {
  if (slug === undefined || slug === null || slug === "") return ASSIGNABLE[0];
  return ASSIGNABLE.find((c) => c.slug === slug) ?? null;
}
