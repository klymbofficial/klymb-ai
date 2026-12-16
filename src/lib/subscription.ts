/**
 * The Klymb All-Access subscription as a product: what it costs, what it
 * opens and what it promises. Pure, so the page, the order route and the
 * receipt share it.
 *
 * One fee opens every course sold by enrolment (lib/access reads the active
 * 'subscription' seat), including courses added later, with mentorship,
 * career guidance and placement support, backed by a refund if the
 * subscriber is not placed within six months of finishing.
 */
import { experienceOptions } from "@/data/program";

/** The product's slug in course.payments.track, course.enrollments.course and course.course_registrations.course. */
export const SUBSCRIPTION = "subscription";
export const SUBSCRIPTION_PATH = "/subscription";
export const SUBSCRIPTION_NAME = "Klymb All-Access";

/** The fee, in rupees, paid once. The server turns it into paise; the browser never sends an amount. */
export const SUBSCRIPTION_PRICE = 2000;
export const SUBSCRIPTION_PRICE_PAISE = SUBSCRIPTION_PRICE * 100;
/** The list price it is discounted from, shown struck through. */
export const SUBSCRIPTION_MRP = 6000;
export const SUBSCRIPTION_DISCOUNT = Math.floor((1 - SUBSCRIPTION_PRICE / SUBSCRIPTION_MRP) * 100);

/** Who they are now: students and freshers can subscribe as well as working professionals. */
export const SUBSCRIPTION_STAGES = ["Student (still studying)", "Fresher (graduated, not working yet)", ...experienceOptions.map((o) => `Working, ${o}`)];

/** Shown beside the consent box and kept with the date they ticked it. */
export const SUBSCRIPTION_CONSENT =
  "I agree that Klymb.ai may use my name, phone number, city, experience and LinkedIn profile (if I add one) to contact me about my subscription, mentorship and placement support.";

/** The placement refund, said once here and read by the page and the receipt. */
export const subscriptionRefund = {
  headline: "Not placed within 6 months of finishing? We refund 100% of your fee.",
  conditions: [
    "Finish the courses your mentor recommends for your target role, including their assessments.",
    "Attend your mentorship sessions and apply to the roles we share with you during the 6 months.",
    "Claim within 30 days after the 6 months end, by writing to us from the email you paid with.",
  ],
  payout: "Refunds are paid to the original payment method within 14 working days of a verified claim. If the payment is too old for our payment provider to refund, we pay it by bank transfer instead.",
  notAJob: "Placement support means mentorship, referrals and interview preparation; the hiring decision is always the employer's.",
};
