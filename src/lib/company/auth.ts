import "server-only";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { cache } from "react";
import { auth, companyEmailFrom } from "@/auth";
import { allowCompany, hasRole, isAdmin, resolveMember, resolveMemberships, viewOf, type CompanyMember, type CompanyRole } from "@/lib/company/access";
import type { AssignScope } from "@/lib/company/assign-rules";
import { membershipsLookup, workspaceLookup } from "@/lib/company/lookup";
import { sessionCutoff } from "@/lib/company/settings-data";
import { sessionAllowed } from "@/lib/company/settings-rules";
import { hasCompanyAssignment } from "@/lib/access";
import { recordVisit } from "@/lib/company/activity-store";
import { db } from "@/lib/db/client";

/**
 * Data Access Layer for company pages: every company read goes through here.
 *
 * The company and role come from company_members on each request, looked up
 * by the signed-in email (Google-verified, or proven by a sign-in code; see
 * companyEmailFrom): never from the login token and never from the URL, so
 * removing a row takes effect immediately.
 *
 * Fails closed: no database, a query error or no row all mean no access.
 * (The opposite of hasPaid in src/lib/access.ts, which fails open so an
 * outage never locks out a paying learner. Here an outage must never show
 * one company's data to another.)
 *
 * Anything a viewer may not see is a 404, not a 403, so a URL can't be used
 * to find out which companies exist.
 *
 * This file only joins tested pieces together: companyEmailFrom
 * (tests/auth-identity.test.ts), resolveMember and allowCompany
 * (tests/company-access.test.ts) and memberLookup
 * (tests/company-access-db.test.ts).
 *
 * `cache` memoises it for one request only, as with getAdmin.
 *
 * getMemberships is every workspace the person belongs to, for where none
 * is named (/org, the sign-in page). Pages under /org/[slug] use
 * getWorkspaceMember, which resolves the workspace from the requested link.
 */
/**
 * The signed-in company email, unless "Log out from other sessions" has since
 * signed this session out (0098). Fails closed when the cut-off can't be read.
 */
const companyEmail = cache(async (): Promise<string | null> => {
  const session = await auth();
  const email = companyEmailFrom(session);
  const sql = db();
  if (!email || !sql) return null;
  const cutoff = await sessionCutoff(sql, email);
  if (cutoff === undefined) return null;
  return sessionAllowed(cutoff, { sid: session?.user?.sid, authAt: session?.user?.authAt }) ? email : null;
});

/**
 * The signed-in company email, when that person's company assigned them this
 * course (user, 26 Nov): a workspace sign-in by code or password opens a
 * company-assigned course too, with no second Google sign-in. Their own
 * purchases still need Google (verifiedEmailFrom). Null otherwise.
 */
export async function companyCourseEmail(course: string): Promise<string | null> {
  const email = await companyEmail();
  const sql = db();
  if (!email || !sql) return null;
  return (await hasCompanyAssignment(sql, email, course)) ? email : null;
}

export const getMemberships = cache(async (): Promise<CompanyMember[]> => {
  const sql = db();
  if (!sql) return [];
  return resolveMemberships(await companyEmail(), membershipsLookup(sql));
});

/** Someone who assigns courses in a workspace (its admin, head or a team lead), so may preview one before giving it (user, 21 and 22 Dec). */
export const previewsCourses = async (): Promise<boolean> => (await getMemberships()).some((m) => viewOf(m) !== "self");

/** The signed-in person's membership of the workspace this slug names, or null. */
export const getWorkspaceMember = cache(async (slug: string): Promise<CompanyMember | null> => {
  const sql = db();
  if (!sql) return null;
  return resolveMember(await companyEmail(), workspaceLookup(sql, slug));
});

/**
 * Use at the top of every /org/[slug] page, layout, action and route. The
 * slug only picks the company; access still comes from the login.
 */
export async function requireCompany(slug: string, roles?: readonly CompanyRole[]): Promise<CompanyMember> {
  const member = await getWorkspaceMember(slug);
  if (!allowCompany(member, slug, roles)) notFound();
  // That they were here today, for Insights (0119). After the response, and
  // at most one write per person every few minutes, so it never slows a page.
  const sql = db();
  if (sql) after(() => recordVisit(sql, member.companyId, member.email));
  return member;
}

/**
 * For server actions on admin pages: the signed-in admin of this company, or
 * null. Actions answer null with an error message rather than a 404.
 */
export async function adminFor(slug: unknown): Promise<CompanyMember | null> {
  if (typeof slug !== "string") return null;
  const member = await getWorkspaceMember(slug);
  return allowCompany(member, slug) && isAdmin(member) ? member : null;
}

/**
 * Who may assign learning in this workspace, and to whom: an admin to anyone
 * in the company, a team lead to people on their own team. Null for anyone
 * else. The scope comes from the membership, never from a form.
 */
export async function assignerFor(slug: unknown): Promise<{ member: CompanyMember; scope: AssignScope } | null> {
  if (typeof slug !== "string") return null;
  const member = await getWorkspaceMember(slug);
  if (!allowCompany(member, slug)) return null;
  if (isAdmin(member)) return { member, scope: { kind: "company" } };
  if (hasRole(member, ["team_lead"]) && member.leadTeamId) return { member, scope: { kind: "team", teamId: member.leadTeamId } };
  return null;
}
