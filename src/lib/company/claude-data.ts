import "server-only";
import { getCurriculum } from "@/data/curricula";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { lastOpenDay } from "@/lib/day-lock";
import type { Db } from "@/lib/db/client";

/**
 * The Claude bootcamp for a company (user, 21 Dec). It is learned on the
 * learner app, so progress comes from course.day_submissions. Callers pass
 * only people the company assigned it to; only the day and when it was
 * submitted are read, never the work itself.
 */

/** The days that are out: Days 11 to 30 join by themselves as lastOpenDay moves on. */
export const OPEN_CLAUDE_DAYS: readonly { day: number; title: string }[] = (getCurriculum(CLAUDE_COURSE)?.days ?? [])
  .filter((d) => d.day <= lastOpenDay(CLAUDE_COURSE))
  .map((d) => ({ day: d.day, title: d.title }));

export interface ClaudeSubmission { day: number; at: string }

/** Email → days submitted. Null when it can't be read. */
export async function claudeSubmissions(sql: Db, emails: readonly string[]): Promise<Map<string, ClaudeSubmission[]> | null> {
  const out = new Map<string, ClaudeSubmission[]>(emails.map((e) => [e, []]));
  if (!emails.length) return out;
  const { data, error } = await sql.rows<{ email: string; day: number; submitted_at: string }>`
    select l.email, s.day, s.submitted_at
      from course.day_submissions s
      join course.learners l on l.id = s.learner_id
     where l.track = ${CLAUDE_COURSE} and l.email = any(${emails as string[]}::text[])
     order by s.day
  `;
  if (error || !data) return null;
  for (const r of data) out.get(r.email)?.push({ day: r.day, at: new Date(r.submitted_at).toISOString() });
  return out;
}
