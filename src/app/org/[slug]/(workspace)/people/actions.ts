"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { logCompany } from "@/lib/company/audit";
import { adminFor } from "@/lib/company/auth";
import { RESEND_LIMITS, type CompanyBrand } from "@/lib/company/brand";
import { loadCompanyBrand, sendCompanyInvite } from "@/lib/company/invite";
import { sameRecipients } from "@/lib/company/assign-rules";
import { grantedRoles, MAX_CSV_BYTES, planAdd, readPeopleCsv, removeBlocked, rolesBlocked, tidyName, type AddRole, type PlannedPerson, type RowError } from "@/lib/company/people";
import { activeAdminCount, insertPeople, loadAddContext, loadPerson, removePersonRow, setMemberRoles } from "@/lib/company/people-data";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";

export type PeopleResult =
  | { ok: true; message: string }
  | { ok: false; message: string; errors?: RowError[] };

/** What an uploaded file would do, before anyone is added. */
export interface UploadPreview {
  add: { line: number; email: string; name: string | null; team: string | null; returning: boolean }[];
  /** Already in the company: left as they are. */
  skipped: { line: number; email: string }[];
  seats: number;
  activeMembers: number;
}
export type UploadPreviewResult = { ok: true; preview: UploadPreview } | { ok: false; message: string; errors?: RowError[] };

const NOT_ALLOWED: { ok: false; message: string } = { ok: false, message: "Only your company's admin can do this. Try signing in again." };
const UNAVAILABLE: { ok: false; message: string } = { ok: false, message: "That didn't work just now. Please try again in a minute." };

/**
 * Plans, then adds everyone in one statement, then emails them after the
 * response. A CSV leaves people already here as they are, and is added only
 * if it would add exactly the people its preview showed (`expected`).
 */
async function addPlanned(slug: string, people: Parameters<typeof planAdd>[0], via: "form" | "csv", expected?: string[]): Promise<PeopleResult> {
  const hr = await adminFor(slug);
  if (!hr) return NOT_ALLOWED;
  const sql = db();
  if (!sql) return UNAVAILABLE;

  const emails = people.map((p) => normaliseEmail(p.email)).filter((e): e is string => e !== null);
  const ctx = await loadAddContext(sql, hr.companyId, emails);
  if (!ctx) return UNAVAILABLE;
  const plan = planAdd(people, ctx, { skipExisting: via === "csv" });
  if (!plan.ok) {
    return {
      ok: false,
      message: people.length === 1 ? plan.errors[0].message : `Nobody was added. Fix ${plan.errors.length === 1 ? "this problem" : `these ${plan.errors.length} problems`} and upload the file again.`,
      errors: people.length === 1 ? undefined : plan.errors,
    };
  }

  if (via === "csv") {
    if (!plan.add.length) return { ok: false, message: "Everyone in this file is already in your company. Nobody to add." };
    if (!expected || !sameRecipients(plan.add.map((p) => p.email), expected)) {
      return { ok: false, message: "Nobody was added: the file or your people changed since you checked it. Check the file again." };
    }
  }

  const added = await insertPeople(sql, hr.companyId, plan.add, hr.email);
  if (added === null) return UNAVAILABLE;
  if (added !== plan.add.length) {
    // The guard inside the insert said no: something changed since planning.
    return { ok: false, message: "Nobody was added: seats or people changed meanwhile. Reload the page and try again." };
  }

  invite(plan.add, hr.companyId, hr.companyName);
  // One entry for a form add, with the address; for a CSV only the counts, never the list.
  await (via === "form"
    ? logCompany(hr, "company.person_add", { email: plan.add[0].email, role: plan.add[0].role, returning: !!plan.add[0].returning })
    : logCompany(hr, "company.people_import", { added: added, returning: plan.add.filter((p) => p.returning).length, admins_added: plan.add.filter((p) => p.role === "admin").length }));
  revalidatePath(`/org/${slug}/people`);
  revalidatePath(`/org/${slug}/teams`);
  const back = plan.add.filter((p) => p.returning).length;
  return {
    ok: true,
    message: added === 1
      ? `${plan.add[0].email} ${back ? "is back in" : "was added to"} your company and will get a welcome email to set up their account.`
      : `${added} people were added${back ? ` (${back} of them returning)` : ""}. Each will get a welcome email to set up their account.`,
  };
}

/** Invites go out after the response, so a big upload doesn't wait on the mailer. */
function invite(people: PlannedPerson[], companyId: string, companyName: string) {
  after(async () => {
    const company = await brandOf(companyId, companyName);
    for (const p of people) await sendCompanyInvite({ companyId, email: p.email, name: p.name, company, role: p.role });
  });
}

/** The company's look for its emails; just its name if the rest can't be read, so the invite still goes. */
async function brandOf(companyId: string, companyName: string): Promise<CompanyBrand> {
  const sql = db();
  return (sql && (await loadCompanyBrand(sql, companyId))) || { name: companyName, logoUrl: null, brandColor: null };
}

/** 1.8: one person, as an employee or another admin. More responsibilities are given afterwards. */
export async function addPerson(slug: string, form: { email: string; name: string; team: string; role: string }): Promise<PeopleResult> {
  const role: AddRole = form.role === "admin" ? "admin" : "employee";
  return addPlanned(slug, [{ line: 1, email: form.email.trim(), name: tidyName(form.name), team: form.team.trim() || null, role }], "form");
}

/** The uploaded CSV, read and checked, or why it can't be used. */
async function readUpload(formData: FormData): Promise<{ ok: true; people: ReturnType<typeof readPeopleCsv>["people"] } | { ok: false; message: string; errors?: RowError[] }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a CSV file to upload." };
  if (file.size > MAX_CSV_BYTES) return { ok: false, message: `That file is too big (${Math.ceil(file.size / 1024)} KB). Keep it under ${MAX_CSV_BYTES / 1024} KB, or about 500 people.` };
  if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") return { ok: false, message: "That isn't a CSV file. Save the sheet as CSV (comma separated) and try again." };
  const { people, errors } = readPeopleCsv(await file.text());
  if (errors.length) return { ok: false, message: "Fix the file and check it again.", errors };
  return { ok: true, people };
}

/** Step one of a CSV: who it would add, who is already here, and every problem by line. Nothing is written. */
export async function previewUpload(slug: string, formData: FormData): Promise<UploadPreviewResult> {
  const hr = await adminFor(slug);
  if (!hr) return NOT_ALLOWED;
  const read = await readUpload(formData);
  if (!read.ok) return read;
  const sql = db();
  if (!sql) return UNAVAILABLE;
  const emails = read.people.map((p) => normaliseEmail(p.email)).filter((e): e is string => e !== null);
  const ctx = await loadAddContext(sql, hr.companyId, emails);
  if (!ctx) return UNAVAILABLE;
  const plan = planAdd(read.people, ctx, { skipExisting: true });
  if (!plan.ok) return { ok: false, message: `Fix ${plan.errors.length === 1 ? "this problem" : `these ${plan.errors.length} problems`}, then check the file again.`, errors: plan.errors };
  const team = new Map(read.people.map((p) => [p.line, p.team]));
  return {
    ok: true,
    preview: {
      add: plan.add.map((p) => ({ line: p.line, email: p.email, name: p.name, team: team.get(p.line) ?? null, returning: p.returning })),
      skipped: plan.skipped,
      seats: ctx.seatCount,
      activeMembers: ctx.activeMembers,
    },
  };
}

/** Step two: adds exactly the people the preview showed, all or nobody. Uploading the same file again adds nobody twice. */
export async function uploadPeople(slug: string, formData: FormData, expected: string[]): Promise<PeopleResult> {
  if (!(await adminFor(slug))) return NOT_ALLOWED;
  const read = await readUpload(formData);
  if (!read.ok) return read;
  return addPlanned(slug, read.people, "csv", Array.isArray(expected) ? expected : []);
}

/**
 * 1.11: access ends at once (the access check skips removed people), the
 * seat frees up, and their row and data stay.
 */
export async function removePerson(slug: string, rawEmail: string): Promise<PeopleResult> {
  const hr = await adminFor(slug);
  if (!hr) return NOT_ALLOWED;
  const email = normaliseEmail(rawEmail);
  if (!email) return { ok: false, message: "That person isn't in your company." };
  const sql = db();
  if (!sql) return UNAVAILABLE;

  const [target, adminCount] = await Promise.all([loadPerson(sql, hr.companyId, email), activeAdminCount(sql, hr.companyId)]);
  if (target === undefined || adminCount === null) return UNAVAILABLE;
  const blocked = removeBlocked({ actorEmail: hr.email, target, activeAdmins: adminCount });
  if (blocked) return { ok: false, message: blocked };

  const removed = await removePersonRow(sql, hr.companyId, email, hr.email);
  if (removed === null) return UNAVAILABLE;
  if (!removed) return { ok: false, message: "That couldn't be done: something changed meanwhile. Reload and try again." };

  await logCompany(hr, "company.person_remove", { email, had_roles: target?.roles });
  revalidatePath(`/org/${slug}/people`);
  revalidatePath(`/org/${slug}/teams`);
  return { ok: true, message: `${email} was removed. Their access has ended and their seat is free.` };
}

/**
 * Sends someone's invite again, for when the first one went to spam or got
 * deleted. Active people only. Limited per person and per HR person, so the
 * button can't be used to flood an inbox.
 */
export async function resendInvite(slug: string, rawEmail: string): Promise<PeopleResult> {
  const hr = await adminFor(slug);
  if (!hr) return NOT_ALLOWED;
  const email = normaliseEmail(rawEmail);
  if (!email) return { ok: false, message: "That person isn't in your company." };
  const sql = db();
  if (!sql) return UNAVAILABLE;

  const target = await loadPerson(sql, hr.companyId, email);
  if (target === undefined) return UNAVAILABLE;
  if (!target || target.removed) return { ok: false, message: "That person isn't in your company." };

  const perPerson = await checkRateLimit("company_invite_resend", { ...RESEND_LIMITS.perPerson, identity: `${hr.companyId}:${email}` });
  if (!perPerson.allowed) return { ok: false, message: `An invite was just sent to ${email}. Wait ${RESEND_LIMITS.perPerson.windowMinutes} minutes before sending another.` };
  const perHr = await checkRateLimit("company_invite_resend_hr", { ...RESEND_LIMITS.perHr, identity: hr.email });
  if (!perHr.allowed) return { ok: false, message: "You've resent a lot of invites in the last hour. Please try again later." };

  const sent = await sendCompanyInvite({
    companyId: hr.companyId, email, name: target.name, role: target.roles.includes("admin") ? "admin" : "employee", resend: true,
    company: await brandOf(hr.companyId, hr.companyName),
  });
  await logCompany(hr, "company.invite_resend", { email, delivered: sent });
  return sent
    ? { ok: true, message: `The invite was sent to ${email} again.` }
    : { ok: false, message: `The invite to ${email} couldn't be sent just now. Please try again in a few minutes.` };
}

/**
 * Sets what someone does in the company: any of admin, company head,
 * recruiter, reviewer and employee (a team's lead is chosen on the Teams
 * page). Everyone keeps at least one; the last admin, and the admin making
 * the change, stay admins.
 */
export async function updateRoles(slug: string, rawEmail: string, rawRoles: unknown): Promise<PeopleResult> {
  const hr = await adminFor(slug);
  if (!hr) return NOT_ALLOWED;
  const email = normaliseEmail(rawEmail);
  const roles = grantedRoles(rawRoles);
  if (!email || !roles) return { ok: false, message: "Choose a person and what they do." };
  const sql = db();
  if (!sql) return UNAVAILABLE;

  const [target, adminCount] = await Promise.all([loadPerson(sql, hr.companyId, email), activeAdminCount(sql, hr.companyId)]);
  if (target === undefined || adminCount === null) return UNAVAILABLE;
  const blocked = rolesBlocked({ actorEmail: hr.email, target, next: roles, activeAdmins: adminCount });
  if (blocked) return { ok: false, message: blocked };

  const saved = await setMemberRoles(sql, hr.companyId, email, roles, hr.email);
  if (saved === null) return UNAVAILABLE;
  if (!saved) return { ok: false, message: "That couldn't be done: something changed meanwhile. Reload and try again." };
  const before = target!.roles.filter((r) => r !== "team_lead");
  await logCompany(hr, "company.roles_set", {
    email,
    added: roles.filter((r) => !before.includes(r)),
    ended: before.filter((r) => !(roles as readonly string[]).includes(r)),
  });
  revalidatePath(`/org/${slug}/people`);
  return { ok: true, message: `Saved what ${email} does in your company.` };
}
