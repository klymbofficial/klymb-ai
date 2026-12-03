"use server";

import { db } from "@/lib/db/client";
import { getLearnerState } from "@/lib/learner/data";
import { normaliseLinkedinSlug } from "@/lib/learner/evidence";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyAccessToken } from "@/lib/msg91";
import { PHONE_OTP_REQUIRED } from "@/lib/phone-otp";
import { INDIA_DIAL, phoneOf } from "@/lib/sd-offer";

/**
 * The Claude bootcamp's welcome steps, each saved as it is answered so a
 * learner who closes the tab picks up where they left off. Every write is to
 * the signed-in learner's own Claude row, found from their session.
 */
export type WelcomeResult = { ok: true } | { ok: false; error: string };

const TRACK = "claude";
const failed = (error: string): WelcomeResult => ({ ok: false, error });

/** Their Claude row, within a per-learner rate limit; or why not. */
async function claudeLearner() {
  const state = await getLearnerState(TRACK);
  if (state.state !== "enrolled") return { error: "You're not enrolled on the Claude bootcamp. Refresh and sign in again." };
  const limit = await checkRateLimit("claude_welcome", { limit: 30, windowMinutes: 60, identity: state.learner.id });
  if (!limit.allowed) return { error: "Too many tries in the last hour. Try again shortly." };
  const sql = db();
  if (!sql) return { error: "That couldn't be saved right now. Try again." };
  return { error: null, sql, learner: state.learner, submissions: state.submissions };
}

/**
 * Step 1: their phone, as +<country code><number>. Required.
 *
 * While the code step is on (lib/phone-otp.ts), an Indian number is saved
 * only with a code checked by MSG91 (`accessToken` from the OTP widget), and
 * then counts as verified. Otherwise numbers are saved as typed.
 */
export async function saveWelcomePhone(dial: string, number: string, accessToken?: string): Promise<WelcomeResult> {
  const phone = phoneOf(dial, number);
  if (!phone) return failed("That number doesn't look right. Check it and try again.");
  // Off for now (lib/phone-otp.ts): every number is saved as typed.
  const india = PHONE_OTP_REQUIRED && phone.startsWith(`+${INDIA_DIAL}`);

  if (india) {
    if (typeof accessToken !== "string" || !accessToken || accessToken.length > 4000) return failed("Enter the code we sent to your phone.");
    const checked = await verifyAccessToken(accessToken);
    if (!checked.ok) return failed(checked.message);
    // The code was for this number, not another one typed in a second tab.
    if (checked.mobile && checked.mobile !== phone.slice(1)) return failed("That code was for a different number. Send a new one.");
  }

  const me = await claudeLearner();
  if (me.error !== null) return failed(me.error);
  const { error } = await me.sql.run`
    update course.learners
       set phone = ${phone},
           phone_verified_at = case when ${india}::boolean then now() else null end
     where id = ${me.learner.id}
  `;
  if (error) {
    console.error("welcome phone save failed:", error.code, error.message);
    return failed("That couldn't be saved right now. Try again.");
  }
  return { ok: true };
}

/** Step 2: their LinkedIn, optional. Blank keeps whatever is there. */
export async function saveWelcomeLinkedin(value: string): Promise<WelcomeResult> {
  if (!String(value ?? "").trim()) return { ok: true };
  const slug = normaliseLinkedinSlug(String(value));
  if (!slug) return failed("That doesn't look like a LinkedIn profile. Paste linkedin.com/in/yourname, or skip.");
  const me = await claudeLearner();
  if (me.error !== null) return failed(me.error);
  // As on the day pages: once work is in, the LinkedIn it was checked against stays put.
  const old = me.learner.linkedin_slug;
  if (old && old !== slug && me.submissions.length > 0) {
    return failed("Your LinkedIn is locked once you've submitted work. Skip this step, or ask the team to change it.");
  }
  const { error } = await me.sql.run`
    update course.learners
       set linkedin_slug = ${slug}, linkedin_url = ${`https://www.linkedin.com/in/${slug}`}
     where id = ${me.learner.id}
  `;
  if (error) {
    console.error("welcome linkedin save failed:", error.code, error.message);
    return failed("That couldn't be saved right now. Try again.");
  }
  return { ok: true };
}

/** Step 3: done. `joined` when they pressed Join on the WhatsApp group; false for "I'll join later". */
export async function finishWelcome(joined: boolean): Promise<WelcomeResult> {
  const me = await claudeLearner();
  if (me.error !== null) return failed(me.error);
  const { data, error } = await me.sql.rows<{ id: string }>`
    update course.learners
       set details_done_at = coalesce(details_done_at, now()),
           whatsapp_joined_at = case when ${joined === true}::boolean then coalesce(whatsapp_joined_at, now()) else whatsapp_joined_at end
     where id = ${me.learner.id}
       and phone is not null and (${!PHONE_OTP_REQUIRED}::boolean or phone not like '+91%' or phone_verified_at is not null)
     returning id
  `;
  if (error) {
    console.error("welcome finish failed:", error.code, error.message);
    return failed("That couldn't be saved right now. Try again.");
  }
  // No phone yet, or an Indian one not verified (an old tab): back to the first step.
  if (!data?.length) return failed("Add your phone number first.");
  return { ok: true };
}
