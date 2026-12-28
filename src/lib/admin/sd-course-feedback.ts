import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import type { CourseFeedbackRow } from "@/lib/sd-course-feedback";

/** Every learner's feedback on the whole course, latest first. Null when it can't be read. Admins only. */
export async function courseFeedbackRows(): Promise<CourseFeedbackRow[] | null> {
  const sql = db();
  if (!sql || !(await getAdmin())) return null;
  const { data } = await sql.rows<CourseFeedbackRow>`
    select email, name, days_done, rating, level, skill_before, skill_now, helped, improve, improve_note, words, may_share, advanced, created_at, updated_at
      from course.sd_course_feedback
     order by updated_at desc
  `;
  return data;
}
