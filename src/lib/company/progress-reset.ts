import "server-only";
import { resetsFinal, revokesCertificate, type ResetScope } from "@/lib/company/progress-reset-rules";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";
import type { Db } from "@/lib/db/client";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * Deletes one person's progress on a course (src/lib/company/progress-reset-rules.ts
 * says what). Each course is one statement, so a reset happens whole or not
 * at all. System Design's records are kept per email, so this also resets a
 * course the person bought themselves; the panel says so before anyone confirms.
 */

export interface ResetCounts { lessons: number; finals: number; certificates: number; checks: number; watches: number }

export async function resetProgress(sql: Db, companyId: string, course: string, email: string, s: ResetScope): Promise<ResetCounts | null> {
  const all = s.what === "all";
  const units = s.what === "units" ? s.ids : [];
  if (course === SD_COURSE) {
    const { data, error } = await sql.row<{ lessons: number; finals: number; certificates: number }>`
      with l as (
        delete from course.lesson_checks
         where email = ${email} and course = ${SD_COURSE} and (${all} or lesson = any(${units}::text[]))
        returning 1
      ), f as (
        delete from course.final_attempts
         where email = ${email} and course = ${SD_COURSE} and ${resetsFinal(s)}
        returning 1
      ), c as (
        update course.certificates set revoked_at = now()
         where email = ${email} and course = ${SD_COURSE} and revoked_at is null and ${revokesCertificate(s)}
        returning 1
      )
      select (select count(*) from l)::int as lessons, (select count(*) from f)::int as finals, (select count(*) from c)::int as certificates
    `;
    return error || !data ? null : { ...data, checks: 0, watches: 0 };
  }
  if (course === AI_ENGINEERING_COURSE) {
    const days = units.map(Number);
    const { data, error } = await sql.row<{ checks: number; watches: number }>`
      with c as (
        delete from course.course_day_checks
         where company_id = ${companyId}::uuid and email = ${email} and course = ${AI_ENGINEERING_COURSE} and (${all} or day = any(${days}::int[]))
        returning 1
      ), w as (
        delete from course.course_day_watches
         where company_id = ${companyId}::uuid and email = ${email} and course = ${AI_ENGINEERING_COURSE} and (${all} or day = any(${days}::int[]))
        returning 1
      )
      select (select count(*) from c)::int as checks, (select count(*) from w)::int as watches
    `;
    return error || !data ? null : { lessons: 0, finals: 0, certificates: 0, ...data };
  }
  return null;
}
