import "server-only";
import type { EngineeringCourse } from "@/data/genai-rag/catalog";
type ModuleCourse = EngineeringCourse | "content-integrity";
import { ASSESSMENT_NO, FINAL_NO, TRUST_OPS_COURSE, TRUST_OPS_LABS, TRUST_OPS_MODULES, type Attempt } from "@/data/trust-ops/course";
import { scopeFor, type CompanyMember } from "@/lib/company/access";
import type { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import type { Db } from "@/lib/db/client";

/**
 * Who has AI Content Integrity & Trust Operations through this company, and
 * their lab attempts (user, 15 Dec; course.lab_attempts, 0131). Scoped like
 * every company query: an admin or company head sees the whole company, a
 * team lead their team, anyone else only their own row.
 */

export interface TrustOpsPerson {
  email: string;
  name: string | null;
  teamName: string | null;
  assigned: boolean;
  requirement: "required" | "recommended" | null;
  dueOn: string | null;
  assignedAt: string | null;
}

export async function loadTrustOpsPeople(sql: Db, member: CompanyMember, course: ModuleCourse | typeof CLAUDE_COURSE = TRUST_OPS_COURSE): Promise<TrustOpsPerson[] | null> {
  const scope = scopeFor(member);
  const { data, error } = await sql.rows<{ email: string; name: string | null; team_name: string | null; requirement: "required" | "recommended" | null; due_on: string | null; added_at: string | null }>`
    select m.email, m.name, t.name as team_name, a.requirement, a.due_on, a.added_at
      from course.company_members m
      left join course.teams t on t.id = m.team_id
      left join lateral (
        select n.requirement, n.due_on::text as due_on, r.added_at
          from course.company_assignment_recipients r
          join course.company_assignments n on n.id = r.assignment_id
         where r.company_id = m.company_id and r.email = m.email and r.course = ${course} and r.revoked_at is null
         limit 1
      ) a on true
     where m.company_id = ${scope.companyId}::uuid
       and m.removed_at is null
       and (${scope.teamId}::uuid is null or m.team_id = ${scope.teamId}::uuid)
       and (${scope.email}::text is null or m.email = ${scope.email})
     order by lower(coalesce(m.name, m.email))
  `;
  if (error || !data) return null;
  return data.map((r) => ({
    email: r.email, name: r.name, teamName: r.team_name,
    assigned: r.requirement !== null, requirement: r.requirement, dueOn: r.due_on,
    assignedAt: r.added_at ? new Date(r.added_at).toISOString() : null,
  }));
}

/** This member's own assignment, or null when the company hasn't given them the course. Undefined when it can't be read. */
export async function myTrustOpsAssignment(sql: Db, member: CompanyMember, course: ModuleCourse | typeof CLAUDE_COURSE = TRUST_OPS_COURSE): Promise<TrustOpsPerson | null | undefined> {
  const { data, error } = await sql.rows<{ requirement: "required" | "recommended"; due_on: string | null; added_at: string }>`
    select n.requirement, n.due_on::text as due_on, r.added_at
      from course.company_assignment_recipients r
      join course.company_assignments n on n.id = r.assignment_id
     where r.company_id = ${member.companyId}::uuid and r.email = ${member.email}
       and r.course = ${course} and r.revoked_at is null
     limit 1
  `;
  if (error || !data) return undefined;
  const r = data[0];
  if (!r) return null;
  return { email: member.email, name: null, teamName: null, assigned: true, requirement: r.requirement, dueOn: r.due_on, assignedAt: new Date(r.added_at).toISOString() };
}

// ── Attempts ─────────────────────────────────────────────────

export type LabAttempt = Attempt;

/** Where one person stands on one lab: every try, best score, when first passed. */
export interface LabStanding { lab: string; tries: number; best: number | null; passedAt: string | null; lastAt: string | null; attempts: LabAttempt[] }

const NO_TABLE = "42P01";

/** Records one submitted attempt. False when it couldn't be saved. */
export async function recordLabAttempt(sql: Db, member: CompanyMember, a: { lab: string; answers: unknown; score: number; max: number; passed: boolean }): Promise<boolean> {
  const { error } = await sql.rows`
    insert into course.lab_attempts (company_id, email, course, lab, answers, score, max_score, passed)
    values (${member.companyId}::uuid, ${member.email}, ${TRUST_OPS_COURSE}, ${a.lab}, ${JSON.stringify(a.answers)}::jsonb, ${a.score}, ${a.max}, ${a.passed})
  `;
  return !error;
}

/** Everything scored: the labs, the module checks, the assessment and the final. */
const SCORED = [...TRUST_OPS_LABS.map((l) => l.no), ...TRUST_OPS_MODULES.map((m) => m.check.no), ASSESSMENT_NO, FINAL_NO];

/** Lab number → standing, for everything scored, from these attempts (newest first). Pure. */
export function standings(attempts: readonly LabAttempt[]): Record<string, LabStanding> {
  return Object.fromEntries(SCORED.map((no) => {
    const mine = attempts.filter((a) => a.lab === no).sort((x, y) => (x.at < y.at ? 1 : -1));
    const firstPass = mine.filter((a) => a.passed).at(-1) ?? null;
    return [no, { lab: no, tries: mine.length, best: mine.length ? Math.max(...mine.map((a) => a.score)) : null, passedAt: firstPass?.at ?? null, lastAt: mine[0]?.at ?? null, attempts: mine }];
  }));
}

/** Email → lab attempts, for these people. Null when it can't be read. */
export async function attemptsForPeople(sql: Db, companyId: string, emails: readonly string[], course: ModuleCourse = TRUST_OPS_COURSE): Promise<Record<string, LabAttempt[]> | null> {
  const out: Record<string, LabAttempt[]> = Object.fromEntries(emails.map((e) => [e, []]));
  if (!emails.length) return out;
  // Percent of the lab's points, so labs of any size compare; the raw score stays in the row.
  const { data, error } = await sql.rows<{ email: string; lab: string; pct: number; passed: boolean; submitted_at: string }>`
    select email, lab, round(100.0 * score / max_score)::int as pct, passed, submitted_at
      from course.lab_attempts
     where company_id = ${companyId}::uuid and course = ${course} and email = any(${emails as string[]}::text[])
     order by submitted_at desc
  `;
  if (error) return error.code === NO_TABLE ? out : null;
  for (const r of data ?? []) (out[r.email] ??= []).push({ lab: r.lab, score: r.pct, passed: r.passed, at: r.submitted_at });
  return out;
}

export async function myAttempts(sql: Db, member: CompanyMember): Promise<LabAttempt[] | null> {
  const all = await attemptsForPeople(sql, member.companyId, [member.email]);
  return all ? (all[member.email] ?? []) : null;
}

// ── Video watched, workbook read (0133) ──────────────────────

export type ModuleStepName = "video" | "workbook";
export interface ModuleStep { module: number; step: ModuleStepName; at: string }

/** Records that this learner did a module step, the first time only. False when it couldn't be saved. */
export async function recordModuleStep(sql: Db, member: CompanyMember, module: number, step: ModuleStepName): Promise<boolean> {
  const { error } = await sql.rows`
    insert into course.module_steps (company_id, email, course, module, step)
    values (${member.companyId}::uuid, ${member.email}, ${TRUST_OPS_COURSE}, ${module}, ${step})
    on conflict do nothing
  `;
  return !error;
}

/** Email → module steps done, for these people. Null when it can't be read. */
export async function stepsForPeople(sql: Db, companyId: string, emails: readonly string[]): Promise<Record<string, ModuleStep[]> | null> {
  const out: Record<string, ModuleStep[]> = Object.fromEntries(emails.map((e) => [e, []]));
  if (!emails.length) return out;
  const { data, error } = await sql.rows<{ email: string; module: number; step: ModuleStepName; done_at: string }>`
    select email, module, step, done_at from course.module_steps
     where company_id = ${companyId}::uuid and course = ${TRUST_OPS_COURSE} and email = any(${emails as string[]}::text[])
  `;
  if (error) return error.code === NO_TABLE ? out : null;
  for (const r of data ?? []) (out[r.email] ??= []).push({ module: r.module, step: r.step, at: new Date(r.done_at).toISOString() });
  return out;
}

export async function mySteps(sql: Db, member: CompanyMember): Promise<ModuleStep[] | null> {
  const all = await stepsForPeople(sql, member.companyId, [member.email]);
  return all ? (all[member.email] ?? []) : null;
}
