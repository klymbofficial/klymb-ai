import "server-only";
import { db } from "@/lib/db/client";
import type { DayCheckResult } from "@/lib/github/day-rules";
import { summariseChecks, type CheckRow, type CheckTrigger, type DayStatusMap } from "@/lib/github/status";

/**
 * The GitHub tables (0123): which repo each company member linked for a
 * course, and every check of their days.
 *
 * Reads answer null on a database error and an empty value when 0123 hasn't
 * run here yet (42P01), so a page can say "not linked" rather than fail.
 * Writes answer false/null on any error; the callers log.
 */

const UNDEFINED_TABLE = "42P01";

export interface GithubLink {
  id: string;
  companyId: string;
  email: string;
  course: string;
  installationId: number;
  repoId: number;
  repoFullName: string;
  linkedAt: string;
}

interface LinkRow {
  id: string;
  company_id: string;
  email: string;
  course: string;
  installation_id: number;
  repo_id: number;
  repo_full_name: string;
  linked_at: string;
}

const toLink = (r: LinkRow): GithubLink => ({
  id: r.id,
  companyId: r.company_id,
  email: r.email,
  course: r.course,
  installationId: Number(r.installation_id),
  repoId: Number(r.repo_id),
  repoFullName: r.repo_full_name,
  linkedAt: r.linked_at,
});

export interface LinkInput {
  companyId: string;
  email: string;
  course: string;
  installationId: number;
  repoId: number;
  repoFullName: string;
}

/**
 * Links a repo for this person and course, replacing any earlier live link.
 * Linking the repo that is already linked keeps the link as it is (just
 * refreshing its installation and name). Null on error.
 */
export async function linkRepo(input: LinkInput): Promise<GithubLink | null> {
  const sql = db();
  if (!sql) return null;
  const same = await sql.row<LinkRow>`
    update course.github_links
       set installation_id = ${input.installationId}, repo_full_name = ${input.repoFullName}
     where company_id = ${input.companyId} and email = ${input.email} and course = ${input.course}
       and repo_id = ${input.repoId} and unlinked_at is null
    returning id, company_id, email, course, installation_id, repo_id, repo_full_name, linked_at
  `;
  if (same.error) return null;
  if (same.data) return toLink(same.data);

  const old = await sql.run`
    update course.github_links set unlinked_at = now()
     where company_id = ${input.companyId} and email = ${input.email} and course = ${input.course} and unlinked_at is null
  `;
  if (old.error) return null;
  const created = await sql.row<LinkRow>`
    insert into course.github_links (company_id, email, course, installation_id, repo_id, repo_full_name)
    values (${input.companyId}, ${input.email}, ${input.course}, ${input.installationId}, ${input.repoId}, ${input.repoFullName})
    returning id, company_id, email, course, installation_id, repo_id, repo_full_name, linked_at
  `;
  return created.data ? toLink(created.data) : null;
}

/** Ends this person's live link for the course. False on error. */
export async function unlinkRepo(companyId: string, email: string, course: string): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const { error } = await sql.run`
    update course.github_links set unlinked_at = now()
     where company_id = ${companyId} and email = ${email} and course = ${course} and unlinked_at is null
  `;
  return !error || error.code === UNDEFINED_TABLE;
}

/**
 * Ends every live link made through an installation, or only those to the
 * given repos: the app was uninstalled, or repos were taken away from it.
 * The number of links ended, or null on error.
 */
export async function unlinkInstallation(installationId: number, repoIds?: readonly number[]): Promise<number | null> {
  const sql = db();
  if (!sql) return null;
  const result = repoIds
    ? await sql.run`
        update course.github_links set unlinked_at = now()
         where installation_id = ${installationId} and repo_id = any(${repoIds.map(Number)}::bigint[]) and unlinked_at is null
      `
    : await sql.run`
        update course.github_links set unlinked_at = now()
         where installation_id = ${installationId} and unlinked_at is null
      `;
  if (result.error) return result.error.code === UNDEFINED_TABLE ? 0 : null;
  return result.data ?? 0;
}

/** This person's live link for the course; null when none, undefined on error. */
export async function currentLink(companyId: string, email: string, course: string): Promise<GithubLink | null | undefined> {
  const sql = db();
  if (!sql) return undefined;
  const { data, error } = await sql.row<LinkRow>`
    select id, company_id, email, course, installation_id, repo_id, repo_full_name, linked_at
      from course.github_links
     where company_id = ${companyId} and email = ${email} and course = ${course} and unlinked_at is null
  `;
  if (error) return error.code === UNDEFINED_TABLE ? null : undefined;
  return data ? toLink(data) : null;
}

/** Every live link to a repo (normally one). Empty on error. */
export async function linksForRepo(repoId: number): Promise<GithubLink[]> {
  const sql = db();
  if (!sql) return [];
  const { data } = await sql.rows<LinkRow>`
    select id, company_id, email, course, installation_id, repo_id, repo_full_name, linked_at
      from course.github_links
     where repo_id = ${repoId} and unlinked_at is null
  `;
  return (data ?? []).map(toLink);
}

export interface CheckInput {
  link: GithubLink;
  day: number;
  commitSha: string;
  trigger: CheckTrigger;
  result: DayCheckResult;
}

/**
 * Stores one check. A second check of the same day at the same commit through
 * the same link (a redelivered webhook) is ignored. False on error.
 */
export async function recordCheck(input: CheckInput): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const { link } = input;
  const { error } = await sql.run`
    insert into course.course_day_checks (link_id, company_id, email, course, day, commit_sha, trigger, passed, results)
    values (${link.id}, ${link.companyId}, ${link.email}, ${link.course}, ${input.day}, ${input.commitSha}, ${input.trigger},
            ${input.result.passed}, ${JSON.stringify(input.result.results)}::jsonb)
    on conflict (link_id, day, commit_sha) do nothing
  `;
  return !error;
}

/** Where each day of the course stands for this person. Null on error. */
export async function dayStatus(companyId: string, email: string, course: string): Promise<DayStatusMap | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.rows<CheckRow>`
    select day, passed, results, commit_sha, checked_at, trigger
      from course.course_day_checks
     where company_id = ${companyId} and email = ${email} and course = ${course}
     order by checked_at
  `;
  if (error) return error.code === UNDEFINED_TABLE ? {} : null;
  return summariseChecks(data ?? []);
}

/**
 * The same for several people at once, for an admin table: email → days.
 * Everyone asked about is in the answer, with {} when they have no checks.
 * Null on error.
 */
export async function dayStatusForPeople(companyId: string, emails: readonly string[], course: string): Promise<Record<string, DayStatusMap> | null> {
  const out: Record<string, DayStatusMap> = Object.fromEntries(emails.map((e) => [e, {}]));
  if (emails.length === 0) return out;
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.rows<CheckRow & { email: string }>`
    select email, day, passed, results, commit_sha, checked_at, trigger
      from course.course_day_checks
     where company_id = ${companyId} and course = ${course} and email = any(${[...emails]}::text[])
     order by checked_at
  `;
  if (error) return error.code === UNDEFINED_TABLE ? out : null;
  const byEmail = new Map<string, CheckRow[]>();
  for (const row of data ?? []) {
    const list = byEmail.get(row.email) ?? [];
    list.push(row);
    byEmail.set(row.email, list);
  }
  for (const [email, rows] of byEmail) out[email] = summariseChecks(rows);
  return out;
}
