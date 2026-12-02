"use server";

import { currentEmail } from "@/auth";
import { upcomingSlugs } from "@/data/upcoming-courses";
import { db } from "@/lib/db/client";
import { checkRateLimit } from "@/lib/rate-limit";

export type ReminderResult = { ok: true; email: string } | { ok: false; message: string; needEmail?: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FAIL = "We couldn't save that just now. Please try again in a minute.";

/**
 * "Remind me" on an upcoming course in the library's climb. A signed-in
 * learner is saved by their verified email; a visitor types one. Asking twice
 * is fine. Throttled per network address, and a honeypot catches bots.
 */
export async function remindMe(slug: string, typedEmail?: string, honeypot?: string): Promise<ReminderResult> {
  if (honeypot) return { ok: true, email: "" };
  if (!upcomingSlugs.has(slug)) return { ok: false, message: "That course isn't on the calendar." };

  const signedIn = await currentEmail();
  const email = (signedIn ?? (typeof typedEmail === "string" ? typedEmail : "")).trim().toLowerCase().slice(0, 200);
  if (!email) return { ok: false, needEmail: true, message: "Enter your email." };
  if (!EMAIL.test(email)) return { ok: false, needEmail: true, message: "Enter an email like you@example.com." };

  const limit = await checkRateLimit("course-reminder", { limit: 12, windowMinutes: 10 });
  if (!limit.allowed) return { ok: false, message: "Too many tries from this network. Wait a few minutes." };

  const sql = db();
  if (!sql) return { ok: false, message: FAIL };
  const { error } = await sql.run`
    insert into course.course_reminders (email, course_slug)
    values (${email}, ${slug})
    on conflict do nothing
  `;
  if (error) {
    console.error("course reminder save failed:", error.code, error.message);
    return { ok: false, message: FAIL };
  }
  return { ok: true, email };
}

/** The upcoming courses this signed-in learner asked to be reminded of. Empty for visitors. */
export async function myReminders(): Promise<string[]> {
  const email = await currentEmail();
  const sql = db();
  if (!email || !sql) return [];
  const { data } = await sql.rows<{ course_slug: string }>`
    select course_slug from course.course_reminders where email = ${email}
  `;
  return (data ?? []).map((r) => r.course_slug);
}
