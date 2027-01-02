export type DayLock = "open" | "previous" | "pay" | "soon";

/**
 * The last day a track has ready. The Claude bootcamp runs 30 days, and only
 * Days 1 to 10 are written; Days 11 to 30 are being rewritten (user, 14 Dec),
 * so they are locked for everyone, admins included. Every other track: all days.
 */
export function lastOpenDay(slug: string | undefined): number {
  return slug === "claude" ? 10 : Number.POSITIVE_INFINITY;
}

/**
 * A track paid for before Day 1, with no free day and no "100% back" promise
 * (user, 2 Jan 2027). On every other paid track Day 1 is free.
 */
export function paysFirst(slug: string | undefined): boolean {
  return slug === "ai-product-manager";
}

/**
 * Why a day is locked, if it is. Days unlock in order: Day N opens once Day
 * N-1 is submitted, so nobody skips ahead. On a paid track Days 2 to 30 also
 * need a paid seat (Day 1 too where paysFirst); payment is asked first. A day already submitted always
 * stays open for review.
 *
 * `admin`: a Klymb admin taking a challenge opens every day, in any order,
 * without paying (see adminOnChallenge).
 *
 * `track`: a day past the track's last ready day (lastOpenDay) is "soon" for everyone.
 */
export function dayLockFor({ day, price, paid, submittedDays, admin = false, track }: { day: number; price: number; paid: boolean; submittedDays: Iterable<number>; admin?: boolean; track?: string }): DayLock {
  if (day > lastOpenDay(track)) return "soon";
  if (admin) return "open";
  const done = new Set(submittedDays);
  if (done.has(day)) return "open";
  if (price > 0 && !paid && (day > 1 || (day === 1 && paysFirst(track)))) return "pay";
  if (day <= 1) return "open";
  return done.has(day - 1) ? "open" : "previous";
}

/** The first day not yet submitted: where the learner picks up. Null once every day is in. */
export function nextDayFor(submittedDays: Iterable<number>, total: number): number | null {
  const done = new Set(submittedDays);
  for (let day = 1; day <= total; day++) if (!done.has(day)) return day;
  return null;
}

/** One wording for a day's button wherever it appears: start, carry on, or look back. */
export function dayActionLabel(day: number, submitted: boolean): string {
  if (submitted) return `Review Day ${day}`;
  return day === 1 ? "Start Day 1" : `Continue Day ${day}`;
}

/**
 * Where a track's Day 0 lives, if it has one: the Claude bootcamp's setup day
 * (the welcome video, the starter kit). It opens on enrolment and stays open
 * on every date, before the course opens and after (user, 5 Dec), so it never
 * takes `now`. Days 1+ keep their own rules (opensLater, dayLockFor). No
 * imports, so the browser can read it too.
 */
export function dayZeroHref(slug: string): string | null {
  return slug === "claude" ? `/learn/tracks/${slug}/setup` : null;
}
