import { NextResponse } from "next/server";
import { auth, verifiedEmailFrom } from "@/auth";
import { hasCourseAccess } from "@/lib/access";
import { db } from "@/lib/db/client";
import { todayInIndia } from "@/lib/learn";
import { createOrder, razorpayKeys } from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";
import { campaignOf } from "@/lib/sd-offer";
import { VIBE_COURSE, VIBE_PRICE_PAISE } from "@/lib/vibe-course";

/**
 * Creates the Razorpay order for Vibe Code to Production (₹499).
 *
 * Who is paying comes from the Google session and the amount from the server,
 * so neither can be edited on the way. There is no form: the buyer signs in,
 * then pays. The checkout's verify call (and Razorpay's webhook) then open
 * the course, in lib/payments.
 */
export async function POST(req: Request) {
  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) return NextResponse.json({ error: "Please sign in with Google again." }, { status: 401 });

  const limit = await checkRateLimit("vibe_order", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const keys = razorpayKeys();
  const sql = db();
  if (!keys || !sql) return NextResponse.json({ error: "Payments are not available right now." }, { status: 500 });

  // A seat already (bought, granted, All-Access or from their company): nothing to pay for.
  if (await hasCourseAccess(email, VIBE_COURSE, { failOpen: false })) return NextResponse.json({ error: "You already have this course.", enrolled: true }, { status: 409 });

  const order = await createOrder(keys, {
    amount: VIBE_PRICE_PAISE,
    currency: "INR",
    receipt: `klymb-vibe-${Date.now().toString(36)}`,
    notes: { email, course: VIBE_COURSE },
  });
  if (!order.ok) {
    console.error("razorpay create order failed:", order.message);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: order.status });
  }

  // The ad or link that brought them, from the page's utm_campaign, for Sales › Ads & sources.
  const body = (await req.json().catch(() => null)) as { campaign?: unknown } | null;
  const { error } = await sql.run`
    insert into course.payments (email, track, cohort_start, amount, currency, razorpay_order_id, campaign)
    values (${email}, ${VIBE_COURSE}, ${todayInIndia()}, ${order.amount}, ${order.currency}, ${order.id}, ${campaignOf(body?.campaign)})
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
    prefill: { name: session?.user?.name ?? "", email },
  });
}
