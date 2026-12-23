import type { Block, Course, CourseModule } from "@/data/courses/types";
import { IST, dayIn } from "@/lib/timezone";

/**
 * One day at a time, for a course with `pacing: "daily"`. Pure, and safe in the
 * browser, so the server and the page agree. Day 1 is open from the start; day
 * n opens on the calendar day after day n-1 was completed, in the learner's time
 * zone (India time when theirs isn't known yet), as System Design's lessons do.
 */

/** The quiz that completes a day: the first quiz block with a pass mark. */
export function passingQuiz(mod: CourseModule): Extract<Block, { type: "quiz" }> | null {
  for (const b of mod.blocks) if (b.type === "quiz" && b.passMark) return b;
  return null;
}

/** The day after a YYYY-MM-DD date. */
function nextDay(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export type DayState =
  | { state: "open" }
  /** The day before isn't done yet. */
  | { state: "locked" }
  /** The day before is done; this one opens on `on` (YYYY-MM-DD). */
  | { state: "tomorrow"; on: string };

/**
 * Whether module `idx` is open for a learner, from when each module was
 * completed (ISO times, by module slug). A course without daily pacing is
 * always open.
 */
export function dayState(course: Course, idx: number, doneAt: Record<string, string>, now: Date = new Date(), timeZone: string = IST): DayState {
  if (course.pacing !== "daily" || idx <= 0) return { state: "open" };
  const prev = course.modules[idx - 1];
  const at = prev && doneAt[prev.slug];
  if (!at) return { state: "locked" };
  const on = nextDay(dayIn(at, timeZone));
  return dayIn(now, timeZone) >= on ? { state: "open" } : { state: "tomorrow", on };
}
