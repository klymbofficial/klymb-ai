import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import type { FreeSeat } from "@/lib/free-access";

/** Every course open for free right now, newest first. Owners only; null when it can't be read. */
export async function getFreeSeats(): Promise<FreeSeat[] | null> {
  if (!(await getAdmin())?.owner) return [];
  const sql = db();
  if (!sql) return [];
  const { data, error } = await sql.rows<FreeSeat>`
    select e.email, e.course, e.created_at as since,
           coalesce(
             (select r.name from course.sales_reps r where r.email = e.email),
             (select a.name from course.internship_applications a where a.email = e.email order by a.created_at desc limit 1)
           ) as name
      from course.enrollments e
     where e.source = 'grant' and e.status = 'active'
     order by e.created_at desc
  `;
  if (error) {
    console.error("free seats read failed:", error.code, error.message);
    return null;
  }
  return data ?? [];
}
