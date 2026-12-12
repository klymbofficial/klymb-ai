"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireCompany } from "@/lib/company/auth";
import { markDayWatched, myAiEngAssignment } from "@/lib/company/ai-eng-data";
import { aiEngDay } from "@/data/ai-engineering/course";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";
import { githubConfigured, installationToken, latestCommit } from "@/lib/github/app";
import { linkChosenRepo } from "@/lib/github/connect";
import { currentLink, unlinkRepo } from "@/lib/github/links";
import { rulesFor } from "@/lib/github/registry";
import { verifyLinkAtCommit } from "@/lib/github/verify";

/**
 * What a learner does with their GitHub repo for AI Engineering for
 * Beginners (user, 12 Dec): check their latest push again, pick a repo when
 * they gave the app several, or stop using a repo. Each reads the signed-in
 * member; the slug only picks the company.
 */

const home = (slug: string) => `/org/${slug}/learning/${AI_ENGINEERING_COURSE}`;

async function assignedMember(slug: string) {
  const member = await requireCompany(slug);
  const sql = db();
  const mine = sql ? await myAiEngAssignment(sql, member) : undefined;
  return mine ? member : null;
}

/** Checks the newest commit on the repo's default branch, for when a push didn't arrive or they fixed something. */
export async function checkAgain(slug: string, backToDay?: number): Promise<void> {
  const member = await assignedMember(slug);
  if (!member) redirect(home(slug));
  // Back to the day they pressed it on; only a real day, never a path from the form.
  const to = backToDay && aiEngDay(backToDay) ? `${home(member.companySlug)}/days/${backToDay}` : home(member.companySlug);
  const link = githubConfigured() ? await currentLink(member.companyId, member.email, AI_ENGINEERING_COURSE) : null;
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
export async function pickRepo(slug: string, form: FormData): Promise<void> {
  await requireCompany(slug);
  const out = await linkChosenRepo(form.get("state"), Number(form.get("installation")), Number(form.get("repo")));
  if (out.kind === "error") redirect(`${home(slug)}?github=error&reason=${out.reason}`);
  revalidatePath(home(slug), "layout");
  redirect(`${home(slug)}?github=linked`);
}

/** Stops using this repo. Days already complete stay complete. */
export async function disconnectRepo(slug: string): Promise<void> {
  const member = await assignedMember(slug);
  if (!member) redirect(home(slug));
  await unlinkRepo(member.companyId, member.email, AI_ENGINEERING_COURSE);
  revalidatePath(home(member.companySlug), "layout");
  redirect(`${home(member.companySlug)}?github=disconnected`);
}

/**
 * The day's video was watched to the end, or nearly (user, 12 Dec: watch,
 * then push). Recorded once; the day is complete when this and a passed
 * GitHub check are both there. Returns whether it was saved.
 */
export async function markWatched(slug: string, day: number): Promise<boolean> {
  if (!Number.isInteger(day) || !aiEngDay(day)) return false;
  const member = await assignedMember(slug);
  const sql = db();
  if (!member || !sql) return false;
  const ok = await markDayWatched(sql, member, day);
  if (ok) revalidatePath(home(member.companySlug), "layout");
  return ok;
}
