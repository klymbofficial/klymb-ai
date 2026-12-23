import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import type { ReactNode } from "react";
import { auth, verifiedEmailFrom } from "@/auth";
import { ChatgptAdVisit } from "@/components/analytics/ChatgptAdVisit";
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
  description: `Every Klymb.ai course, today's and upcoming, with 1:1 mentorship, career guidance and placement support, for students, freshers and working professionals. ${formatINR(SUBSCRIPTION_PRICE)}, ${SUBSCRIPTION_DISCOUNT}% off. ${subscriptionRefund.headline}`,
};

const eyebrow = "text-xs font-bold uppercase tracking-[0.14em]";
const section = "py-[clamp(48px,7vw,104px)]";
const h2 = "display text-[clamp(34px,4.4vw,60px)] leading-[0.95] tracking-[-0.045em]";

const Check = ({ className = "text-red-strong" }: { className?: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`mt-0.5 flex-none ${className}`}><path d="M20 6 9 17l-5-5" /></svg>
);

/** Simple line icons, drawn here so the page needs no icon package. */
const icon = (d: ReactNode) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const ICONS = {
  library: icon(<><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5Z" /><path d="M8 7h7M8 11h5" /></>),
  mentor: icon(<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5" /><path d="M16 4.5a3 3 0 0 1 0 6M18 14c1.6.7 2.6 2.4 3 5" /></>),
  compass: icon(<><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>),
  route: icon(<><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></>),
  briefcase: icon(<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></>),
  shield: icon(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>),
  cap: icon(<><path d="m2 9 10-5 10 5-10 5z" /><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" /></>),
  spark: icon(<><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" /></>),
};

const AUDIENCE = [
  { icon: ICONS.cap, who: "College students", line: "Start early, graduate job-ready.", points: ["Mentor plans around your semesters", "Projects for your resume before placements", "Courses picked for your branch and goal"] },
  { icon: ICONS.spark, who: "Freshers", line: "Turn your degree into interview calls.", points: ["A target role and a clear plan", "Portfolio projects recruiters can open", "Resume, LinkedIn and mock interviews"] },
  { icon: ICONS.briefcase, who: "Working professionals", line: "Switch roles or move up.", points: ["AI skills for the role you want next", "Learn at your own pace around work", "Referrals and interview preparation"] },
];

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
  { icon: ICONS.library, title: "Every course, including upcoming ones", body: "One subscription opens the whole Klymb.ai library. New courses open for you the day they launch, at no extra cost." },
  { icon: ICONS.mentor, title: "1:1 mentorship", body: "A mentor of your own who reviews your progress, answers your questions and keeps you on track." },
  { icon: ICONS.compass, title: "Whole career guidance", body: "Choosing a target role, fixing your resume and LinkedIn, and planning what to learn next." },
  { icon: ICONS.route, title: "Courses picked for you", body: "Your mentor suggests the exact Klymb.ai courses to take for the role you want, in the right order." },
  { icon: ICONS.briefcase, title: "Placement support", body: "Referrals, job leads, mock interviews and interview preparation once your recommended courses are done." },
  { icon: ICONS.shield, title: "Interview-call guarantee", body: subscriptionRefund.short },
];

const STEPS = [
  { title: "Subscribe", body: `Pay ${formatINR(SUBSCRIPTION_PRICE)} once. Every course opens on your account straight away.` },
  { title: "Meet your mentor", body: "Your mentor learns your goals, college or work background, and picks your courses." },
  { title: "Learn and build", body: "Finish your recommended courses and projects, with your mentor checking in along the way." },
  { title: "Get interview calls", body: "We prepare you and share referrals and openings. No call in 6 months? Full refund." },
];

const FAQ = [
  { q: "Can college students subscribe?", a: "Yes. Students, freshers and working professionals can all subscribe. Tell us your college, branch and year when you join, and your mentor plans around them." },
  { q: "Which courses are included?", a: "Every Klymb.ai course: the ones open today and the ones still to come, such as Vibe Coding and AI Engineer. A new course opens on your account the day it launches." },
  { q: "How does the refund work?", a: `${subscriptionRefund.headline} ${subscriptionRefund.conditions.join(" ")}` },
  { q: "Is it a one-time payment?", a: `Yes. You pay ${formatINR(SUBSCRIPTION_PRICE)} once, through Razorpay. There is no monthly charge.` },
  { q: "Do you guarantee a job?", a: subscriptionRefund.notAJob },
];

/**
 * The Klymb All-Access subscription: one fee for every course (the library's
 * and the ones to come), mentorship, career guidance and placement support,
 * with a refund if no interview call comes within six months of finishing.
 * Signed out: Google sign-in. Signed in: the join form and Razorpay.
 * Subscribed: a link to the courses.
 *
 * Shown with its price on purpose, even while HIDE_MONEY hides prices
 * elsewhere: this page is the offer.
 */
export default async function SubscriptionPage() {
  const session = await auth();
  const email = verifiedEmailFrom(session);
  const sql = db();

  type Saved = { name: string; phone: string; city: string; experience: string; linkedin: string | null; college: string | null; branch: string | null; study_year: string | null; company: string | null; job_role: string | null };
  let subscribed = false;
  let saved: Saved | null = null;
  if (email && sql) {
    const [seat, reg] = await Promise.all([
      sql.row<{ id: string }>`select id from course.enrollments where email = ${email} and course = ${SUBSCRIPTION} and status = 'active'`,
      sql.row<Saved>`
        select name, phone, city, experience, linkedin, college, branch, study_year, company, job_role
          from course.course_registrations where email = ${email} and course = ${SUBSCRIPTION}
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
    <div className="overflow-x-clip">
      <ChatgptAdVisit landing="subscription" />
      {/* ── Hero: the offer on the left, the way in on the right. ── */}
      <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,56px)]">
        <section id="join" aria-label="Subscribe" className="grid scroll-mt-24 items-start gap-[clamp(28px,4vw,64px)] pb-[clamp(40px,5vw,72px)] pt-[clamp(28px,4.5vw,60px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))]">
          <div className="grid content-start gap-[clamp(20px,2.4vw,30px)]">
            <span className={`${eyebrow} flex flex-wrap items-center gap-2 text-ink/70`}>
              <span className="rounded-full bg-ink px-2.5 py-[5px] text-paper">Subscription</span>{SUBSCRIPTION_NAME}
            </span>
            <h1 className="display -ml-[0.04em] max-w-[15ch] text-[clamp(42px,5.2vw,80px)] leading-[0.92] tracking-[-0.05em]">
              Every course. A mentor. <span className="pr-[0.06em] italic text-red-strong">Interview calls.</span>
            </h1>
            <p className="max-w-[52ch] text-[clamp(17px,1.5vw,21px)] leading-normal text-ink/80">
              One subscription for every Klymb.ai course, including the ones still to come, with 1:1 mentorship, career guidance and placement support.
            </p>

            <ul aria-label="Who it's for" className="flex flex-wrap gap-2">
              {["College students", "Freshers", "Working professionals"].map((w) => (
                <li key={w} className="rounded-full border border-ink/20 bg-card px-3.5 py-1.5 text-sm font-semibold">{w}</li>
              ))}
            </ul>

            <div className="grid max-w-[560px] gap-4 rounded-[22px] bg-card p-[clamp(18px,2vw,24px)] shadow-card">
              <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
                <span className="display text-[clamp(52px,5.6vw,76px)] leading-none tracking-[-0.045em] text-red-strong">{formatINR(SUBSCRIPTION_PRICE)}</span>
                <span className="grid gap-1.5 pb-1.5">
                  <span className="text-[clamp(18px,1.6vw,22px)] text-ink/55 line-through decoration-2">{formatINR(SUBSCRIPTION_MRP)}</span>
                  <span className="w-fit rounded-full bg-red-tint px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-red-deep">{SUBSCRIPTION_DISCOUNT}% off</span>
                </span>
              </div>
              <p className="text-[13px] text-ink/70">Paid once. Every course, today&apos;s and upcoming.</p>
              <ul className="grid gap-2 border-t border-ink/10 pt-4 text-[15px] leading-normal">
                {["All courses, including upcoming Vibe Coding and AI Engineer", "1:1 mentorship and whole career guidance", "Placement support with referrals and mock interviews"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Check />{t}</li>
                ))}
              </ul>
            </div>

            <a href="#guarantee" className="group flex max-w-[560px] items-center gap-3 rounded-2xl bg-ink px-[18px] py-3.5 text-[15px] leading-snug text-paper transition-colors hover:bg-night">
              <span className="flex-none text-red-soft">{ICONS.shield}</span>
              <span>No interview call within 6 months of finishing your recommended courses? <strong className="text-red-soft">100% refund.</strong></span>
              <span aria-hidden="true" className="ml-auto text-paper/60 transition-transform group-hover:translate-x-0.5">→</span>
            </a>
          </div>

          <div className="rounded-3xl bg-surface p-[clamp(20px,3vw,32px)] shadow-card lg:sticky lg:top-28">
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
      </div>

      {/* ── The guarantee, as three steps. ── */}
      <section id="guarantee" aria-label="Interview-call guarantee" className="scroll-mt-24 bg-ink text-paper">
        <div className={`mx-auto max-w-[1320px] px-[clamp(16px,4vw,56px)] ${section}`}>
          <span className={`${eyebrow} text-red-soft`}>Interview-call guarantee</span>
          <h2 className={`${h2} mt-3 max-w-[20ch]`}>No interview call in 6 months? <span className="italic text-red-soft">100% back.</span></h2>
          <ol className="mt-[clamp(28px,4vw,48px)] grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
            {subscriptionRefund.steps.map((s, i) => (
              <li key={s.title} className="grid content-start gap-3 rounded-3xl border border-paper/12 bg-paper/[0.04] p-6">
                <span className="display text-[44px] leading-none tracking-[-0.04em] text-red-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lg font-extrabold">{s.title}</span>
                <span className="text-[15px] leading-relaxed text-paper/75">{s.body}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-[80ch] text-sm leading-relaxed text-paper/60">{subscriptionRefund.notAJob} <a href="#terms" className="underline underline-offset-2">Full refund terms</a>.</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,56px)]">
        {/* ── Who it's for. ── */}
        <section aria-label="Who it's for" className={section}>
          <span className={`${eyebrow} text-red-deep`}>Who it&apos;s for</span>
          <h2 className={`${h2} mt-3 max-w-[18ch]`}>Wherever you are, a plan to your first interview.</h2>
          <div className="mt-[clamp(28px,4vw,48px)] grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]">
            {AUDIENCE.map((a) => (
              <article key={a.who} className="grid content-start gap-4 rounded-3xl bg-card p-[clamp(22px,2.6vw,30px)] shadow-card">
                <span className="grid size-11 place-items-center rounded-2xl bg-red-tint text-red-strong">{a.icon}</span>
                <div className="grid gap-1">
                  <h3 className="text-[22px] font-extrabold tracking-[-0.02em]">{a.who}</h3>
                  <p className="text-[15px] text-ink/70">{a.line}</p>
                </div>
                <ul className="grid gap-2 border-t border-ink/10 pt-4 text-[15px] leading-normal">
                  {a.points.map((p) => <li key={p} className="flex gap-2.5"><Check />{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* ── Upcoming courses. ── */}
        <section aria-label="Upcoming courses" className={`${section} border-t border-ink/10`}>
          <span className={`${eyebrow} text-red-deep`}>Coming soon · included</span>
          <h2 className={`${h2} mt-3 max-w-[18ch]`}>New courses open for you the day they launch.</h2>
          <div className="mt-[clamp(28px,4vw,48px)] grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
            {UPCOMING.map((c, i) => (
              <article key={c.name} className={`relative grid content-start gap-4 overflow-hidden rounded-3xl p-[clamp(24px,3vw,36px)] ${i === 0 ? "bg-red-strong text-white" : "bg-night text-paper"}`}>
                <span aria-hidden="true" className="display pointer-events-none absolute -right-4 -top-6 text-[180px] leading-none tracking-[-0.06em] opacity-[0.08]">{c.name[0]}</span>
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em]">
                  <span className="rounded-full bg-white/15 px-2.5 py-1">Coming soon</span>
                  <span className="opacity-70">{c.tag}</span>
                </div>
                <h3 className="display text-[clamp(34px,3.6vw,52px)] leading-none tracking-[-0.045em]">{c.name}</h3>
                <p className="max-w-[48ch] text-[15px] leading-relaxed opacity-85">{c.summary}</p>
                <ul className="grid gap-2 border-t border-white/15 pt-4 text-[15px] leading-normal">
                  {c.points.map((p) => <li key={p} className="flex gap-2.5"><Check className={i === 0 ? "text-white" : "text-red-soft"} />{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
          {available.length > 0 && (
            <div className="mt-8 grid gap-3">
              <span className="text-sm font-bold">Open today</span>
              <ul className="flex flex-wrap gap-2">
                {available.map((c) => (
                  <li key={c.slug}>
                    {c.href
                      ? <Link href={c.href} className="block rounded-full border border-ink/20 bg-card px-3.5 py-1.5 text-sm transition-colors hover:border-ink">{c.name}</Link>
                      : <span className="block rounded-full border border-ink/20 bg-card px-3.5 py-1.5 text-sm">{c.name}</span>}
                  </li>
                ))}
                <li><Link href="/courses" className="block rounded-full px-3.5 py-1.5 text-sm font-bold text-red-deep underline underline-offset-2">See the full library →</Link></li>
              </ul>
            </div>
          )}
        </section>

        {/* ── What you get. ── */}
        <section aria-label="What you get" className={`${section} border-t border-ink/10`}>
          <span className={`${eyebrow} text-red-deep`}>What you get</span>
          <h2 className={`${h2} mt-3 max-w-[16ch]`}>Everything in one subscription.</h2>
          <div className="mt-[clamp(28px,4vw,48px)] grid gap-px overflow-hidden rounded-3xl bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b) => (
              <div key={b.title} className="grid content-start gap-3 bg-paper p-[clamp(22px,2.6vw,30px)]">
                <span className="text-red-strong">{b.icon}</span>
                <span className="text-[19px] font-extrabold tracking-[-0.015em]">{b.title}</span>
                <span className="text-[15px] leading-relaxed text-ink/75">{b.body}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works. ── */}
        <section aria-label="How it works" className={`${section} border-t border-ink/10`}>
          <span className={`${eyebrow} text-red-deep`}>How it works</span>
          <h2 className={`${h2} mt-3 max-w-[16ch]`}>From subscribing to interviewing.</h2>
          <ol className="mt-[clamp(28px,4vw,48px)] grid gap-x-6 gap-y-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))]">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid content-start gap-2 border-t-2 border-ink pt-4">
                <span className="display text-[clamp(36px,3.6vw,52px)] leading-none tracking-[-0.04em] text-red-strong">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lg font-extrabold">{s.title}</span>
                <span className="text-[15px] leading-relaxed text-ink/75">{s.body}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Terms and FAQ. ── */}
        <section aria-label="Refund terms and questions" className={`${section} grid gap-[clamp(28px,4vw,64px)] border-t border-ink/10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]`}>
          <div id="terms" className="grid scroll-mt-24 content-start gap-4">
            <span className={`${eyebrow} text-red-deep`}>Refund terms</span>
            <p className="display text-[clamp(26px,2.6vw,36px)] leading-[1.05] tracking-[-0.035em]">{subscriptionRefund.headline}</p>
            <ul className="grid gap-2.5 text-[15px] leading-relaxed text-ink/80">
              {subscriptionRefund.conditions.map((c) => <li key={c} className="flex gap-2.5"><Check />{c}</li>)}
            </ul>
            <p className="text-sm leading-relaxed text-ink/65">{subscriptionRefund.payout} {subscriptionRefund.notAJob}</p>
          </div>
          <div className="grid content-start gap-4">
            <span className={`${eyebrow} text-red-deep`}>Questions</span>
            <div className="divide-y divide-ink/15 border-y border-ink/15">
              {FAQ.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="grid size-7 flex-none place-items-center rounded-full border border-ink/20 text-lg leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ── Last call. ── */}
      <section aria-label="Subscribe" className="bg-red-strong text-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6 px-[clamp(16px,4vw,56px)] py-[clamp(40px,5vw,72px)]">
          <div className="grid gap-2">
            <p className="display text-[clamp(30px,3.6vw,50px)] leading-[0.95] tracking-[-0.045em]">Every course. One price. {formatINR(SUBSCRIPTION_PRICE)}.</p>
            <p className="text-[15px] text-white/75"><span className="line-through">{formatINR(SUBSCRIPTION_MRP)}</span> · {SUBSCRIPTION_DISCOUNT}% off · {subscriptionRefund.short}</p>
          </div>
          <a href="#join" className="flex items-center gap-3 rounded-full bg-white px-7 py-4 text-[17px] font-extrabold text-red-strong transition-transform hover:-translate-y-0.5">
            Subscribe now <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </div>
  );
}
