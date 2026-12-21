import "server-only";
import { GENAI, type EngineeringCourse } from "@/data/genai-rag/catalog";
import { progressOf, type Step } from "@/data/genai-rag/progress";
import type { CompanyMember } from "@/lib/company/access";
import { attemptsForPeople, myTrustOpsAssignment } from "@/lib/company/trust-ops-data";
import type { Db } from "@/lib/db/client";

export async function records(sql: Db, companyId: string, emails: string[], course: EngineeringCourse = GENAI) {
  const [attempts, steps] = await Promise.all([
    attemptsForPeople(sql, companyId, emails, course),
    sql.rows<Step & { email: string }>`
      select email, module, step, done_at as at from course.module_steps
       where company_id = ${companyId}::uuid and course = ${course} and email = any(${emails}::text[])
    `,
  ]);
  if (!attempts || !steps.data) return null;
  const grouped = new Map<string, Step[]>();
  for (const row of steps.data) {
    const bucket = grouped.get(row.email) ?? [];
    bucket.push({ module: row.module, step: row.step, at: row.at });
    grouped.set(row.email, bucket);
  }
  return new Map(emails.map(email => [email, progressOf(attempts[email], grouped.get(email))]));
}

// Null means no assignment, undefined means the record couldn't be read.
export async function learner(sql: Db, member: CompanyMember, course: EngineeringCourse = GENAI) {
  const assignment = await myTrustOpsAssignment(sql, member, course);
  if (!assignment) return assignment;
  const progress = (await records(sql, member.companyId, [member.email], course))?.get(member.email);
  return progress ? { assignment, progress } : undefined;
}

export async function saveAttempt(sql: Db, member: CompanyMember, lab: string, answers: unknown,
  score: number, max: number, passed: boolean, previous: number, course: EngineeringCourse = GENAI) {
  const final = lab === "final";
  const submitted = final ? { attempt: previous + 1, answers } : answers;
  // Recheck the assignment at write time. The unique final attempt index
  // also handles two submissions racing after reading the same try count.
  const { data } = await sql.run`
    insert into course.lab_attempts (company_id, email, course, lab, answers, score, max_score, passed)
    select r.company_id, r.email, r.course, ${lab}, ${JSON.stringify(submitted)}::jsonb, ${score}, ${max}, ${passed}
      from course.company_assignment_recipients r
     where r.company_id = ${member.companyId}::uuid and r.email = ${member.email}
       and r.course = ${course} and r.revoked_at is null
       and (not ${final} or (select count(*) from course.lab_attempts a
            where a.company_id = r.company_id and a.email = r.email and a.course = r.course
              and a.lab = 'final') = ${previous})
     limit 1 on conflict do nothing
  `;
  return data === 1;
}

export async function saveStep(sql: Db, member: CompanyMember, no: number, step: string, course: EngineeringCourse = GENAI) {
  const { error } = await sql.run`
    insert into course.module_steps (company_id, email, course, module, step)
    select company_id, email, course, ${no}, ${step} from course.company_assignment_recipients
     where company_id = ${member.companyId}::uuid and email = ${member.email}
       and course = ${course} and revoked_at is null
     limit 1 on conflict do nothing
  `;
  return !error;
}
