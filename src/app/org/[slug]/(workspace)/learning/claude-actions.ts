"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { claudeCompanyDay } from "@/data/claude-company/course";
import { requireCompany } from "@/lib/company/auth";
import { myTrustOpsAssignment } from "@/lib/company/trust-ops-data";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";
import { githubConfigured, installationToken, latestCommit } from "@/lib/github/app";
import { linkChosenRepo } from "@/lib/github/connect";
import { currentLink, unlinkRepo } from "@/lib/github/links";
import { rulesFor } from "@/lib/github/registry";
import { verifyLinkAtCommit } from "@/lib/github/verify";

/**
 * The Claude bootcamp's GitHub repo in the workspace (user, 21 Dec), as AI
 * Engineering's: check the latest push again, pick a repo when the app was
 * given several, or stop using one. Each reads the signed-in member; the slug
 * only picks the company.
 */

const home = (slug: string) => `/org/${slug}/learning/${CLAUDE_COURSE}`;

async function assignedMember(slug: string) {
  const member = await requireCompany(slug);
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member, CLAUDE_COURSE) : undefined;
  return mine ? member : null;
}

/** Checks the newest commit on the repo's default branch, for when a push didn't arrive or they fixed something. */
export async function checkClaudeAgain(slug: string, backToDay?: number): Promise<void> {
  const member = await assignedMember(slug);
  if (!member) redirect(home(slug));
  // Back to the day they pressed it on; only a real day, never a path from the form.
  const to = backToDay !== undefined && claudeCompanyDay(backToDay) ? `${home(member.companySlug)}/days/${backToDay}` : home(member.companySlug);
  const link = githubConfigured() ? await currentLink(member.companyId, member.email, CLAUDE_COURSE) : null;
  if (!link) redirect(`${to}?github=none`);
  let outcome = "checked";
  try {
    const token = await installationToken(link.installationId);
    const head = await latestCommit(token, link.repoFullName);
    if (!head) outcome = "empty";
    else if (!(await verifyLinkAtCommit(link, head.sha, "manual", rulesFor))) outcome = "error";
  } catch {
    outcome = "error";
  }
  revalidatePath(home(member.companySlug), "layout");
  redirect(`${to}?github=${outcome}`);
}

/** The repo they chose, when they gave the app more than one. */
export async function pickClaudeRepo(slug: string, form: FormData): Promise<void> {
  await requireCompany(slug);
  const out = await linkChosenRepo(form.get("state"), Number(form.get("installation")), Number(form.get("repo")));
  if (out.kind === "error") redirect(`${home(slug)}?github=error&reason=${out.reason}`);
  revalidatePath(home(slug), "layout");
  redirect(`${home(slug)}?github=linked`);
}

/** Stops using this repo. Days already complete stay complete. */
export async function disconnectClaudeRepo(slug: string): Promise<void> {
  const member = await assignedMember(slug);
  if (!member) redirect(home(slug));
  await unlinkRepo(member.companyId, member.email, CLAUDE_COURSE);
  revalidatePath(home(member.companySlug), "layout");
  redirect(`${home(member.companySlug)}?github=disconnected`);
}
