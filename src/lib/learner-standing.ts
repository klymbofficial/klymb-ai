/**
 * Where each enrolled learner stands, across every course: one row per person
 * per course (a 30-day track, the Claude bootcamp, System Design, Data
 * Analyst), and the search, filters and sort on Admin › Learners & progress.
 * Pure, so it is unit-tested; the queries are in lib/admin/people.ts.
 */

export type Standing = "on-track" | "behind" | "stopped" | "finished" | "not-started";

export const STANDINGS: { key: Standing; label: string }[] = [
  { key: "on-track", label: "On track" },
  { key: "behind", label: "Behind" },
  { key: "stopped", label: "Stopped" },
  { key: "finished", label: "Finished" },
  { key: "not-started", label: "Not started" },
];
export const standingLabel = (s: Standing) => STANDINGS.find((x) => x.key === s)?.label ?? s;

export type LearnerSort = "new" | "ahead" | "quiet";
export const SORTS: { key: LearnerSort; label: string }[] = [
  { key: "new", label: "Sort: newest enrolled" },
  { key: "ahead", label: "Sort: furthest ahead" },
  { key: "quiet", label: "Sort: inactive longest" },
];

export interface LearnerRow {
  /** Unique per person per course. */
  key: string;
  email: string;
  name: string | null;
  phone: string | null;
  /** "system-design", "data-analyst", or a track slug such as "claude". */
  course: string;
  courseName: string;
  enrolledAt: string;
  /** Paid, Granted, Added by hand… */
  source: string;
  coupon: string | null;
  /** How far they are: lessons passed, days submitted or modules done, out of `total`. */
  done: number;
  total: number;
  /** The day they are on, where the course has days. */
  day: number | null;
  /** What `done` counts, for the label: "lessons", "days", "modules". */
  unit: string;
  standing: Standing;
  /** A short reason next to the standing, e.g. "missed 3 Dec" or "final 85%". */
  note: string | null;
  lastActive: string | null;
  /** The seat's own status where it has one (active, paused, withdrawn, refunded…). */
  status: string;
  /** The 30-day track seat, for the status buttons and its detail page. */
  learnerId: string | null;
}

const DAY = 864e5;

/** Whole days since `at`, or null when never. */
export function daysSince(at: string | null, now: number = Date.now()): number | null {
  if (!at) return null;
  return Math.max(0, Math.floor((now - Date.parse(at)) / DAY));
}

/**
 * Standing from activity, for courses with no pace rule of their own:
 * active in the last 2 days = on track, 3 to 7 days = behind, longer = stopped.
 */
export function standingByActivity(o: { done: number; total: number; lastActive: string | null; finished?: boolean; status?: string }, now: number = Date.now()): Standing {
  if (o.finished || o.status === "completed" || (o.total > 0 && o.done >= o.total)) return "finished";
  if (o.status === "withdrawn") return "stopped";
  if (o.done === 0) return "not-started";
  const idle = daysSince(o.lastActive, now) ?? Infinity;
  if (idle <= 2) return "on-track";
  if (idle <= 7) return "behind";
  return "stopped";
}

export interface LearnerFilter {
  q?: string;
  course?: string;
  standing?: string;
  /** Only people in two or more courses. */
  multi?: boolean;
  sort?: string;
}

/** How many courses each email is in. */
export function coursesPerEmail(rows: LearnerRow[]) {
  const n = new Map<string, number>();
  for (const r of rows) n.set(r.email, (n.get(r.email) ?? 0) + 1);
  return n;
}

const digits = (s: string) => s.replace(/\D/g, "");

/** The rows that match, in the chosen order (newest enrolled first by default). */
export function filterLearners(rows: LearnerRow[], f: LearnerFilter, now: number = Date.now()): LearnerRow[] {
  const q = (f.q ?? "").trim().toLowerCase();
  const qd = digits(q);
  const counts = coursesPerEmail(rows);
  const out = rows.filter((r) => {
    if (f.course && r.course !== f.course) return false;
    if (f.standing && r.standing !== f.standing) return false;
    if (f.multi && (counts.get(r.email) ?? 0) < 2) return false;
    if (!q) return true;
    if (r.email.includes(q) || (r.name ?? "").toLowerCase().includes(q) || r.courseName.toLowerCase().includes(q)) return true;
    return qd.length >= 4 && digits(r.phone ?? "").includes(qd);
  });
  const sort = (f.sort ?? "new") as LearnerSort;
  const pct = (r: LearnerRow) => (r.total ? r.done / r.total : 0);
  const idle = (r: LearnerRow) => daysSince(r.lastActive ?? r.enrolledAt, now) ?? 0;
  return out.sort((a, b) =>
    sort === "ahead" ? pct(b) - pct(a) || b.done - a.done || b.enrolledAt.localeCompare(a.enrolledAt)
    : sort === "quiet" ? idle(b) - idle(a) || b.enrolledAt.localeCompare(a.enrolledAt)
    : b.enrolledAt.localeCompare(a.enrolledAt));
}
