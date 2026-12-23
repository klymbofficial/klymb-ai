import "server-only";
import { CLAUDE_COMPANY_DAYS, CLAUDE_COUNTED_DAYS } from "@/data/claude-company/course";
import { dayProgress, type DayProgress } from "@/lib/company/ai-eng-progress";
import type { DayStatusMap } from "@/lib/github/status";

/**
 * The Claude bootcamp in a company's workspace (user, 21 Dec): a day is
 * complete once a push to the person's connected GitHub repository passes its
 * check (course_day_checks, through src/lib/github/), as on AI Engineering.
 * Day 0 (set-up) shows, but doesn't count: progress is "x of 10 days".
 */

/** Day → where it stands, Day 0 included. */
export function claudeProgress(status: DayStatusMap): Record<number, DayProgress> {
  return Object.fromEntries(CLAUDE_COMPANY_DAYS.map((d) => [d.day, dayProgress(status[d.day], null)]));
}

/** How many of the counted days (1 onwards) are complete. */
export const claudeDone = (progress: Record<number, DayProgress>) => CLAUDE_COUNTED_DAYS.filter((d) => progress[d.day]?.complete).length;

/** The first day not yet complete, Day 0 first; null when every day out is done. */
export const claudeNext = (progress: Record<number, DayProgress>) => CLAUDE_COMPANY_DAYS.find((d) => !progress[d.day]?.complete) ?? null;
