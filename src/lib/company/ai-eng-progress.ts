import type { DayStatus } from "@/lib/github/status";

/**
 * Where one day of AI Engineering for Beginners stands for one person (user,
 * 12 Dec: watch then push). A day is complete only when its video has been
 * watched AND a GitHub check has passed, in either order; it is complete from
 * whichever of the two came last. Pure, so pages and tests agree.
 */

export type DayStage = "not_started" | "push" | "fix" | "watch" | "complete";

export interface DayProgress {
  stage: DayStage;
  complete: boolean;
  /** The later of watching and passing; null until both have happened. */
  completedAt: string | null;
  watchedAt: string | null;
  passedAt: string | null;
}

export const STAGE_LABEL: Record<DayStage, string> = {
  not_started: "Not started",
  push: "Watched · push your work",
  fix: "Needs changes",
  watch: "Check passed · watch the video",
  complete: "Complete",
};

const later = (a: string, b: string) => (new Date(a).getTime() >= new Date(b).getTime() ? a : b);

export function dayProgress(check: DayStatus | undefined, watchedAt: string | null | undefined): DayProgress {
  const watched = watchedAt ?? null;
  const passedAt = check?.completedAt ?? null;
  if (watched && passedAt) return { stage: "complete", complete: true, completedAt: later(watched, passedAt), watchedAt: watched, passedAt };
  let stage: DayStage;
  if (passedAt) stage = "watch";
  else if (check) stage = "fix";
  else if (watched) stage = "push";
  else stage = "not_started";
  return { stage, complete: false, completedAt: null, watchedAt: watched, passedAt };
}

/** Whether the person has done anything at all on the course: watched a video or pushed. */
export const hasStarted = (days: readonly DayProgress[]) => days.some((d) => d.stage !== "not_started");
