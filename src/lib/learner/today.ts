import { dayLockFor } from "@/lib/day-lock";
import { MAX_NEW_DAYS_PER_DAY, newDaysOn } from "@/lib/learner/integrity";

/**
 * What a learner should do today, from their own submissions. Pure, so the
 * dashboard and its tests agree with the rules the submit action enforces.
 *
 *  - complete: every day is submitted; there is no "next" day
 *  - open:     the first day not yet submitted can be started now
 *              (`started` is false only for a learner with no submissions)
 *  - pay:      that day needs the full course unlocked first
 *  - paced:    the daily limit on new days is used up; it opens tomorrow
 *  - soon:     every ready day is submitted; the next is still being written
 */
export type TodayAction =
  | { kind: "complete"; total: number }
  | { kind: "open"; day: number; started: boolean }
  | { kind: "pay"; day: number }
  | { kind: "paced"; day: number }
  | { kind: "soon"; day: number };

export function todayAction({
  days, submissions, price, paid, today, timeZone, admin = false, track,
}: {
  days: { day: number }[];
  submissions: { day: number; submitted_at: string }[];
  price: number;
  paid: boolean;
  /** Today's date in the learner's time zone, YYYY-MM-DD. */
  today: string;
  /** The learner's time zone, India time when not given. */
  timeZone?: string;
  /** A Klymb admin on a challenge: nothing is locked or paced. */
  admin?: boolean;
  /** The track's slug, for days that are not written yet (lastOpenDay). */
  track?: string;
}): TodayAction {
  const done = new Set(submissions.map((s) => s.day));
  const next = days.find((d) => !done.has(d.day));
  if (!next) return { kind: "complete", total: days.length };

  const lock = dayLockFor({ day: next.day, price, paid, submittedDays: done, admin, track });
  if (lock === "soon") return { kind: "soon", day: next.day };
  if (lock === "pay") return { kind: "pay", day: next.day };
  if (!admin && newDaysOn(today, next.day, submissions, timeZone) >= MAX_NEW_DAYS_PER_DAY) return { kind: "paced", day: next.day };
  return { kind: "open", day: next.day, started: done.size > 0 };
}
