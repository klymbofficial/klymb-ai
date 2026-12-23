import { NextResponse } from "next/server";
import { currentEmail } from "@/auth";
import { LINKEDIN_MAX, joinProblems } from "@/lib/analyst-course";
import { PROFILE_MAX, SUBSCRIPTION, SUBSCRIPTION_PRICE_PAISE, SUBSCRIPTION_STAGES, profileProblems, profileToSave, stageOf } from "@/lib/subscription";
import { creditOrder, creditRegistration, currentTouch } from "@/lib/chatgpt-ads-db";
import { db } from "@/lib/db/client";
import { todayInIndia } from "@/lib/learn";
import { createOrder, razorpayKeys } from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";
import { phoneOf } from "@/lib/sd-offer";
import { LIMITS, clamp } from "@/lib/validation";

/**
 * Creates the Razorpay order for the Klymb All-Access subscription.
 *
 * Who is paying comes from the Google session and the amount from the server,
 * so neither can be edited on the way. What they tell us is saved first, so a
 * buyer who abandons checkout can still be asked to come back. Everything the
 * payment window needs comes back; the checkout's verify call (and Razorpay's
 * webhook) then open the subscription, in lib/payments, and lib/access opens
 * every enrolment-sold course to it. The form is the Data Analyst one's.
 */
export async function POST(req: Request) {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: "Please sign in with Google again." }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const input = {
    name: clamp(body?.name, LIMITS.name + 1),
    dial: String(body?.dial ?? "91"),
    phone: String(body?.phone ?? ""),
    city: clamp(body?.city, 81),
    experience: String(body?.experience ?? ""),
    linkedin: clamp(body?.linkedin, LINKEDIN_MAX + 1),
    consent: body?.consent === true,
  };
  // Student: college, branch, year. Fresher: college, branch. Working: company, role.
  const stage = stageOf(input.experience);
  const profile = {
    college: clamp(body?.college, PROFILE_MAX.college + 1),
    branch: clamp(body?.branch, PROFILE_MAX.branch + 1),
    studyYear: String(body?.studyYear ?? ""),
    company: clamp(body?.company, PROFILE_MAX.company + 1),
    jobRole: clamp(body?.jobRole, PROFILE_MAX.jobRole + 1),
  };
  const problems = [...joinProblems(input, SUBSCRIPTION_STAGES), ...profileProblems(stage, profile)];
  if (problems.length) return NextResponse.json({ error: `Add ${problems.join(", ")}.` }, { status: 400 });

  const limit = await checkRateLimit("subscription_order", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const keys = razorpayKeys();
  const sql = db();
  if (!keys || !sql) return NextResponse.json({ error: "Payments are not available right now." }, { status: 500 });

  // Stops here if this can't be read: a payment with nowhere to record the seat would take money for nothing.
  const { data: seat, error: seatError } = await sql.row<{ id: string }>`
    select id from course.enrollments where email = ${email} and course = ${SUBSCRIPTION} and status = 'active'
  `;
  if (seatError) return NextResponse.json({ error: "Payments are not available right now." }, { status: 500 });
  if (seat) return NextResponse.json({ error: "You already have the subscription.", enrolled: true }, { status: 409 });

  // Checked above, so never null: +<country code><number>.
  const contact = phoneOf(input.dial, input.phone)!;
  const pr = profileToSave(stage, profile);
  const saved = await sql.run`
    insert into course.course_registrations (email, course, name, phone, city, experience, linkedin, consent_at, college, branch, study_year, company, job_role)
    values (${email}, ${SUBSCRIPTION}, ${input.name.trim()}, ${contact}, ${input.city.trim()}, ${input.experience}, ${input.linkedin.trim() || null}, now(),
            ${pr.college}, ${pr.branch}, ${pr.studyYear}, ${pr.company}, ${pr.jobRole})
    on conflict (email, course) do update
      set name = excluded.name, phone = excluded.phone, city = excluded.city, experience = excluded.experience,
          linkedin = excluded.linkedin, consent_at = excluded.consent_at, college = excluded.college, branch = excluded.branch,
          study_year = excluded.study_year, company = excluded.company, job_role = excluded.job_role, updated_at = now()
  `;
  if (saved.error) {
    console.error("course_registrations save failed:", saved.error.code, saved.error.message);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 500 });
  }

  // Their form is saved: a completed registration for the ChatGPT ad that brought them, paid or not.
  const touch = await currentTouch();
  await creditRegistration(sql, touch, email, SUBSCRIPTION);

  const order = await createOrder(keys, {
    amount: SUBSCRIPTION_PRICE_PAISE,
    currency: "INR",
    receipt: `klymb-sub-${Date.now().toString(36)}`,
    notes: { email, course: SUBSCRIPTION },
  });
  if (!order.ok) {
    console.error("razorpay create order failed:", order.message);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: order.status });
  }

  const { error } = await sql.run`
    insert into course.payments (email, track, cohort_start, amount, currency, razorpay_order_id)
    values (${email}, ${SUBSCRIPTION}, ${todayInIndia()}, ${order.amount}, ${order.currency}, ${order.id})
  `;
  if (error) {
    console.error("payments insert failed:", error.code, error.message);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 500 });
  }
  await creditOrder(sql, touch, order.id);

  return NextResponse.json({
    order_id: order.id,
    amount: order.amount,
    currency: order.currency,
    key_id: keys.keyId,
    prefill: { name: input.name.trim(), email, contact },
  });
}
