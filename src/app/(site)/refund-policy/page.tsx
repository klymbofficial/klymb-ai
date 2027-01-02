import { HIDE_MONEY } from "@/lib/site-status";
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/legal/LegalPage";
import { aiPmRefund, analystOffer, grievance, refund, sdRefund } from "@/data/legal";
import { allFree, priceFrom, priceTo } from "@/data/tracks";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Read the eligibility requirements, deadlines and process for System Design course refunds and referral rewards.",
};

/** The course on sale. It stands alone while HIDE_MONEY keeps the 30-day tracks' fees off the site. */
function SystemDesignRefund({ n }: { n: string }) {
  return (
    <Section n={n} title="System Design" plain="One lesson a day for 21 days, no missed days, 70% or higher on the final assessment: your fee comes back in full and you keep the course. Miss a day and you can keep learning, but the refund is gone.">
      <p>{sdRefund.headline}</p>
      <p>{sdRefund.earlyAccess}</p>
      <p>All of the following must be true:</p>
      <ul>
        {sdRefund.conditions.map((c) => <li key={c}>{c}</li>)}
      </ul>
      {sdRefund.waiting && <p>{sdRefund.waiting}</p>}
      <p>{sdRefund.missed}</p>
      <p>{sdRefund.window}</p>
      <p>{sdRefund.payout}</p>
      <p>{sdRefund.keep}</p>
      <p>{sdRefund.partial}</p>
      <p>{sdRefund.forfeit}</p>
      <p>{sdRefund.duplicate}</p>
      <p>
        This refund is tied to finishing the course or to the referral offer, and nothing else. It is not a job guarantee.
        To claim, or if you disagree with a decision, write to <a href={`mailto:${grievance.email}`}>{grievance.email}</a>. We acknowledge
        within {grievance.acknowledgeWithin} and aim to resolve within {grievance.resolveWithin}. Nothing in this policy
        limits your rights under India&apos;s consumer protection law.
      </p>
    </Section>
  );
}

function SystemDesignReferral({ n }: { n: string }) {
  const { referral } = sdRefund;
  return (
    <Section n={n} title="System Design: refer 3 friends" plain="3 friends buy with your link, with no deadline: your fee comes back in full and you keep the course.">
      <p>{referral.headline}</p>
      <p>All of the following must be true:</p>
      <ul>
        {referral.conditions.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <p>{referral.payout}</p>
      <p>{referral.once}</p>
      <p>{referral.forfeit}</p>
    </Section>
  );
}

/** The Data Analyst course: a single fee, no refunds but for a duplicate or failed payment, and an interview that is not a job. */
function AnalystRefund({ n }: { n: string }) {
  return (
    <Section n={n} title="Data Analyst course" plain="₹199, paid once. No refunds, except for a duplicate or a failed payment.">
      <p>{analystOffer.refund}</p>
      <p>{analystOffer.duplicate}</p>
      <p>{analystOffer.failed}</p>
      <p>
        {analystOffer.promise} {analystOffer.finishing} {analystOffer.notAJob} {analystOffer.interview}
      </p>
      <p>
        To claim, or if you disagree with a decision, write to <a href={`mailto:${grievance.email}`}>{grievance.email}</a>. Nothing in
        this policy limits your rights under India&apos;s consumer protection law.
      </p>
    </Section>
  );
}

/** AI Product Manager: one fee before Day 1, no refunds but for a duplicate or failed payment. */
function AiPmRefund({ n }: { n: string }) {
  return (
    <Section n={n} title="AI Product Manager" plain="One payment before Day 1. No refunds, except for a duplicate or a failed payment.">
      <p>{aiPmRefund.refund}</p>
      <p>{aiPmRefund.duplicate}</p>
      <p>{aiPmRefund.failed}</p>
      <p>
        To claim, or if you disagree with a decision, write to <a href={`mailto:${grievance.email}`}>{grievance.email}</a>. Nothing in
        this policy limits your rights under India&apos;s consumer protection law.
      </p>
    </Section>
  );
}

export default function RefundPolicyPage() {
  if (HIDE_MONEY) {
    return (
      <LegalPage title="Refund Policy" intro={`${sdRefund.headline} ${sdRefund.referral.headline}`}>
        <SystemDesignRefund n="1." />
        <SystemDesignReferral n="2." />
        <AnalystRefund n="3." />
        <AiPmRefund n="4." />
      </LegalPage>
    );
  }
  return (
    <LegalPage
      title="Refund Policy"
      intro={refund.headline}
    >
      <SystemDesignRefund n="A." />
      <SystemDesignReferral n="B." />
      <AnalystRefund n="C." />
      <AiPmRefund n="D." />
      {allFree && (
        <p className="mb-8 rounded-card bg-red-tint p-4 text-sm font-semibold text-ink">
          Every Klymb.ai course is free right now: no payment is taken, so there is nothing to refund. This policy applies to paid courses
          and to any payment made before courses became free.
        </p>
      )}
      <Section n="1." title="The guarantee" plain="Finish the programme and your fee comes back in full. Not most of it: all of it.">
        <p>
          If you complete the 30-day program, we refund <strong>100% of the fee you paid</strong>
          {allFree ? "." : <> (paid tracks are priced from {formatINR(priceFrom)} to {formatINR(priceTo)}).</>} The guarantee exists because the programme only works if you do the work, and
          we would rather be paid by people who did not finish than keep money from people who did.
        </p>
        <p>
          It is a genuine refund of the full amount, not credit, not points, and not a discount on a future cohort.
        </p>
      </Section>

      <Section n="2." title="What counts as completing" plain="Every day submitted, every assessment defended, both interview-prep days submitted, the four posts published, and a real commit history.">
        <p>All of the following must be true:</p>
        <ul>
          {refund.conditions.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <p>{refund.window}</p>
      </Section>

      <Section n="3." title="How and when you are paid" plain="Original payment method, within 14 working days of your Day 30.">
        <p>{refund.payout}</p>
        <p>
          You do not need to apply. Your reviewer confirms completion after Day 30 and we start the refund. If we think
          you have not met a condition, we will tell you which one and why before closing the matter, and you can dispute it.
        </p>
      </Section>

      <Section n="4." title="Where the guarantee does not apply" plain="Partial completion, and places ended for dishonesty.">
        <p>{refund.partial}</p>
        <p>{refund.forfeit}</p>
      </Section>

      <Section n="5." title="Cancelling before you start" plain="Change your mind before Day 1 and you get everything back, no questions.">
        <p>{refund.cancellation}</p>
      </Section>

      <Section n="6." title="If we cancel" plain="If we postpone or cancel your cohort, you choose: move to the next one, or take a full refund.">
        <p>
          If we do not run a cohort you have paid for: because it is postponed, cancelled, or does not reach the minimum
          size: you may move your place to the next cohort or take a full refund, whichever you prefer. Tell us which and
          we will process it within 14 working days.
        </p>
      </Section>

      <Section n="7." title="Disputes" plain="Write to our Grievance Officer. We reply within 24 hours and aim to resolve within 15 days.">
        <p>
          If you disagree with a refund decision, write to{" "}
          <a href={`mailto:${grievance.email}`}>{grievance.email}</a>. We acknowledge within{" "}
          {grievance.acknowledgeWithin} and aim to resolve within {grievance.resolveWithin}. Nothing in this policy
          limits your rights under India&apos;s consumer protection law, including your right to approach a consumer forum.
        </p>
        <p>
          Full entity and grievance details are at <Link href="/contact">/contact</Link>, and the programme terms at{" "}
          <Link href="/terms">/terms</Link>.
        </p>
      </Section>

      <Section n="8." title="What this is not" plain="A job guarantee. Finishing gets your money back: it does not get you hired.">
        <p>
          This refund is tied to your completion of the programme and nothing else. Klymb.ai does not guarantee
          employment, interviews, placement or any salary outcome, and no refund is owed on the basis of a job search result.
        </p>
      </Section>
    </LegalPage>
  );
}
