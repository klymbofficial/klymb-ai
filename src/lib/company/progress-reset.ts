import "server-only";
import { isEngineeringCourse, genaiLabs, genaiNeeds } from "@/data/genai-rag/catalog";
import { resetsFinal, revokesCertificate, type ResetScope } from "@/lib/company/progress-reset-rules";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";
import { FINAL_NO, TRUST_OPS_COURSE, labsOfModule, moduleNeeds } from "@/data/trust-ops/course";
import type { Db } from "@/lib/db/client";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * Deletes one person's progress on a course (src/lib/company/progress-reset-rules.ts
 * says what). Each course is one statement, so a reset happens whole or not
 * at all. System Design's records are kept per email, so this also resets a
 * course the person bought themselves; the panel says so before anyone confirms.
 */

export interface ResetCounts { lessons: number; finals: number; certificates: number; checks: number; watches: number; labs?: number }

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
  if (course === TRUST_OPS_COURSE || isEngineeringCourse(course)) {
    // A module's records: its check (and 1.7 for Module 1), its practice labs, and the video and workbook ticks (0133). The final's tries
    // are the certificate, which is worked out from them, so deleting them takes it back.
    const labs = [...units.flatMap((n) => isEngineeringCourse(course) ? [...genaiNeeds(Number(n)), ...genaiLabs(Number(n))] : [...moduleNeeds(Number(n)), ...labsOfModule(Number(n)).map((l) => l.no)]), ...(resetsFinal(s) ? [FINAL_NO] : [])];
    const { data, error } = await sql.row<{ labs: number; certificates: number }>`
      with a as (
        delete from course.lab_attempts
         where company_id = ${companyId}::uuid and email = ${email} and course = ${course} and (${all} or lab = any(${labs}::text[]))
        returning lab, passed
      ), st as (
        delete from course.module_steps
         where company_id = ${companyId}::uuid and email = ${email} and course = ${course} and (${all} or module = any(${units.map(Number)}::int[]))
        returning 1
      )
      select ((select count(*) from a) + (select count(*) from st))::int as labs, least(1, (select count(*) from a where lab = ${FINAL_NO} and passed))::int as certificates
    `;
    return error || !data ? null : { lessons: 0, finals: 0, checks: 0, watches: 0, ...data };
  }
  return null;
}
