import "server-only";
import { scopeFor, type CompanyMember } from "@/lib/company/access";
import type { Db } from "@/lib/db/client";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";

/**
 * Who has AI Engineering for Beginners through this company (user, 12 Dec),
 * scoped like every company query: an admin or company head sees the whole
 * company, a team lead their team, anyone else only their own row. Day
 * progress comes from the GitHub checks (src/lib/github/links.ts).
 */

export interface AiEngPerson {
  email: string;
  name: string | null;
  teamName: string | null;
  assigned: boolean;
  requirement: "required" | "recommended" | null;
  dueOn: string | null;
  assignedAt: string | null;
}

export async function loadAiEngPeople(sql: Db, member: CompanyMember): Promise<AiEngPerson[] | null> {
  const scope = scopeFor(member);
  const { data, error } = await sql.rows<{ email: string; name: string | null; team_name: string | null; requirement: "required" | "recommended" | null; due_on: string | null; added_at: string | null }>`
    select m.email, m.name, t.name as team_name, a.requirement, a.due_on, a.added_at
      from course.company_members m
      left join course.teams t on t.id = m.team_id
      left join lateral (
        select n.requirement, n.due_on::text as due_on, r.added_at
          from course.company_assignment_recipients r
          join course.company_assignments n on n.id = r.assignment_id
         where r.company_id = m.company_id and r.email = m.email and r.course = ${AI_ENGINEERING_COURSE} and r.revoked_at is null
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
    email: r.email,
    name: r.name,
    teamName: r.team_name,
    assigned: r.requirement !== null,
    requirement: r.requirement,
    dueOn: r.due_on,
    assignedAt: r.added_at,
  }));
}

/** This member's own assignment, or null when the company hasn't given them the course. Undefined when it can't be read. */
export async function myAiEngAssignment(sql: Db, member: CompanyMember): Promise<AiEngPerson | null | undefined> {
  const { data, error } = await sql.rows<{ requirement: "required" | "recommended"; due_on: string | null; added_at: string }>`
    select n.requirement, n.due_on::text as due_on, r.added_at
      from course.company_assignment_recipients r
      join course.company_assignments n on n.id = r.assignment_id
     where r.company_id = ${member.companyId}::uuid and r.email = ${member.email}
       and r.course = ${AI_ENGINEERING_COURSE} and r.revoked_at is null
     limit 1
  `;
  if (error || !data) return undefined;
  const r = data[0];
  if (!r) return null;
  return { email: member.email, name: null, teamName: null, assigned: true, requirement: r.requirement, dueOn: r.due_on, assignedAt: r.added_at };
}

// ── Watching each day's video (0125) ─────────────────────────
// A day is complete once its video is watched and a GitHub check has passed
// (src/lib/company/ai-eng-progress.ts). Before 0125 reaches a database,
// nobody has watched anything yet.

const NO_TABLE = "42P01";

/** Records that this member watched the day's video. The first time counts; later ones change nothing. */
export async function markDayWatched(sql: Db, member: CompanyMember, day: number): Promise<boolean> {
  const { error } = await sql.rows`
    insert into course.course_day_watches (company_id, email, course, day)
    values (${member.companyId}::uuid, ${member.email}, ${AI_ENGINEERING_COURSE}, ${day})
    on conflict do nothing
  `;
  return !error;
}

/** Day → when this person watched it. Null when it can't be read. */
export async function watchedDays(sql: Db, companyId: string, email: string): Promise<Record<number, string> | null> {
  const all = await watchedForPeople(sql, companyId, [email]);
  return all ? (all[email] ?? {}) : null;
}

/** Email → day → when watched, for an admin table. Null when it can't be read. */
export async function watchedForPeople(sql: Db, companyId: string, emails: readonly string[]): Promise<Record<string, Record<number, string>> | null> {
  const out: Record<string, Record<number, string>> = Object.fromEntries(emails.map((e) => [e, {}]));
  if (!emails.length) return out;
  const { data, error } = await sql.rows<{ email: string; day: number; watched_at: string }>`
    select email, day, watched_at from course.course_day_watches
     where company_id = ${companyId}::uuid and course = ${AI_ENGINEERING_COURSE} and email = any(${emails as string[]}::text[])
  `;
  if (error) return error.code === NO_TABLE ? out : null;
  for (const r of data ?? []) (out[r.email] ??= {})[r.day] = r.watched_at;
  return out;
}
