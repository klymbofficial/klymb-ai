import "server-only";
import type { FinishedParts, LessonProgress, PracticePart, PracticeSave, PracticeWork } from "@/lib/advanced-progress";
import { db, type Db } from "@/lib/db/client";

/**
 * One learner's saved practice for one lesson. Null when it couldn't be read,
 * so the page can say so instead of showing an empty lesson and saving over it.
 */
export async function lessonPractice(email: string, lesson: string, sql: Db | null = db()): Promise<LessonProgress | null> {
  if (!sql) return null;
  const { data, error } = await sql.rows<{ part: PracticePart; done: boolean; score: number | null; total: number | null; work: PracticeWork | null }>`
    select part, done_at is not null as done, score, total, work
      from course.sd_advanced_practice where email = ${email} and lesson = ${lesson}
  `;
  if (error || !data) return null;
  const out: LessonProgress = { parts: {} };
  for (const r of data) {
    out.parts[r.part] = { done: r.done, score: r.score, total: r.total };
    if (r.part === "draw" && r.work?.board) out.board = r.work.board;
    if (r.part === "design" && r.work) out.design = r.work;
  }
  return out;
}

/** What this learner has finished in each lesson, and their best quiz. Null when it couldn't be read. */
export async function finishedParts(email: string, sql: Db | null = db()): Promise<FinishedParts | null> {
  if (!sql) return null;
  const { data, error } = await sql.rows<{ lesson: string; parts: PracticePart[]; quiz: number | null }>`
    select lesson, array_agg(part) as parts,
           max(case when part = 'quiz' and total > 0 then round(score * 100.0 / total) end)::int as quiz
      from course.sd_advanced_practice
     where email = ${email} and done_at is not null group by lesson
  `;
  return error || !data ? null : Object.fromEntries(data.map((r) => [r.lesson, { parts: r.parts, quiz: r.quiz }]));
}

/**
 * Saves one change. A part stays finished once it is, and keeps its best score:
 * repeating it never takes anything away. False when it couldn't be saved.
 */
export async function savePractice(email: string, lesson: string, s: PracticeSave & { total: number | null }, sql: Db | null = db()): Promise<boolean> {
  if (!sql) return false;
  const { error } = await sql.run`
    insert into course.sd_advanced_practice as p (email, lesson, part, done_at, score, total, work)
    values (${email}, ${lesson}, ${s.part}, case when ${s.done === true}::boolean then now() end,
            ${s.score ?? null}::smallint, ${s.total}::smallint, ${s.work ? JSON.stringify(s.work) : null}::jsonb)
    on conflict (email, lesson, part) do update set
      done_at = coalesce(p.done_at, excluded.done_at),
      -- Compared as a share, so a lesson that later gains a question is still judged fairly.
      score = case when excluded.score is not null and (p.score is null or excluded.score::int * p.total >= p.score::int * excluded.total) then excluded.score else p.score end,
      total = case when excluded.score is not null and (p.score is null or excluded.score::int * p.total >= p.score::int * excluded.total) then excluded.total else p.total end,
      work = coalesce(excluded.work, p.work),
      updated_at = now()
  `;
  return !error;
}
