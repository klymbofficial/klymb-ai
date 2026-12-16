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
  "I agree that Klymb.ai may use my name, phone number, city, study or work details and LinkedIn profile (if I add one) to contact me about my subscription, mentorship and placement support.";

/** The interview refund, said once here and read by the page and the receipt. */
export const subscriptionRefund = {
  short: "No interview call in 6 months? 100% refund.",
  headline: "No interview call within 6 months of finishing your recommended courses? We refund 100% of your fee.",
  steps: [
    { title: "Finish your recommended courses", body: "The courses your mentor picks for your target role, with their assessments." },
    { title: "Give it 6 months", body: "Attend your mentorship sessions and apply to the roles we share with you." },
    { title: "No interview call? Full refund", body: "If not a single company calls you for an interview, you get 100% of your fee back." },
  ],
  conditions: [
    "The 6 months start the day you finish all the courses your mentor recommends, including their assessments.",
    "During those 6 months, attend your mentorship sessions and apply to the roles we share with you.",
    "Claim within 30 days after the 6 months end, by writing to us from the email you paid with.",
  ],
  payout: "Refunds are paid to the original payment method within 14 working days of a verified claim. If the payment is too old for our payment provider to refund, we pay it by bank transfer instead.",
  notAJob: "We promise interview calls, not a job offer: the hiring decision is always the employer's.",
};

/** The three shapes of the form: what someone is now decides what else it asks. */
export type Stage = "student" | "fresher" | "working";
export const stageOf = (choice: string): Stage | null =>
  choice.startsWith("Student") ? "student" : choice.startsWith("Fresher") ? "fresher" : choice.startsWith("Working") ? "working" : null;

export const STUDY_YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year"];

/** Study and work details. Only the ones the stage asks for are kept; the rest are null. */
export interface Profile { college: string; branch: string; studyYear: string; company: string; jobRole: string }
export const PROFILE_MAX = { college: 120, branch: 80, company: 120, jobRole: 80 } as const;

/** What is missing or wrong for this stage, in the order the form shows it. */
export function profileProblems(stage: Stage | null, p: Profile): string[] {
  const out: string[] = [];
  const need = (v: string, max: number, what: string) => {
    if (!v.trim()) out.push(what);
    else if (v.trim().length > max) out.push(`${what} under ${max} characters`);
  };
  if (stage === "student" || stage === "fresher") {
    need(p.college, PROFILE_MAX.college, "your college");
    need(p.branch, PROFILE_MAX.branch, "your branch");
  }
  if (stage === "student" && !STUDY_YEARS.includes(p.studyYear)) out.push("your year of study");
  if (stage === "working") {
    need(p.company, PROFILE_MAX.company, "your company");
    need(p.jobRole, PROFILE_MAX.jobRole, "your role");
  }
  return out;
}

/** The profile as stored: trimmed, and null for what this stage doesn't ask. */
export function profileToSave(stage: Stage | null, p: Profile) {
  const study = stage === "student" || stage === "fresher";
  return {
    college: study ? p.college.trim() : null,
    branch: study ? p.branch.trim() : null,
    studyYear: stage === "student" ? p.studyYear : null,
    company: stage === "working" ? p.company.trim() : null,
    jobRole: stage === "working" ? p.jobRole.trim() : null,
  };
}
