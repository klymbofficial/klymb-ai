/**
 * Sales team rules, free of the database so they can be tested: the periods
 * the team page can show, and the small sums behind its columns.
 */

export const TEAM_RANGES = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "last_month", label: "Last month" },
] as const;
export type TeamRangeKey = (typeof TEAM_RANGES)[number]["key"];

export const isTeamRange = (v: unknown): v is TeamRangeKey => TEAM_RANGES.some((r) => r.key === v);

export interface TeamRange {
  key: TeamRangeKey;
  label: string;
  start: Date;
  end: Date;
  /** The month a target is read for: YYYY-MM-01. */
  month: string;
  /** For pace: how far through that month the range ends. */
  dayOfMonth: number;
  daysInMonth: number;
}

const IST = 5.5 * 3600_000;
/** Midnight India time on a calendar day, as an instant. Months and days may overflow, as with Date.UTC. */
const istMidnight = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d) - IST);
const monthKey = (y: number, m: number) => {
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
};

/**
 * Today and this month run up to now. This week starts on Monday, India time.
 * Last month is the whole of it, and its pace is judged at the month's end.
 */
export function teamRange(key: TeamRangeKey, now: Date = new Date()): TeamRange {
  const local = new Date(now.getTime() + IST);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();
  const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const label = TEAM_RANGES.find((r) => r.key === key)!.label;
  const thisMonth = { month: monthKey(y, m), dayOfMonth: d, daysInMonth };

  if (key === "today") return { key, label, start: istMidnight(y, m, d), end: now, ...thisMonth };
  if (key === "week") {
    const sinceMonday = (local.getUTCDay() + 6) % 7;
    return { key, label, start: istMidnight(y, m, d - sinceMonday), end: now, ...thisMonth };
  }
  if (key === "month") return { key, label, start: istMidnight(y, m, 1), end: now, ...thisMonth };
  const lastDays = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    key, label,
    start: istMidnight(y, m - 1, 1),
    end: istMidnight(y, m, 1),
    month: monthKey(y, m - 1),
    dayOfMonth: lastDays,
    daysInMonth: lastDays,
  };
}

/** "40%", or a dash when there is nothing to divide by. */
export const percent = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—");

/**
 * Where an intern stands against their monthly sign-up target. Expected is
 * linear through the month; null when no target is set.
 */
export function targetPace(signed: number, target: number | null, dayOfMonth: number, daysInMonth: number) {
  if (target === null || target <= 0) return null;
  const expected = Math.round((target * dayOfMonth) / daysInMonth);
  return { target, signed, expected, onPace: signed >= expected, done: signed >= target };
}

/** A target typed into the form: a whole number from 0 to 10,000, or null if it isn't one. */
export function targetOf(value: unknown): number | null {
  const s = String(value ?? "").trim();
  if (!/^\d{1,5}$/.test(s)) return null;
  const n = Number(s);
  return n <= 10000 ? n : null;
}

/** A YYYY-MM-01 month, or null. */
export const monthOfTarget = (value: unknown) => (typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])-01$/.test(value) ? value : null);
