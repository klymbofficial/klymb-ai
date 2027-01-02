import "server-only";
import { site } from "@/data/config";
import { getTrack } from "@/data/tracks";
import { formatMinor } from "@/lib/pricing";
import { db } from "@/lib/db/client";
import { paysFirst } from "@/lib/day-lock";
import { analystOffer } from "@/data/legal";
import { ANALYST_COURSE } from "@/lib/analyst-course";
import { MAIL_SUPPORT, analystReceiptEmail, mailReady, sdReceiptEmail, sendMail, subscriptionReceiptEmail, thankYouEmail, vibeReceiptEmail } from "@/lib/mail";
import { referralFor } from "@/lib/referrals";
import { sendGroupEmailOnce } from "@/lib/sd-community";
import { SD_COURSE } from "@/lib/sd-offer";
import { SUBSCRIPTION, subscriptionRefund } from "@/lib/subscription";
import { VIBE_COURSE, VIBE_PATH } from "@/lib/vibe-course";

/**
 * Sends the thank-you email for one paid order, at most once.
 *
 * The row is claimed by setting receipt_sent_at from null in one UPDATE, so
 * two callers (a retried verify, a later webhook) can never both send. If the
 * send then fails, the claim is released so a later call can try again.
 */
export async function sendReceiptOnce(orderId: string, opts: { name?: string } = {}) {
  const sql = db();
  if (!sql || !mailReady()) return;

  const { data: pay } = await sql.row<{
    id: string; email: string; track: string; amount: number; currency: string;
    razorpay_payment_id: string | null; cohort_start: string;
  }>`
    update course.payments set receipt_sent_at = ${new Date().toISOString()}
     where razorpay_order_id = ${orderId} and status = 'paid' and receipt_sent_at is null
    returning id, email, track, amount, currency, razorpay_payment_id, cohort_start
  `;
  if (!pay) return;

  const sd = pay.track === SD_COURSE;
  const analyst = pay.track === ANALYST_COURSE;
  const sub = pay.track === SUBSCRIPTION;
  // Bought after a Google sign-in, with no form: there is no saved name to greet them by.
  const vibe = pay.track === VIBE_COURSE;
  const { data: reg } = vibe
    ? { data: null }
    : sd
    ? await sql.row<{ name: string }>`select name from course.sd_preregistrations where email = ${pay.email}`
    : analyst || sub
    ? await sql.row<{ name: string }>`select name from course.course_registrations where email = ${pay.email} and course = ${pay.track}`
    : await sql.row<{ name: string }>`
        select name from course.registrations
         where email = ${pay.email} and cohort_start = ${pay.cohort_start}
      `;

  // A payment added by hand has no checkout form behind it, so the admin's typed name stands in.
  const fullName = opts.name?.trim() || reg?.name || null;
  const details = {
    name: fullName?.split(" ")[0] || "there",
    amount: formatMinor(pay.amount, pay.currency),
    paymentId: pay.razorpay_payment_id ?? orderId,
    siteUrl: site.url,
    supportEmail: MAIL_SUPPORT,
  };
  const referral = sd ? await referralFor(pay.email) : null;
  const mail = sd
    ? sdReceiptEmail({ ...details, referral: referral?.state === "open" ? referral : null })
    : sub
    ? subscriptionReceiptEmail({ ...details, refund: subscriptionRefund.headline })
    : vibe
    ? vibeReceiptEmail({ ...details, path: VIBE_PATH })
    : analyst
    ? analystReceiptEmail({ ...details, promise: analystOffer.promise, finishing: analystOffer.finishing, notAJob: analystOffer.notAJob, refund: analystOffer.refund })
    : thankYouEmail({ ...details, trackName: getTrack(pay.track)?.name ?? pay.track, refund: !paysFirst(pay.track) });

  const sent = await sendMail({
    to: { email: pay.email, name: fullName ?? undefined },
    ...mail,
    kind: sd ? "sd.receipt" : analyst ? "analyst.receipt" : sub ? "subscription.receipt" : vibe ? "vibe.receipt" : "payment.receipt",
    // The order: a retry after a failed send is the same mail, so ABT-Mailer sends it once.
    idempotencyKey: orderId,
  });
  // A suppressed address (hard bounce) won't take it on a retry either, so the claim stays.
  if (!sent.ok && !sent.skipped) {
    console.error("thank-you email failed:", orderId, sent.reason);
    await sql.run`update course.payments set receipt_sent_at = null where id = ${pay.id}`;
  }

  // A System Design buyer also gets the learners' WhatsApp group, in its own email, once.
  if (sd) {
    const group = await sendGroupEmailOnce(sql, pay.email, fullName);
    if (group === "failed") console.error("whatsapp group email failed:", orderId);
  }
}
