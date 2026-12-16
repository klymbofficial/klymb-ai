import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { auth, verifiedEmailFrom } from "@/auth";
import { SubscriptionJoinForm } from "@/components/subscription/SubscriptionJoinForm";
import { SubscriptionSignIn } from "@/components/subscription/SubscriptionSignIn";
import { listedCourses } from "@/data/course-cards";
import { db } from "@/lib/db/client";
import { formatINR } from "@/lib/format";
import { INDIA_DIAL, inAppBrowser, splitPhone } from "@/lib/sd-offer";
import {
  SUBSCRIPTION,
  SUBSCRIPTION_DISCOUNT,
  SUBSCRIPTION_MRP,
  SUBSCRIPTION_NAME,
  SUBSCRIPTION_PRICE,
  subscriptionRefund,
} from "@/lib/subscription";

export const metadata: Metadata = {
  title: "All-Access Subscription",
  description: `Every Klymb.ai course, today's and upcoming, with 1:1 mentorship, career guidance and placement support. ${formatINR(SUBSCRIPTION_PRICE)}, ${SUBSCRIPTION_DISCOUNT}% off. ${subscriptionRefund.headline}`,
};

const eyebrow = "text-xs uppercase tracking-[0.12em] text-ink/70";
const check = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 flex-none text-red-strong"><path d="M20 6 9 17l-5-5" /></svg>
);

/** The two upcoming courses the page leads with. Both open to subscribers the day they launch. */
const UPCOMING = [
  {
    name: "Vibe Coding",
    tag: "Build with AI",
    summary: "Go from idea to a live product by pairing with AI coding tools. You describe what you want, review what the AI writes, and ship it.",
    points: [
      "Prompting AI coding assistants to plan, write and fix code",
      "Building full-stack web apps: pages, APIs, a database and sign-in",
      "Reading and reviewing AI-written code so you stay in control",
      "Deploying your projects and putting them in your portfolio",
    ],
  },
  {
    name: "AI Engineer",
    tag: "Career course",
    summary: "The skills companies hire AI engineers for: building LLM features that work in production, not just in a demo.",
    points: [
      "Prompt engineering, embeddings and retrieval (RAG)",
      "AI agents and tool use, from a single step to multi-step workflows",
      "Evaluating, debugging and improving LLM apps",
      "Shipping AI features with APIs, streaming and a real frontend",
    ],
  },
];

const BENEFITS = [
  { title: "Every course, including upcoming ones", body: "One subscription opens the whole Klymb.ai library. New courses open for you the day they launch, at no extra cost." },
  { title: "1:1 mentorship", body: "A mentor of your own who reviews your progress, answers your questions and keeps you on track." },
  { title: "Whole career guidance", body: "Choosing a target role, fixing your resume and LinkedIn, and planning what to learn next. Still in college? Your mentor plans around your semester so you are job-ready by graduation." },
  { title: "Course recommendations", body: "Your mentor suggests the exact Klymb.ai courses to take for the role you want, in the right order." },
  { title: "Placement support", body: "Referrals, job leads, mock interviews and interview preparation once your recommended courses are done." },
  { title: "100% refund if not placed", body: subscriptionRefund.headline },
];

const STEPS = [
  { title: "Subscribe", body: `Pay ${formatINR(SUBSCRIPTION_PRICE)} once. Every course opens on your account straight away.` },
  { title: "Meet your mentor", body: "Your mentor reaches out to understand your goals and suggest the courses to take." },
  { title: "Learn and build", body: "Finish your recommended courses and projects, with your mentor checking in along the way." },
  { title: "Get placed", body: "We prepare you for interviews and share referrals and openings. Not placed in 6 months? Full refund." },
];

/**
 * The Klymb All-Access subscription: one fee for every course (the library's
 * and the ones to come), mentorship, career guidance and placement support,
 * with a refund if not placed. Signed out: Google sign-in. Signed in: the join
 * form and Razorpay. Subscribed: a link to the courses.
 *
 * Shown with its price on purpose, even while HIDE_MONEY hides prices
 * elsewhere: this page is the offer.
 */
export default async function SubscriptionPage() {
  const session = await auth();
  const email = verifiedEmailFrom(session);
  const sql = db();

  let subscribed = false;
  let saved: { name: string; phone: string; city: string; experience: string; linkedin: string | null; college: string | null; branch: string | null; study_year: string | null; company: string | null; job_role: string | null } | null = null;
  if (email && sql) {
    const [seat, reg] = await Promise.all([
      sql.row<{ id: string }>`select id from course.enrollments where email = ${email} and course = ${SUBSCRIPTION} and status = 'active'`,
      sql.row<{ name: string; phone: string; city: string; experience: string; linkedin: string | null; college: string | null; branch: string | null; study_year: string | null; company: string | null; job_role: string | null }>`
        select name, phone, city, experience, linkedin, college, branch, study_year, company, job_role from course.course_registrations where email = ${email} and course = ${SUBSCRIPTION}
      `,
    ]);
    subscribed = !!seat.data;
    saved = reg.data;
  }
  const { dial, number } = splitPhone(saved?.phone);
  const initial = {
    name: saved?.name ?? session?.user?.name ?? "",
    dial: saved ? dial : INDIA_DIAL,
    phone: saved ? number : "",
    city: saved?.city ?? "",
    experience: saved?.experience ?? "",
    linkedin: saved?.linkedin ?? "",
    college: saved?.college ?? "",
    branch: saved?.branch ?? "",
    studyYear: saved?.study_year ?? "",
    company: saved?.company ?? "",
    jobRole: saved?.job_role ?? "",
  };
  const inApp = inAppBrowser((await headers()).get("user-agent") ?? "");
  const available = listedCourses.filter((c) => c.open);

  return (
    <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,56px)]">
      <section id="join" aria-label="Subscribe" className="grid scroll-mt-24 items-start gap-[clamp(28px,4vw,64px)] pb-[clamp(32px,4vw,56px)] pt-[clamp(32px,5vw,64px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))]">
        <div className="grid content-start gap-[clamp(20px,2.5vw,32px)]">
          <span className={`${eyebrow} flex flex-wrap items-center gap-2`}>
            <span className="rounded-full bg-ink px-2.5 py-[5px] text-paper">Subscription</span>{SUBSCRIPTION_NAME}
          </span>
          <h1 className="display -ml-[0.04em] max-w-[14ch] text-[clamp(44px,6.4vw,100px)] leading-[0.9] tracking-[-0.055em]">
            Every course. A mentor. A <span className="pr-[0.06em] italic text-red-strong">job.</span>
          </h1>
          <p className="max-w-[54ch] text-[clamp(17px,1.5vw,21px)] leading-normal text-ink/80">
            One subscription for every Klymb.ai course, including the ones still to come, with 1:1 mentorship, career guidance and placement support. For college students, freshers and working professionals.
          </p>

          <div className="flex max-w-[560px] flex-wrap items-end gap-x-5 gap-y-2 border-t-2 border-ink pt-4">
            <span className="display text-[clamp(48px,5.4vw,72px)] leading-none tracking-[-0.04em] text-red-strong">{formatINR(SUBSCRIPTION_PRICE)}</span>
            <span className="grid gap-1 pb-1.5">
              <span className="text-[clamp(18px,1.6vw,22px)] text-ink/60 line-through decoration-2">{formatINR(SUBSCRIPTION_MRP)}</span>
              <span className="rounded-full bg-red-tint px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-red-deep">{SUBSCRIPTION_DISCOUNT}% off</span>
            </span>
            <span className="basis-full text-[13px] text-ink/70">Paid once. Access to every course, today&apos;s and upcoming.</span>
          </div>

          <ul className="grid max-w-[560px] gap-2.5 text-[15px] leading-normal">
            {["All courses, including upcoming Vibe Coding and AI Engineer", "1:1 mentorship and whole career guidance", "Placement support, with courses suggested for your target role"].map((t) => (
              <li key={t} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5">{check}{t}</li>
            ))}
          </ul>

          <p className="flex max-w-[560px] items-center gap-3 rounded-2xl bg-ink px-[18px] py-3.5 text-[15px] leading-snug text-paper">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-red-soft"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            <span>Not placed within 6 months of finishing your courses? <strong className="text-red-soft">We refund 100% of your fee.</strong></span>
          </p>
        </div>

        <div className="rounded-3xl bg-surface p-[clamp(20px,3vw,32px)] shadow-card">
          {subscribed ? (
            <div className="grid gap-3.5">
              <p className="display text-[clamp(24px,2.4vw,32px)] leading-[1.05] tracking-[-0.03em]">You&apos;re subscribed.</p>
              <p className="text-[15px] leading-relaxed">Every course is open on <strong>{email}</strong>. Your mentor will be in touch on WhatsApp.</p>
              <Link href="/courses" className="flex min-w-60 items-center justify-between gap-4 self-start rounded-full bg-red-strong px-5 py-3.5 font-extrabold text-white transition-colors hover:bg-red-press">
                Go to my courses <span aria-hidden="true">→</span>
              </Link>
            </div>
          ) : email ? (
            <SubscriptionJoinForm initial={initial} email={email} doneHref="/courses" />
          ) : (
            <SubscriptionSignIn inApp={inApp} />
          )}
        </div>
      </section>

      <section aria-label="Upcoming courses" className="pb-[clamp(40px,5vw,72px)]">
        <div className="mb-6 border-t-2 border-ink pt-3.5"><span className="text-xs uppercase tracking-[0.12em]">Coming soon, included in your subscription</span></div>
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
          {UPCOMING.map((c) => (
            <article key={c.name} className="grid content-start gap-4 rounded-3xl border border-ink/15 bg-card p-[clamp(20px,2.6vw,32px)]">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em]">
                <span className="rounded-full bg-red-tint px-2.5 py-1 text-red-deep">Coming soon</span>
                <span className="text-ink/60">{c.tag}</span>
              </div>
              <h2 className="display text-[clamp(30px,3.2vw,44px)] leading-none tracking-[-0.04em]">{c.name}</h2>
              <p className="text-[15px] leading-relaxed text-ink/80">{c.summary}</p>
              <ul className="grid gap-2 text-[15px] leading-normal">
                {c.points.map((p) => <li key={p} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5">{check}{p}</li>)}
              </ul>
            </article>
          ))}
        </div>
        {available.length > 0 && (
          <p className="mt-6 max-w-[80ch] text-[15px] leading-relaxed text-ink/80">
            <strong className="text-ink">Open today:</strong>{" "}
            {available.map((c, i) => (
              <span key={c.slug}>
                {c.href ? <Link href={c.href} className="underline underline-offset-2">{c.name}</Link> : c.name}
                {i < available.length - 1 ? ", " : ""}
              </span>
            ))}
            . <Link href="/courses" className="underline underline-offset-2">See the full library</Link>.
          </p>
        )}
      </section>

      <section aria-label="What you get" className="pb-[clamp(40px,5vw,72px)]">
        <div className="mb-2 border-t-2 border-ink pt-3.5"><span className="text-xs uppercase tracking-[0.12em]">What you get</span></div>
        <div className="grid gap-x-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]">
          {BENEFITS.map((b) => (
            <div key={b.title} className="grid content-start gap-2.5 border-b border-ink/30 py-5">
              <span className="display text-[clamp(22px,2vw,28px)] leading-[1.05] tracking-[-0.03em]">{b.title}</span>
              <span className="text-[15px] leading-relaxed text-ink/80">{b.body}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="How it works" className="pb-[clamp(40px,5vw,72px)]">
        <div className="mb-6 border-t-2 border-ink pt-3.5"><span className="text-xs uppercase tracking-[0.12em]">How it works</span></div>
        <ol className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid content-start gap-2">
              <span className="display text-[clamp(36px,3.6vw,52px)] leading-none tracking-[-0.04em] text-red-strong">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-lg font-extrabold">{s.title}</span>
              <span className="text-[15px] leading-relaxed text-ink/80">{s.body}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Placement refund" className="pb-[clamp(48px,6vw,88px)]">
        <div className="grid gap-4 rounded-3xl bg-ink p-[clamp(22px,3vw,40px)] text-paper">
          <span className="text-xs uppercase tracking-[0.12em] text-red-soft">Placement refund</span>
          <p className="display max-w-[24ch] text-[clamp(28px,3vw,42px)] leading-[1.02] tracking-[-0.035em]">{subscriptionRefund.headline}</p>
          <ul className="grid max-w-[76ch] gap-2 text-[15px] leading-relaxed text-paper/85">
            {subscriptionRefund.conditions.map((c) => <li key={c} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5"><span aria-hidden="true" className="text-red-soft">•</span>{c}</li>)}
          </ul>
          <p className="max-w-[76ch] text-sm leading-relaxed text-paper/70">{subscriptionRefund.payout} {subscriptionRefund.notAJob}</p>
          <a href="#join" className="mt-2 flex w-fit items-center gap-3 rounded-full bg-red-strong px-6 py-3.5 font-extrabold text-white transition-colors hover:bg-red-press">
            Subscribe for {formatINR(SUBSCRIPTION_PRICE)} <span className="font-semibold text-white/70 line-through">{formatINR(SUBSCRIPTION_MRP)}</span>
          </a>
        </div>
      </section>
    </div>
  );
}
