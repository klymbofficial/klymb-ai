import "server-only";
import { db } from "@/lib/db/client";
import { SUBSCRIPTION, stageOf, type Stage } from "@/lib/subscription";

/** One person who filled in the All-Access form, with their seat if they paid. */
export interface SubscriptionRow {
  name: string; email: string; phone: string; city: string; experience: string; linkedin: string | null;
  college: string | null; branch: string | null; study_year: string | null; company: string | null; job_role: string | null;
  created_at: string; seat: string | null; paid_at: string | null;
}

export const STAGE_LABEL: Record<Stage, string> = { student: "Student", fresher: "Fresher", working: "Working" };
export const statusOf = (r: SubscriptionRow) => (r.seat === "active" ? "Subscribed" : r.seat === "refunded" ? "Refunded" : "Not paid");
export const stageLabelOf = (r: SubscriptionRow) => { const s = stageOf(r.experience); return s ? STAGE_LABEL[s] : ""; };

/** Everyone who filled in the form, subscribers first, newest first. Null when the database can't be read. Callers check the admin. */
export async function subscriptionRows(): Promise<SubscriptionRow[] | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.rows<SubscriptionRow>`
    select r.name, r.email, r.phone, r.city, r.experience, r.linkedin,
           r.college, r.branch, r.study_year, r.company, r.job_role, r.created_at,
           e.status as seat, e.created_at as paid_at
      from course.course_registrations r
      left join lateral (
        select status, created_at from course.enrollments
         where email = r.email and course = r.course and status <> 'revoked'
         order by created_at desc limit 1
      ) e on true
     where r.course = ${SUBSCRIPTION}
     order by (e.status = 'active') desc nulls last, coalesce(e.created_at, r.created_at) desc
     limit 5000`;
  if (error) { console.error("subscription rows read failed:", error.code); return null; }
  return data ?? [];
}
