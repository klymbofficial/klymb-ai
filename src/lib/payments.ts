import "server-only";
import { type Db } from "@/lib/db/client";
import { ANALYST_COURSE } from "@/lib/analyst-course";
import { SD_COURSE } from "@/lib/sd-offer";
import { SUBSCRIPTION } from "@/lib/subscription";

/**
 * Records a paid order and, when it bought a course, opens that course.
 *
 * The checkout's verify call and Razorpay's webhook both land here, in either
 * order and sometimes twice, so it is one statement and safe to repeat. The
 * status guard is what stops a replayed checkout signature turning a refund
 * back into a payment: no row comes back for a refunded order.
 */
export async function recordPaid(sql: Db, orderId: string, paymentId: string) {
  const result = await sql.row<{ id: string }>`
    with paid as (
      update course.payments
         set status = 'paid', razorpay_payment_id = ${paymentId}, updated_at = now()
       where razorpay_order_id = ${orderId} and status in ('created', 'failed', 'paid')
      returning id, email, track
    ), enrolled as (
      insert into course.enrollments (email, user_id, course, source, payment_id)
      select paid.email, u.id, paid.track, 'payment', paid.id
        from paid
        left join public."User" u on u.email = paid.email
       where paid.track in (${SD_COURSE}, ${ANALYST_COURSE}, ${SUBSCRIPTION})
      on conflict (email, course) do update
        set status = 'active', source = 'payment', payment_id = excluded.payment_id, updated_at = now()
    )
    select id from paid
  `;
  // The first confirmation is when it was paid; repeats change nothing. Its own statement, so a
  // database without 0139 still records the payment.
  if (result.data) await sql.run`update course.payments set paid_at = now() where id = ${result.data.id} and paid_at is null`;
  return result;
}

/**
 * Records money paid outside Razorpay and opens the course it bought, the
 * same way a checkout does: a paid row plus an active seat tied to it. The
 * order reference is made here ("manual-…"), so the receipt claim works on it
 * unchanged. Returns the reference, or null when the write failed.
 */
export async function recordManualPayment(sql: Db, p: {
  email: string; course: typeof SD_COURSE | typeof ANALYST_COURSE; amountPaise: number;
  note: string | null; addedBy: string; today: string;
}) {
  const ref = `manual-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await sql.row<{ id: string }>`
    with paid as (
      insert into course.payments (email, track, cohort_start, amount, currency, amount_inr, razorpay_order_id, status, method, note, added_by)
      values (${p.email}, ${p.course}, ${p.today}, ${p.amountPaise}, 'INR', ${p.amountPaise}, ${ref}, 'paid', 'manual', ${p.note}, ${p.addedBy})
      returning id, email, track
    ), enrolled as (
      insert into course.enrollments (email, user_id, course, source, payment_id)
      select paid.email, u.id, paid.track, 'payment', paid.id
        from paid
        left join public."User" u on u.email = paid.email
      on conflict (email, course) do update
        set status = 'active', source = 'payment', payment_id = excluded.payment_id, updated_at = now()
    )
    select id from paid
  `;
  if (error || !data) {
    console.error("manual payment failed:", error?.code, error?.message);
    return null;
  }
  return ref;
}

/** Marks a payment refunded and ends the access it bought, unless the refund was earned by finishing or by referring friends. */
export function recordRefund(sql: Db, paymentId: string) {
  return sql.run`
    with refunded as (
      update course.payments
         set status = 'refunded', updated_at = now()
       where razorpay_payment_id = ${paymentId}
      returning id
    )
    update course.enrollments
       set status = 'refunded', updated_at = now()
      from refunded
     where enrollments.payment_id = refunded.id
       and enrollments.finished_at is null and enrollments.referral_earned_at is null
  `;
}

/** Postgres: the table isn't there (0139 hasn't run). */
const UNDEFINED_TABLE = "42P01";

/**
 * Keeps one processed refund with its amount, so a part refund is not read as
 * a full one. Razorpay's refund id makes a repeated webhook add nothing.
 */
export async function recordRefundAmount(sql: Db, paymentId: string, r: { id: string; amount: number; currency: string; at: string | null }) {
  const { error } = await sql.run`
    insert into course.payment_refunds (refund_id, razorpay_payment_id, amount, currency, refunded_at)
    values (${r.id}, ${paymentId}, ${r.amount}, ${r.currency}, coalesce(${r.at}::timestamptz, now()))
    on conflict (refund_id) do nothing
  `;
  return { error: error?.code === UNDEFINED_TABLE ? null : error };
}
