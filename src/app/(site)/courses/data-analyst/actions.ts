"use server";

import { currentEmail, signIn } from "@/auth";
import { ANALYST_COURSE, ANALYST_WELCOME_PATH, interviewStatus } from "@/lib/analyst-course";
import { hasCourseAccess } from "@/lib/access";
import { getCourse } from "@/data/courses/registry";
import { db } from "@/lib/db/client";
import { readCourseProgress } from "@/lib/course-progress";
import { checkRateLimit } from "@/lib/rate-limit";

/** Google sign-in that goes on to the enrolment steps (enrolled already: those send them to Module 1). */
export async function signInForAnalyst() {
  await signIn("google", { redirectTo: ANALYST_WELCOME_PATH });
}

export type InterviewResult =
  | { ok: true; already: boolean }
  | { ok: false; reason: "signed-out" | "no-seat" | "not-yet" | "no-details" | "error" };

/**
 * A finisher asks for the interview the course promises. The server decides:
 * the seat must be paid for and every module done with every quiz passed, read
 * from the learner's saved progress, never from what the browser says. Asking
 * twice changes nothing.
 */
export async function requestAnalystInterview(): Promise<InterviewResult> {
  const email = await currentEmail();
  if (!email) return { ok: false, reason: "signed-out" };
  if (!(await hasCourseAccess(email, ANALYST_COURSE))) return { ok: false, reason: "no-seat" };

  const course = getCourse(ANALYST_COURSE);
  if (!course) return { ok: false, reason: "error" };
  const status = interviewStatus(course.modules.map((m) => m.slug), await readCourseProgress(email, ANALYST_COURSE));
  if (!status.eligible) return { ok: false, reason: "not-yet" };

  const limit = await checkRateLimit("analyst_interview", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return { ok: false, reason: "error" };

  const sql = db();
  if (!sql) return { ok: false, reason: "error" };
  const { data: reg, error } = await sql.row<{ interview_requested_at: string | null }>`
    select interview_requested_at from course.course_registrations
     where email = ${email} and course = ${ANALYST_COURSE}
  `;
  if (error) {
    console.error("interview request read failed:", error.code, error.message);
    return { ok: false, reason: "error" };
  }
  // A seat granted by hand has no registration: there are no contact details to arrange an interview with.
  if (!reg) return { ok: false, reason: "no-details" };
  if (reg.interview_requested_at) return { ok: true, already: true };

  const saved = await sql.run`
    update course.course_registrations
       set interview_requested_at = now(), updated_at = now()
     where email = ${email} and course = ${ANALYST_COURSE} and interview_requested_at is null
  `;
  if (saved.error) {
    console.error("interview request failed:", saved.error.code, saved.error.message);
    return { ok: false, reason: "error" };
  }
  return { ok: true, already: false };
}
