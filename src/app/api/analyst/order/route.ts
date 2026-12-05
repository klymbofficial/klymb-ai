import { NextResponse } from "next/server";
import { currentEmail } from "@/auth";
import { ANALYST_COURSE, ANALYST_PRICE_PAISE, joinProblems } from "@/lib/analyst-course";
import { readJoinInput, readRegistration, saveRegistration } from "@/lib/analyst-registration";
import { db } from "@/lib/db/client";
import { todayInIndia } from "@/lib/learn";
import { createOrder, razorpayKeys } from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";
import { phoneOf } from "@/lib/sd-offer";

/**
 * Creates the Razorpay order for the Data Analyst course.
 *
 * Who is paying comes from the Google session and the amount from the server,
 * so neither can be edited on the way. Someone who enrolled free pays with the
 * details they saved then ({ saved: true }); otherwise the form comes with the
 * order and is saved first, so an abandoned checkout can still be followed up. Everything the
 * payment window needs comes back; the checkout's verify call (and Razorpay's
 * webhook) then open the course, in lib/payments.
 */
export async function POST(req: Request) {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: "Please sign in with Google again." }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  // After the free part they pay with the details they enrolled with; before enrolling, the form comes with the order.
  const useSaved = body?.saved === true;
  const input = useSaved ? null : readJoinInput(body);
  if (input) {
    const problems = joinProblems(input);
    if (problems.length) return NextResponse.json({ error: `Add ${problems.join(", ")}.` }, { status: 400 });
  }

  const limit = await checkRateLimit("analyst_order", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const keys = razorpayKeys();
  const sql = db();
  if (!keys || !sql) return NextResponse.json({ error: "Payments are not available right now." }, { status: 500 });

  // Stops here if this can't be read: a payment with nowhere to record the seat would take money for nothing.
  const { data: seat, error: seatError } = await sql.row<{ id: string }>`
    select id from course.enrollments where email = ${email} and course = ${ANALYST_COURSE} and status = 'active'
  `;
  if (seatError) return NextResponse.json({ error: "Payments are not available right now." }, { status: 500 });
  if (seat) return NextResponse.json({ error: "You already have this course.", enrolled: true }, { status: 409 });

  let buyer: { name: string; contact: string };
  if (input) {
    const saved = await saveRegistration(sql, email, input);
    if (saved.error) {
      console.error("course_registrations save failed:", saved.error.code, saved.error.message);
      return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 500 });
    }
    // Checked above, so never null: +<country code><number>.
    buyer = { name: input.name.trim(), contact: phoneOf(input.dial, input.phone)! };
  } else {
    const reg = await readRegistration(email);
    if (!reg) return NextResponse.json({ error: "Please enrol first.", enrol: true }, { status: 400 });
    buyer = { name: reg.name, contact: reg.phone };
  }

  const order = await createOrder(keys, {
    amount: ANALYST_PRICE_PAISE,
    currency: "INR",
    receipt: `klymb-da-${Date.now().toString(36)}`,
    notes: { email, course: ANALYST_COURSE },
  });
  if (!order.ok) {
    console.error("razorpay create order failed:", order.message);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: order.status });
  }

  const { error } = await sql.run`
    insert into course.payments (email, track, cohort_start, amount, currency, razorpay_order_id)
    values (${email}, ${ANALYST_COURSE}, ${todayInIndia()}, ${order.amount}, ${order.currency}, ${order.id})
  `;
  if (error) {
    console.error("payments insert failed:", error.code, error.message);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 500 });
  }

  return NextResponse.json({
    order_id: order.id,
    amount: order.amount,
    currency: order.currency,
    key_id: keys.keyId,
    prefill: { name: buyer.name, email, contact: buyer.contact },
  });
}
