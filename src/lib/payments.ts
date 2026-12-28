import "server-only";
import { type Db } from "@/lib/db/client";
import { ANALYST_COURSE } from "@/lib/analyst-course";
import { SD_COURSE } from "@/lib/sd-offer";
import { SUBSCRIPTION } from "@/lib/subscription";
import { VIBE_COURSE } from "@/lib/vibe-course";

/**
 * Records a paid order and, when it bought a course, opens that course.
 *
 * The checkout's verify call and Razorpay's webhook both land here, in either
 * order and sometimes twice, so it is one statement and safe to repeat. The
 * status guard is what stops a replayed checkout signature turning a refund
 * back into a payment: no row comes back for a refunded order.
 */
export function recordPaid(sql: Db, orderId: string, paymentId: string) {
  return sql.row<{ id: string }>`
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
       where paid.track in (${SD_COURSE}, ${ANALYST_COURSE}, ${SUBSCRIPTION}, ${VIBE_COURSE})
      on conflict (email, course) do update
        set status = 'active', source = 'payment', payment_id = excluded.payment_id, updated_at = now()
    )
    select id from paid
  `;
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

/** Lessons in System Design. Passing them all is what finishing means here. */
const SD_LESSONS = 21;

/**
 * Marks a payment refunded and ends the access it bought, unless the refund was
 * earned by finishing or by referring friends. Finishing is read from the
 * lessons the server graded, and stamped on the seat the first time.
 */
export function recordRefund(sql: Db, paymentId: string) {
  return sql.run`
    with refunded as (
      update course.payments
         set status = 'refunded', updated_at = now()
       where razorpay_payment_id = ${paymentId}
      returning id
    ), finishers as (
      select e.id
        from course.enrollments e
        join refunded on refunded.id = e.payment_id
        join course.lesson_checks l on l.email = e.email and l.course = e.course and l.passed_at is not null
       where e.course = ${SD_COURSE}
       group by e.id
      having count(distinct l.lesson) >= ${SD_LESSONS}
    ), finished as (
      update course.enrollments
         set finished_at = now(), updated_at = now()
        from finishers
       where enrollments.id = finishers.id and enrollments.finished_at is null
      returning enrollments.id
    )
    update course.enrollments
       set status = 'refunded', updated_at = now()
      from refunded
     where enrollments.payment_id = refunded.id
       and enrollments.finished_at is null and enrollments.referral_earned_at is null
       and enrollments.id not in (select id from finishers)
  `;
}
