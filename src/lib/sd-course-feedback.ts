/**
 * The questions on the System Design course feedback page
 * (/learn/system-design/feedback), and the check every answer passes before it
 * is saved. Pure, so the page, the API and the admin share one list and it is
 * tested without a database.
 */
export const FEEDBACK_PATH = "/learn/system-design/feedback";

export const RATINGS = ["Poor", "Below average", "Okay", "Good", "Excellent"] as const;

export const LEVELS = [
  { id: "easy", label: "Too easy" },
  { id: "right", label: "Just right" },
  { id: "hard", label: "Too hard" },
] as const;

export const HELPED = [
  { id: "videos", label: "Video lessons" },
  { id: "stories", label: "Real app stories" },
  { id: "questions", label: "Practice questions" },
  { id: "drawing", label: "Drawing the design" },
  { id: "interview", label: "Interview problems" },
  { id: "ai", label: "AI system design" },
] as const;

/** How many of HELPED a learner may pick. */
export const HELPED_MAX = 3;

export const IMPROVE = [
  { id: "explain", label: "Explain more simply" },
  { id: "practice", label: "More practice" },
  { id: "examples", label: "More real examples" },
  { id: "depth", label: "Go deeper" },
  { id: "pace", label: "Pace of the videos" },
  { id: "app", label: "Website or app problems" },
  { id: "time", label: "I could not find time" },
  { id: "nothing", label: "Nothing, it was good" },
] as const;

export const ADVANCED = [
  { id: "yes", label: "Yes, I want it" },
  { id: "later", label: "Maybe later" },
  { id: "no", label: "No, thanks" },
] as const;

export type Level = (typeof LEVELS)[number]["id"];
export type Helped = (typeof HELPED)[number]["id"];
export type Improve = (typeof IMPROVE)[number]["id"];
export type Advanced = (typeof ADVANCED)[number]["id"];

export const NOTE_MAX = 2000;

export interface CourseFeedback {
  rating: number;
  level: Level | null;
  skillBefore: number | null;
  skillNow: number | null;
  helped: Helped[];
  improve: Improve[];
  improveNote: string | null;
  words: string | null;
  mayShare: boolean;
  advanced: Advanced;
}

const idOf = <T extends string>(options: readonly { id: T }[], v: unknown): T | null => options.find((o) => o.id === v)?.id ?? null;
const idsOf = <T extends string>(options: readonly { id: T }[], v: unknown): T[] => (Array.isArray(v) ? options.filter((o) => v.includes(o.id)).map((o) => o.id) : []);
const score = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 5 ? v : null);
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, NOTE_MAX) : null);

/** The answers as they may be saved, or what is missing. Only the rating and the Advanced answer are required. */
export function parseCourseFeedback(body: unknown): { ok: true; value: CourseFeedback } | { ok: false; error: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const rating = score(b.rating);
  if (!rating) return { ok: false, error: "Please rate the course first." };
  const advanced = idOf(ADVANCED, b.advanced);
  if (!advanced) return { ok: false, error: "Please choose an answer about the Advanced course." };
  const words = text(b.words);
  const improve = idsOf(IMPROVE, b.improve);
  return {
    ok: true,
    value: {
      rating,
      level: idOf(LEVELS, b.level),
      skillBefore: score(b.skillBefore),
      skillNow: score(b.skillNow),
      helped: idsOf(HELPED, b.helped).slice(0, HELPED_MAX),
      // "Nothing" beside a complaint can't be true, so the complaint counts.
      improve: improve.length > 1 ? improve.filter((id) => id !== "nothing") : improve,
      improveNote: text(b.improveNote),
      words,
      // Permission without any words means nothing, so it isn't kept.
      mayShare: b.mayShare === true && !!words,
      advanced,
    },
  };
}

export const labelsOf = (options: readonly { id: string; label: string }[], ids: readonly string[]) => ids.map((id) => options.find((o) => o.id === id)?.label ?? id);

export interface CourseFeedbackRow {
  email: string;
  name: string | null;
  days_done: number;
  rating: number;
  level: Level | null;
  skill_before: number | null;
  skill_now: number | null;
  helped: string[];
  improve: string[];
  improve_note: string | null;
  words: string | null;
  may_share: boolean;
  advanced: Advanced;
  created_at: string;
  updated_at: string;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const tally = (options: readonly { id: string; label: string }[], picked: string[]) =>
  options.map((o) => ({ label: o.label, value: picked.filter((p) => p === o.id).length })).filter((r) => r.value).sort((a, b) => b.value - a.value);

/** What the admin page shows above the answers. */
export function summariseFeedback(rows: readonly CourseFeedbackRow[]) {
  const both = rows.filter((r) => r.skill_before !== null && r.skill_now !== null);
  return {
    count: rows.length,
    rating: mean(rows.map((r) => r.rating)),
    before: mean(both.map((r) => r.skill_before!)),
    now: mean(both.map((r) => r.skill_now!)),
    advanced: { yes: rows.filter((r) => r.advanced === "yes").length, later: rows.filter((r) => r.advanced === "later").length, no: rows.filter((r) => r.advanced === "no").length },
    levels: tally(LEVELS, rows.flatMap((r) => (r.level ? [r.level] : []))),
    helped: tally(HELPED, rows.flatMap((r) => r.helped)),
    improve: tally(IMPROVE, rows.flatMap((r) => r.improve)),
  };
}
