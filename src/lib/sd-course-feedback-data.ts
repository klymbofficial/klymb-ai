import "server-only";
import { hasCourseAccess } from "@/lib/access";
import { db } from "@/lib/db/client";
import { SD_COURSE } from "@/lib/sd-offer";
import type { CourseFeedback, CourseFeedbackRow } from "@/lib/sd-course-feedback";

/** How many of the 21 days this learner has passed. 0 when it can't be read. */
export async function daysPassed(email: string): Promise<number> {
  const sql = db();
  if (!sql) return 0;
  const { data } = await sql.scalar<number>`
    select count(distinct lesson)::int from course.lesson_checks
     where email = ${email} and course = ${SD_COURSE} and passed_at is not null
  `;
  return Math.min(21, data ?? 0);
}

/**
 * Who may give feedback, and whether the course is still open to them. Null for
 * anyone else. A completion refund closes the enrolment, so someone who bought
 * the course and passed all 21 days still gets in here. This opens nothing else.
 */
export async function feedbackLearner(email: string): Promise<{ courseOpen: boolean } | null> {
  if (await hasCourseAccess(email, SD_COURSE, { failOpen: false })) return { courseOpen: true };
  const sql = db();
  if (!sql) return null;
  const { data } = await sql.row<{ id: string }>`
    select id from course.enrollments where email = ${email} and course = ${SD_COURSE} and status = 'refunded'
  `;
  return data && (await daysPassed(email)) >= 21 ? { courseOpen: false } : null;
}

/**
 * What this learner sent before, so the page can show it and let them change it:
 * null when they haven't answered, "error" when it couldn't be read, so a blank
 * form never replaces answers they already gave.
 */
export async function feedbackOf(email: string): Promise<CourseFeedback | null | "error"> {
  const sql = db();
  if (!sql) return "error";
  const { data: r, error } = await sql.row<CourseFeedbackRow>`
    select * from course.sd_course_feedback where email = ${email}
  `;
  if (error) return "error";
  if (!r) return null;
  return {
    rating: r.rating, level: r.level, skillBefore: r.skill_before, skillNow: r.skill_now,
    helped: r.helped as CourseFeedback["helped"], improve: r.improve as CourseFeedback["improve"],
    improveNote: r.improve_note, words: r.words, mayShare: r.may_share, advanced: r.advanced,
  };
}

/** One row per learner: sending again replaces their answers. False when it couldn't be saved. */
export async function saveFeedback(email: string, name: string | null, f: CourseFeedback): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const days = await daysPassed(email);
  const { error } = await sql.run`
    insert into course.sd_course_feedback
      (email, name, days_done, rating, level, skill_before, skill_now, helped, improve, improve_note, words, may_share, advanced)
    values
      (${email}, ${name?.trim().slice(0, 200) || null}, ${days}, ${f.rating}, ${f.level}, ${f.skillBefore}, ${f.skillNow},
       ${f.helped}::text[], ${f.improve}::text[], ${f.improveNote}, ${f.words}, ${f.mayShare}, ${f.advanced})
    on conflict (email) do update set
      name = coalesce(excluded.name, course.sd_course_feedback.name), days_done = excluded.days_done, rating = excluded.rating,
      level = excluded.level, skill_before = excluded.skill_before, skill_now = excluded.skill_now, helped = excluded.helped,
      improve = excluded.improve, improve_note = excluded.improve_note, words = excluded.words, may_share = excluded.may_share,
      advanced = excluded.advanced, updated_at = now()
  `;
  return !error;
}
