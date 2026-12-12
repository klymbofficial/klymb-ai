import "server-only";
import { installationToken, readFile } from "@/lib/github/app";
import { checkDay } from "@/lib/github/check";
import type { DayRules } from "@/lib/github/day-rules";
import { dayStatus, recordCheck, type GithubLink } from "@/lib/github/links";
import type { CheckTrigger } from "@/lib/github/status";

export interface VerifyOutcome {
  /** Days checked at this commit. */
  checked: number[];
  /** Of those, the ones that passed. */
  passed: number[];
}

/**
 * Checks a linked repo at one commit: reads every file the open days ask for,
 * runs each open day's rules, and stores the results. Days already done are
 * skipped; done stays done.
 *
 * Takes the rules as an argument (normally rulesFor from registry.ts), so this
 * file never imports course content.
 *
 * Null when nothing could be checked (no database, GitHub refused, a file
 * read failed): rather than store a fail the learner didn't earn, it stores
 * nothing, and the next push or a manual check tries again.
 */
export async function verifyLinkAtCommit(
  link: GithubLink,
  sha: string,
  trigger: CheckTrigger,
  rulesForCourse: (course: string) => DayRules[],
): Promise<VerifyOutcome | null> {
  const rules = rulesForCourse(link.course).filter((r) => r.course === link.course && r.files.length > 0);
  if (rules.length === 0) return { checked: [], passed: [] };

  const status = await dayStatus(link.companyId, link.email, link.course);
  if (status === null) return null;
  const open = rules.filter((r) => !status[r.day]?.completedAt);
  if (open.length === 0) return { checked: [], passed: [] };

  let files: Map<string, string | null>;
  try {
    const token = await installationToken(link.installationId);
    const paths = [...new Set(open.flatMap((r) => r.files.map((f) => f.path)))];
    files = new Map();
    // A few at a time: a course has a handful of files per day.
    for (let i = 0; i < paths.length; i += 5) {
      const batch = paths.slice(i, i + 5);
      const texts = await Promise.all(batch.map((p) => readFile(token, link.repoFullName, p, sha)));
      batch.forEach((p, j) => files.set(p, texts[j]));
    }
  } catch (e) {
    console.error("github verify: read failed", link.id, e instanceof Error ? e.message : "unknown");
    return null;
  }

  const outcome: VerifyOutcome = { checked: [], passed: [] };
  for (const day of open) {
    // A push that holds none of a day's files isn't an attempt at that day: a
    // Day 1 push mustn't mark Day 2 "Needs changes" before it's begun. Check
    // again still records it, so the person sees what is missing.
    if (trigger === "push" && day.files.every((f) => !files.get(f.path))) continue;
    const result = checkDay(day, files);
    const stored = await recordCheck({ link, day: day.day, commitSha: sha, trigger, result });
    if (!stored) {
      console.error("github verify: could not store check", link.id, day.day);
      continue;
    }
    outcome.checked.push(day.day);
    if (result.passed) outcome.passed.push(day.day);
  }
  return outcome;
}
