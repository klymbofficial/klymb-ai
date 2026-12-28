import type { Block, Course, CourseModule, ModuleAssessment } from "@/data/courses/types";
import { dayState, passingQuiz, type DayState } from "@/lib/course-pace";
import type { MedalFamily, MedalIcon } from "@/lib/achievements";
import { dayIn } from "@/lib/timezone";

/**
 * What a daily course's app draws from: the course, the learner's progress and
 * their time zone. Pure, so the screens stay simple and the rules can be tested.
 */

export type Screen = "home" | "progress" | "player" | "exam" | "quiz" | "results";
export type Tab = "home" | "progress";
export type PlayerTab = "lessons" | "notes";

export interface Progress { done: string[]; quiz: Record<string, { score: number; total: number }> }

/** Set by "Enroll free" (each course's actions.ts). */
export const HR_ENROLLED_COOKIE = "hr_enrolled";
export const PM_ENROLLED_COOKIE = "pm_enrolled";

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
  /** Its place in the course, the first day being 1. */
  n: number;
  /** The number it is shown with: n, or n - 1 in a course that starts at Day 0. */
  day: number;
  title: string;
  mod: CourseModule | null;
  state: DayState | { state: "soon" };
  done: boolean;
  score?: { score: number; total: number };
}

export function dayRows(course: Course, progress: Progress, doneAt: Record<string, string>, timeZone: string, now = new Date()): DayRow[] {
  const shift = (course.countFrom ?? 1) - 1;
  const out: DayRow[] = course.modules.map((m, i) => ({
    n: i + 1,
    day: i + 1 + shift,
    title: m.title,
    mod: m,
    state: dayState(course, i, doneAt, now, timeZone),
    done: progress.done.includes(m.slug),
    score: progress.quiz[m.slug],
  }));
  (course.upcoming ?? []).forEach((title, i) => out.push({ n: course.modules.length + i + 1, day: course.modules.length + i + 1 + shift, title, mod: null, state: { state: "soon" }, done: false }));
  return out;
}

/** The day to do now: the first open day not yet done, else the last one done. */
export function heroDay(rows: DayRow[]): DayRow {
  return rows.find((r) => r.mod && r.state.state === "open" && !r.done) ?? [...rows].reverse().find((r) => r.mod && r.done) ?? rows[0];
}

export type VideoBlock = Extract<Block, { type: "video" }>;

/** The day's videos to watch, in order (Part A, Part B): every video block but the optional ones. */
export const videosOf = (mod: CourseModule) => mod.blocks.filter((b): b is VideoBlock => b.type === "video" && !b.optional);
/** The day's optional videos (Day 0's tool guides), which never open the quiz. */
export const extrasOf = (mod: CourseModule) => mod.blocks.filter((b): b is VideoBlock => b.type === "video" && !!b.optional);
/** The day's first video. */
export const videoOf = (mod: CourseModule): VideoBlock | null => videosOf(mod)[0] ?? null;
/** Minutes of video a day asks for: all its parts. */
export const videoMinutes = (mod: CourseModule) => videosOf(mod).reduce((sum, v) => sum + v.minutes, 0);
/** The number a module (group) is shown with, from its place (1 = first). */
export const groupNo = (course: Course, n: number) => n - 1 + (course.countFrom ?? 1);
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

/** The longest run of days in a row on which a day was completed. */
export function longestStreak(doneAt: Record<string, string>, timeZone: string) {
  const days = new Set(Object.values(doneAt).map((at) => dayIn(at, timeZone)));
  let best = 0;
  for (const day of days) {
    let n = 0;
    for (let d = day; days.has(d); d = prevDay(d)) n++;
    best = Math.max(best, n);
  }
  return best;
}

export type Heat = "on" | "off" | "today" | "future";

/** The last five weeks, Monday first, ending this Sunday: a day completed, none, or still ahead. As System Design's Progress screen. */
export function heat(doneAt: Record<string, string>, timeZone: string, now = new Date()): Heat[] {
  const days = new Set(Object.values(doneAt).map((at) => dayIn(at, timeZone)));
  const today = dayIn(now, timeZone);
  const start = new Date(`${today}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7) - 28);
  return Array.from({ length: 35 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    if (key > today) return "future";
    return days.has(key) ? (key === today ? "today" : "on") : "off";
  });
}

/** A module's assessment as the app shows it: open once every day of the module is done. */
export interface AssessmentRow { quiz: ModuleAssessment; open: boolean; done: boolean; score?: { score: number; total: number } }

/** One of the course's modules, with its days. `n` is its place (1 = first); `label` the number it is shown with. */
export interface Group { n: number; label: number; title: string; rows: DayRow[]; done: number; minutes: number; assessment: AssessmentRow | null }

export function groupsOf(course: Course, rows: DayRow[], progress?: Progress): Group[] {
  return (course.groups ?? []).map((g, i) => {
    const own = rows.slice(g.from - 1, g.to);
    const done = own.filter((r) => r.done).length;
    const a = g.assessment;
    return {
      n: i + 1, label: groupNo(course, i + 1), title: g.title, rows: own, done,
      minutes: own.reduce((sum, r) => sum + (r.mod ? videoMinutes(r.mod) : 0), 0),
      assessment: a ? { quiz: a, open: done === own.length, done: !!progress?.done.includes(a.slug), score: progress?.quiz[a.slug] } : null,
    };
  });
}

/** The module a day (by place, 1 = first) belongs to. */
export const groupOfDay = (course: Course, n: number) => {
  const i = (course.groups ?? []).findIndex((g) => n >= g.from && n <= g.to);
  return i < 0 ? null : { n: i + 1, label: groupNo(course, i + 1), ...course.groups![i] };
};

/** The assessment kept under this slug, with its module's place (1 = first). */
export function assessmentOf(course: Course, slug: string) {
  const i = (course.groups ?? []).findIndex((g) => g.assessment?.slug === slug);
  return i < 0 ? null : { group: course.groups![i], n: i + 1, quiz: course.groups![i].assessment! };
}

export const percent = (s: { score: number; total: number }) => Math.round((s.score / s.total) * 100);

export interface DayBadge { name: string; description: string; family: MedalFamily; icon: MedalIcon; on: boolean }

/** The course's badges, on System Design's rules: a first step, a good score, a habit, a module, the finish. */
export function badgesOf(course: Course, rows: DayRow[], longest: number): DayBadge[] {
  const name = course.appHome?.name ?? course.title;
  const done = rows.filter((r) => r.done).length;
  const perfect = rows.filter((r) => r.score && r.score.score === r.score.total).length;
  const first = rows.slice(0, course.groups?.[0]?.to ?? 3);
  const half = Math.ceil(rows.length / 2);
  const list: DayBadge[] = [
    { name: "First day", description: `Finished my first day of ${name}.`, family: "learn", icon: "play", on: done > 0 },
    { name: "Perfect score", description: "Got every question right on a day's quiz.", family: "test", icon: "target", on: perfect > 0 },
    { name: "7-day streak", description: "Learned seven days in a row.", family: "habit", icon: "flame", on: longest >= 7 },
    { name: "Started right", description: `Finished the first ${first.length} ${first.length === 1 ? "day" : "days"}.`, family: "craft", icon: "zap", on: first.every((r) => r.done) },
    { name: "Five perfect", description: "Got every question right on five quizzes.", family: "test", icon: "trending", on: perfect >= 5 },
    { name: "Halfway there", description: `Finished ${half} of ${rows.length} days.`, family: "craft", icon: "check", on: done >= half },
    { name: "14-day streak", description: "Learned fourteen days in a row.", family: "habit", icon: "flame", on: longest >= 14 },
    { name: "Course complete", description: `Finished all ${rows.length} days.`, family: "learn", icon: "award", on: done === rows.length },
  ];
  // A streak longer than the course can't be earned.
  return list.filter((b) => b.name !== "14-day streak" || rows.length >= 14);
}

/** "Friday 25 December". */
export const longDate = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** Where the learner stands today, in one line, as System Design's pace card says it. */
export function paceLine(rows: DayRow[], unit: string): { title: string; body: string } {
  const next = rows.find((r) => !r.done);
  if (!next) return { title: "Course complete.", body: "Every day is done. Revisit any of them whenever you like." };
  if (next.state.state === "open") {
    return next.n === 1 && !rows.some((r) => r.done)
      ? { title: `${unit} ${next.day} is ready when you are.`, body: `Watch the video, then pass the quiz. The next ${unit.toLowerCase()} opens the day after.` }
      : { title: `${unit} ${next.day} is open today.`, body: "Watch the video, then pass the quiz to keep your streak going." };
  }
  if (next.state.state === "tomorrow") return { title: `${unit} ${next.day} opens ${longDate(next.state.on)}.`, body: `You've done today's ${unit.toLowerCase()}. Come back then for the next one.` };
  return { title: `${unit} ${next.day} is coming soon.`, body: `You're up to date. We'll open "${next.title}" here as soon as it's ready.` };
}
