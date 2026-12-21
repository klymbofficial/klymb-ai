import "server-only";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { viewOf } from "@/lib/company/access";
import { companyCourseEmail, getMemberships } from "@/lib/company/auth";
import { getLearnerState } from "@/lib/learner/data";
import { PHONE_OTP_REQUIRED } from "@/lib/phone-otp";

/**
 * Day 0 of the Claude bootcamp (setup: the welcome video, the starter kit) is
 * open from the moment someone enrolls, before the course itself opens
 * (user, 3 Dec). This says who may have it: an admin, or anyone enrolled on
 * the Claude track. Paid or not: setting up is free.
 */
export async function claudeSetupAccess(): Promise<"admin" | "learner" | "company" | null> {
  if (await getAdmin()) return "admin";
  if (await companyClaudeAccess()) return "company";
  const state = await getLearnerState("claude");
  return state.state === "enrolled" ? "learner" : null;
}

/**
 * The bootcamp in a company's workspace (user, 21 Dec): someone their company
 * assigned it to, or anyone there who assigns courses (to preview a day before
 * giving it). Every day out is open to them, in any order, as on AI Engineering.
 */
export async function companyClaudeAccess(): Promise<boolean> {
  if (await companyCourseEmail("claude")) return true;
  return (await getMemberships()).some((m) => viewOf(m) !== "self");
}

/** The files Day 0 hands out, by the name they're asked for: object key under claude/, and the name they save as. */
export const SETUP_FILES: Record<string, { key: string; download?: string }> = {
  "klymb-claude-starter.zip": { key: "klymb-claude-starter.zip", download: "klymb-claude-starter.zip" },
  "Acme_Policy_Handbook.pdf": { key: "Acme_Policy_Handbook.pdf" },
};

/**
 * The welcome steps after enrolling on the Claude bootcamp (user, 3 Dec):
 * phone, then LinkedIn (optional), then the WhatsApp group (join or skip).
 * Day 0 and every Claude day wait until they are done.
 */
export const CLAUDE_WELCOME_PATH = "/learn/tracks/claude/welcome";
const SETUP_PATH = "/learn/tracks/claude/setup";

export type ClaudeWelcome = {
  done: boolean;
  /** Saved and, for an Indian number, verified by OTP: what the phone step needs. */
  phone: string | null;
  linkedinSlug: string | null;
};

/**
 * Where a learner stands on the welcome steps. Read on its own, not in the
 * learner row everyone loads, so a database without migrations 0117 and 0118 (a preview
 * on the shared database) only skips the steps instead of breaking the course.
 */
export async function claudeWelcomeOf(learnerId: string): Promise<ClaudeWelcome> {
  const skip: ClaudeWelcome = { done: true, phone: null, linkedinSlug: null };
  const sql = db();
  if (!sql) return skip;
  const { data, error } = await sql.rows<{ phone: string | null; phone_verified_at: string | null; linkedin_slug: string | null; details_done_at: string | null }>`
    select phone, phone_verified_at, linkedin_slug, details_done_at from course.learners where id = ${learnerId}
  `;
  const row = data?.[0];
  if (error || !row) return skip;
  // While codes are on, an Indian number without its code is asked for again.
  const phone = row.phone && (!PHONE_OTP_REQUIRED || !row.phone.startsWith("+91") || row.phone_verified_at) ? row.phone : null;
  return { done: !!row.details_done_at, phone, linkedinSlug: row.linkedin_slug };
}

/** Where to go once the steps are done: Day 0 or a Claude day, never anywhere else. */
export function welcomeNext(value: unknown): string {
  return typeof value === "string" && /^\/learn\/tracks\/claude\/(setup|day\/\d{1,2})$/.test(value) ? value : SETUP_PATH;
}

/** On Day 0 or a Claude day: sends a learner who hasn't done the welcome steps there first, then back to `here`. */
export async function requireClaudeWelcome(learnerId: string, here: string) {
  if ((await claudeWelcomeOf(learnerId)).done) return;
  redirect(`${CLAUDE_WELCOME_PATH}?next=${encodeURIComponent(welcomeNext(here))}`);
}
