import "server-only";
import { ANALYST_COURSE, LINKEDIN_MAX, type JoinInput } from "@/lib/analyst-course";
import { db } from "@/lib/db/client";
import { phoneOf } from "@/lib/sd-offer";
import { LIMITS, clamp } from "@/lib/validation";

type Sql = NonNullable<ReturnType<typeof db>>;

/** The join form as the browser sent it, trimmed to sane lengths before it is checked. */
export function readJoinInput(body: Record<string, unknown> | null): Required<JoinInput> {
  return {
    name: clamp(body?.name, LIMITS.name + 1),
    dial: String(body?.dial ?? "91"),
    phone: String(body?.phone ?? ""),
    city: clamp(body?.city, 81),
    experience: String(body?.experience ?? ""),
    linkedin: clamp(body?.linkedin, LINKEDIN_MAX + 1),
    consent: body?.consent === true,
  };
}

/**
 * Saves (or updates) what a learner told us when they enrolled. Enrolling is
 * free: this row is what opens the free part of Module 1. The paid seat is a
 * separate row in course.enrollments, made when the payment is confirmed.
 */
export async function saveRegistration(sql: Sql, email: string, input: Required<JoinInput>) {
  // The caller has checked joinProblems, so the phone is valid.
  const contact = phoneOf(input.dial, input.phone)!;
  return sql.run`
    insert into course.course_registrations (email, course, name, phone, city, experience, linkedin, consent_at)
    values (${email}, ${ANALYST_COURSE}, ${input.name.trim()}, ${contact}, ${input.city.trim()}, ${input.experience}, ${input.linkedin.trim() || null}, now())
    on conflict (email, course) do update
      set name = excluded.name, phone = excluded.phone, city = excluded.city, experience = excluded.experience,
          linkedin = excluded.linkedin, consent_at = excluded.consent_at, updated_at = now()
  `;
}

export interface Registration { name: string; phone: string; city: string; experience: string; linkedin: string | null }

/** Their saved enrolment details, or null if they have not enrolled. Fails closed: an unreadable row is no row. */
export async function readRegistration(email: string): Promise<Registration | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.row<Registration>`
    select name, phone, city, experience, linkedin from course.course_registrations where email = ${email} and course = ${ANALYST_COURSE}
  `;
  if (error) {
    console.error("course_registrations read failed:", error.code, error.message);
    return null;
  }
  return data ?? null;
}
