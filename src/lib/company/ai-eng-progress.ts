import type { DayStatus } from "@/lib/github/status";

/**
 * Where one day of AI Engineering for Beginners stands for one person.
 *
 * A day is complete once a GitHub check of the learner's push has passed
 * (user, 13 Dec: the video is not compulsory, and days are self-paced, so
 * every day is open at any time). Watching the video is still recorded and
 * shown, but it no longer gates anything. Pure, so pages and tests agree.
 */

export type DayStage = "not_started" | "started" | "fix" | "complete";

export interface DayProgress {
  stage: DayStage;
  complete: boolean;
  /** When the check first passed; null until then. */
  completedAt: string | null;
  watchedAt: string | null;
  passedAt: string | null;
}

export const STAGE_LABEL: Record<DayStage, string> = {
  not_started: "Not started",
  started: "Video watched",
  fix: "Needs changes",
  complete: "Complete",
};

export function dayProgress(check: DayStatus | undefined, watchedAt: string | null | undefined): DayProgress {
  const watched = watchedAt ?? null;
  const passedAt = check?.completedAt ?? null;
  const stage: DayStage = passedAt ? "complete" : check ? "fix" : watched ? "started" : "not_started";
  return { stage, complete: !!passedAt, completedAt: passedAt, watchedAt: watched, passedAt };
}

/** Whether the person has done anything at all on the course: watched a video or pushed. */
export const hasStarted = (days: readonly DayProgress[]) => days.some((d) => d.stage !== "not_started");
