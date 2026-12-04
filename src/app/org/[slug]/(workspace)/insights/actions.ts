"use server";

import { adminFor } from "@/lib/company/auth";
import { logCompany } from "@/lib/company/audit";
import { loadTimeline } from "@/lib/company/insights-data";
import type { TimelineEvent } from "@/lib/company/journey";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";

export type AutoEmail = "auto_invite_reminders" | "weekly_summary";

/** One person's history, for the Team page drawer. Admins of this company only. */
export async function personTimeline(slug: string, rawEmail: string): Promise<{ ok: true; events: TimelineEvent[] } | { ok: false; message: string }> {
  const hr = await adminFor(slug);
  if (!hr) return { ok: false, message: "Only company admins can see this." };
  const email = normaliseEmail(rawEmail);
  const sql = db();
  if (!email || !sql) return { ok: false, message: "This can't be loaded right now." };
  const events = await loadTimeline(sql, hr.companyId, email);
  if (events === undefined) return { ok: false, message: "That person isn't in your company." };
  if (!events) return { ok: false, message: "This can't be loaded right now." };
  return { ok: true, events };
}

/** Switches one of the two automatic emails on or off for the whole company. */
export async function setAutoEmail(slug: string, which: unknown, on: unknown): Promise<{ ok: boolean; message: string }> {
  const hr = await adminFor(slug);
  if (!hr) return { ok: false, message: "Only company admins can change this." };
  if ((which !== "auto_invite_reminders" && which !== "weekly_summary") || typeof on !== "boolean") return { ok: false, message: "That setting isn't known." };
  const sql = db();
  if (!sql) return { ok: false, message: "This can't be saved right now." };
  // Two statements, not one with a column name from the request: the column is written into each.
  const { error } = which === "auto_invite_reminders"
    ? await sql.run`update course.companies set auto_invite_reminders = ${on} where id = ${hr.companyId}::uuid`
    : await sql.run`update course.companies set weekly_summary = ${on} where id = ${hr.companyId}::uuid`;
  if (error) return { ok: false, message: "This can't be saved right now." };
  await logCompany(hr, "company.auto_emails_set", { setting: which, on });
  // No revalidatePath: the switch already shows the new state, and a page
  // refresh racing a quick navigation away is not worth the risk.
  return { ok: true, message: on ? "Turned on." : "Turned off." };
}
