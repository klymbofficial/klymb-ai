import type { RuleResult } from "@/lib/github/day-rules";

/**
 * Turns stored checks into where each day stands. Pure, so the rule "a day is
 * done from its first passed check, and stays done" is tested on its own
 * (tests/github-check.test.ts); src/lib/github/links.ts feeds it rows.
 */

export type CheckTrigger = "push" | "manual";

export interface CheckRow {
  day: number;
  passed: boolean;
  results: RuleResult[];
  commit_sha: string;
  checked_at: string;
  trigger: CheckTrigger;
}

export interface LastCheck {
  passed: boolean;
  results: RuleResult[];
  commitSha: string;
  checkedAt: string;
  trigger: CheckTrigger;
}

export interface DayStatus {
  /** When the first passing check was stored; null while the day is open. */
  completedAt: string | null;
  /** The newest check of this day, passed or not. */
  lastCheck: LastCheck;
}

/** Day number → status. Days never checked are absent. */
export type DayStatusMap = Record<number, DayStatus>;

export function summariseChecks(rows: readonly CheckRow[]): DayStatusMap {
  const out: DayStatusMap = {};
  const time = (iso: string) => new Date(iso).getTime();
  for (const row of rows) {
    const current = out[row.day];
    const last: LastCheck = { passed: row.passed, results: row.results, commitSha: row.commit_sha, checkedAt: row.checked_at, trigger: row.trigger };
    if (!current) {
      out[row.day] = { completedAt: row.passed ? row.checked_at : null, lastCheck: last };
      continue;
    }
    if (time(row.checked_at) >= time(current.lastCheck.checkedAt)) current.lastCheck = last;
    if (row.passed && (current.completedAt === null || time(row.checked_at) < time(current.completedAt))) current.completedAt = row.checked_at;
  }
  return out;
}

/** The days that are done, in order. */
export function completedDays(status: DayStatusMap): number[] {
  return Object.entries(status)
    .filter(([, s]) => s.completedAt !== null)
    .map(([day]) => Number(day))
    .sort((a, b) => a - b);
}
