import type { Block, Course, CourseModule } from "@/data/courses/types";
import { dayState, passingQuiz, type DayState } from "@/lib/course-pace";
import { dayIn } from "@/lib/timezone";

/**
 * What the AI for HR app draws from: the course, the learner's progress and
 * their time zone. Pure, so the screens stay simple and the rules can be tested.
 */

export type Screen = "home" | "progress" | "player" | "quiz" | "results";
export type Tab = "home" | "progress";
export type PlayerTab = "lessons" | "notes";

export interface Progress { done: string[]; quiz: Record<string, { score: number; total: number }> }

/** Set by "Enroll free" (the course's actions.ts). */
export const HR_ENROLLED_COOKIE = "hr_enrolled";

/**
 * Whether to open the course itself. Until then every link shows the overview,
 * signed in or not. A learner with any saved progress is enrolled on every
 * device, whether or not this browser has the cookie.
 */
export const isEnrolled = (cookie: string | undefined, progress: Progress) => cookie === "1" || progress.done.length > 0 || Object.keys(progress.quiz).length > 0;

/** The promises come once, when the first day is started: never before, and never after a day is done. */
export const needsPromises = (signed: boolean, progress: Progress) => !signed && progress.done.length === 0;

/** One row of the day list: a day that is out (with its module), or one coming soon. */
export interface DayRow {
  n: number;
  title: string;
  mod: CourseModule | null;
  state: DayState | { state: "soon" };
  done: boolean;
  score?: { score: number; total: number };
}

export function dayRows(course: Course, progress: Progress, doneAt: Record<string, string>, timeZone: string, now = new Date()): DayRow[] {
  const out: DayRow[] = course.modules.map((m, i) => ({
    n: i + 1,
    title: m.title,
    mod: m,
    state: dayState(course, i, doneAt, now, timeZone),
    done: progress.done.includes(m.slug),
    score: progress.quiz[m.slug],
  }));
  (course.upcoming ?? []).forEach((title, i) => out.push({ n: course.modules.length + i + 1, title, mod: null, state: { state: "soon" }, done: false }));
  return out;
}

/** The day to do now: the first open day not yet done, else the last one done. */
export function heroDay(rows: DayRow[]): DayRow {
  return rows.find((r) => r.mod && r.state.state === "open" && !r.done) ?? [...rows].reverse().find((r) => r.mod && r.done) ?? rows[0];
}

export const videoOf = (mod: CourseModule) => mod.blocks.find((b): b is Extract<Block, { type: "video" }> => b.type === "video") ?? null;
export const quizOf = passingQuiz;

/** The day's notes: everything but its video and its quiz (with the quiz's own heading and lead-in). */
export function notesOf(mod: CourseModule): Block[] {
  const qi = mod.blocks.findIndex((b) => b.type === "quiz");
  let from = qi;
  if (qi >= 0) for (let i = qi - 1; i >= 0; i--) if (mod.blocks[i].type === "h2") { from = i; break; }
  return mod.blocks.filter((b, i) => b.type !== "video" && (qi < 0 || i < from || i > qi));
}

function prevDay(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * The streak: days in a row, in the learner's time zone, on which they
 * completed a day, counted back from today (or from yesterday, while today's
 * day can still keep it going).
 */
export function streak(doneAt: Record<string, string>, timeZone: string, now = new Date()) {
  const days = new Set(Object.values(doneAt).map((at) => dayIn(at, timeZone)));
  const today = dayIn(now, timeZone);
  let d = days.has(today) ? today : prevDay(today);
  let n = 0;
  while (days.has(d)) { n++; d = prevDay(d); }
  return { current: n, today: days.has(today) };
}

/** "Friday 25 December". */
export const longDate = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** Where the learner stands today, in one line, as System Design's pace card says it. */
export function paceLine(rows: DayRow[], unit: string): { title: string; body: string } {
  const next = rows.find((r) => !r.done);
  if (!next) return { title: "Course complete.", body: "Every day is done. Revisit any of them whenever you like." };
  if (next.state.state === "open") {
    return next.n === 1 && !rows.some((r) => r.done)
      ? { title: `${unit} 1 is ready when you are.`, body: `Watch the video, then pass the quiz. The next ${unit.toLowerCase()} opens the day after.` }
      : { title: `${unit} ${next.n} is open today.`, body: "Watch the video, then pass the quiz to keep your streak going." };
  }
  if (next.state.state === "tomorrow") return { title: `${unit} ${next.n} opens ${longDate(next.state.on)}.`, body: `You've done today's ${unit.toLowerCase()}. Come back then for the next one.` };
  return { title: `${unit} ${next.n} is coming soon.`, body: `You're up to date. We'll open "${next.title}" here as soon as it's ready.` };
}
