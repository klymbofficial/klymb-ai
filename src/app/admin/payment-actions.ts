"use server";

import { revalidatePath } from "next/cache";
import { canAddPayment, canRefund, REFUND_EMAIL } from "@/lib/admin/access";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { db } from "@/lib/db/client";
import { razorpayKeys, refundPayment } from "@/lib/razorpay";
import { ANALYST_COURSE } from "@/lib/analyst-course";
import { normaliseEmail } from "@/lib/email";
import { todayInIndia } from "@/lib/learn";
import { recordManualPayment } from "@/lib/payments";
import { sendReceiptOnce } from "@/lib/receipt";
import { SD_COURSE } from "@/lib/sd-offer";

export type RefundResult = { ok: true } | { ok: false; message: string };

/**
 * Refunds a payment in full through Razorpay. Only REFUND_EMAIL may do it.
 *
 * The row is not marked here: Razorpay's refund.processed webhook does that,
 * so the admin table always reflects what Razorpay actually did.
 */
export async function refund(id: string, confirmEmail: string): Promise<RefundResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  if (!canRefund(admin)) return { ok: false, message: `Only ${REFUND_EMAIL} can issue refunds.` };

  const keys = razorpayKeys();
  const sql = db();
  if (!keys || !sql) return { ok: false, message: "Unavailable right now." };

  const { data: pay } = await sql.row<{ email: string; status: string; razorpay_payment_id: string | null; referral_earned_at: string | null }>`
    select p.email, p.status, p.razorpay_payment_id, e.referral_earned_at
      from course.payments p
      left join course.enrollments e on e.payment_id = p.id
     where p.id = ${id}
  `;
  if (!pay?.razorpay_payment_id) return { ok: false, message: "That payment no longer exists." };
  if (pay.status !== "paid") return { ok: false, message: "This payment has already been refunded." };
  // Typed email must match, so a misclick cannot refund the wrong learner.
  if (pay.email.toLowerCase() !== confirmEmail.trim().toLowerCase()) {
    return { ok: false, message: "The email you typed does not match this payment. Nothing was refunded." };
  }

  const result = await refundPayment(keys, pay.razorpay_payment_id);
  if (!result.ok) console.error("refund failed:", pay.razorpay_payment_id, result.message);
  await logAdmin(admin, "payment.refund", pay.email, { payment_id: pay.razorpay_payment_id, ok: result.ok, reason: pay.referral_earned_at ? "referral" : null });
  return result;
}

export type AddPaymentResult = { ok: true; reference: string } | { ok: false; message: string };

const COURSES = { [SD_COURSE]: "System Design", [ANALYST_COURSE]: "Data Analyst" } as const;

/**
 * Records a payment made outside Razorpay (bank transfer, PayPal, UPI to the
 * team), opens the course for that email, and sends the same welcome and
 * receipt a Razorpay buyer gets. Only REFUND_EMAIL may do it.
 */
export async function addManualPayment(input: {
  email: string; name: string; course: string; amountRupees: number; note: string;
}): Promise<AddPaymentResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  if (!canAddPayment(admin)) return { ok: false, message: `Only ${REFUND_EMAIL} can add payments.` };

  const email = normaliseEmail(input.email);
  if (!email) return { ok: false, message: "That email doesn't look right." };
  const name = input.name.trim().slice(0, 120);
  if (!name) return { ok: false, message: "Add their name, so the email greets them properly." };
  if (!(input.course in COURSES)) return { ok: false, message: "Pick a course." };
  const course = input.course as keyof typeof COURSES;
  const amountPaise = Math.round(Number(input.amountRupees) * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) return { ok: false, message: "Enter the amount received in rupees (at least ₹1)." };
  const note = input.note.trim().slice(0, 300) || null;

  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };

  // Someone who already holds the course would otherwise get a second paid row and a second welcome.
  const { data: seat } = await sql.row<{ id: string }>`
    select id from course.enrollments where email = ${email} and course = ${course} and status = 'active'
  `;
  if (seat) return { ok: false, message: `${email} already has ${COURSES[course]}. Nothing was added.` };

  const reference = await recordManualPayment(sql, { email, course, amountPaise, note, addedBy: admin.email, today: todayInIndia() });
  if (!reference) return { ok: false, message: "Could not add that payment. Please try again." };

  await logAdmin(admin, "payment.manual_add", email, { course, amount: amountPaise, reference, note });
  // The buyer's receipt and welcome (and, for System Design, the WhatsApp group mail), once.
  await sendReceiptOnce(reference, { name });

  revalidatePath("/admin/payments");
  return { ok: true, reference };
}
