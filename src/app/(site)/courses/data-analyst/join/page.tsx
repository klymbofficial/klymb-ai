import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { AnalystJoinForm } from "@/components/analyst/AnalystJoinForm";
import { AnalystRoute, type RouteTile } from "@/components/analyst/AnalystRoute";
import { AnalystSignIn } from "@/components/analyst/AnalystSignIn";
import { ANALYST_OPENINGS } from "@/data/analyst-openings";
import { ANALYST_ROUTE, PART_WORDS } from "@/data/analyst-route";
import { isListed } from "@/data/course-cards";
import { getCourse } from "@/data/courses/registry";
import { analystOffer } from "@/data/legal";
import { hasCourseAccess } from "@/lib/access";
import { ANALYST_COURSE, ANALYST_PATH, ANALYST_PRICE, freePreview } from "@/lib/analyst-course";
import { readRegistration } from "@/lib/analyst-registration";
import { formatINR } from "@/lib/format";
import { INDIA_DIAL, inAppBrowser, splitPhone } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";

const about = { title: "Join the Data Analyst course", description: `${analystOffer.promise} 16 modules on data analysis, privacy and security.` };

export const metadata: Metadata = { ...about, ...shareTags(ANALYST_COURSE, about), robots: { index: false, follow: true } };

const eyebrow = "text-xs uppercase tracking-[0.12em] text-ink/70";
const check = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 text-red-strong"><path d="M20 6 9 17l-5-5" /></svg>
);

/**
 * Where the Data Analyst course is joined and bought. Signed out: Google
 * sign-in, which comes back here. Signed in, not enrolled: the join form, free,
 * which opens the free part of Module 1; the fee is not mentioned. Enrolled
 * but not paid (they reached the end of the free part, or opened a later
 * module): the fee and the payment window. With a seat: straight to the course. The site header above is the
 * site's own; the page below it follows the Claude Design join layout.
 */
export default async function JoinAnalystCoursePage() {
  const course = getCourse(ANALYST_COURSE);
  if (!course || !isListed(course.slug)) redirect("/courses");
  const first = `/learn/courses/${course.slug}/${course.modules[0].slug}`;

  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (email && (await hasCourseAccess(email, ANALYST_COURSE))) redirect(first);

  // Enrolled (free) already? Then this page is the pay step.
  const saved = email ? await readRegistration(email) : null;
  const paying = !!saved;
  // After paying they carry on where the free part stopped.
  const firstLocked = freePreview(course.modules[0].blocks).length;
  const nextSection = course.modules[0].blocks[firstLocked];
  const resume = nextSection?.type === "h2" ? `${first}#${nextSection.id}` : first;
  const { dial, number } = splitPhone(saved?.phone);
  const initial = {
    name: saved?.name ?? session?.user?.name ?? "",
    dial: saved ? dial : INDIA_DIAL,
    phone: saved ? number : "",
    city: saved?.city ?? "",
    experience: saved?.experience ?? "",
    linkedin: saved?.linkedin ?? "",
  };
  const inApp = inAppBrowser((await headers()).get("user-agent") ?? "");

  const tiles: RouteTile[] = course.modules.map((m, i) => {
    const r = ANALYST_ROUTE[m.slug];
    return { n: String(i + 1).padStart(2, "0"), title: r?.short ?? m.title, part: r?.part ?? "Course" };
  });

  return (
    <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,56px)]">
      <section id="join" aria-label="Join" className="grid scroll-mt-24 items-start gap-[clamp(28px,4vw,64px)] pb-[clamp(32px,4vw,56px)] pt-[clamp(32px,5vw,64px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))]">
        <div className="grid content-start gap-[clamp(20px,2.5vw,32px)]">
          <span className={`${eyebrow} flex flex-wrap items-center gap-2`}>
            <span className="rounded-full bg-ink px-2.5 py-[5px] text-paper">Job-oriented</span>Data Analyst course
          </span>
          {/* The design's headline said "Get hired." This one says what the course promises: an interview. */}
          <h1 className="display -ml-[0.04em] max-w-[13ch] text-[clamp(44px,6.4vw,104px)] leading-[0.9] tracking-[-0.055em]">
            Complete the course. Get the <span className="pr-[0.06em] italic text-red-strong">interview.</span>
          </h1>
          <p className="max-w-[52ch] text-[clamp(17px,1.5vw,21px)] leading-normal text-ink/80">
            {course.modules.length} modules that take you from raw data to clear answers: SQL, statistics, dashboards, and how to keep data safe and trusted.
          </p>

          <div className="grid max-w-[600px] items-center gap-x-[22px] gap-y-4 rounded-[20px] border border-ink/30 bg-white px-5 py-4 shadow-sm [grid-template-columns:auto_minmax(0,1fr)]">
            <Image src="/partners/digikraft-360.png" alt="Digikraft 360°" width={661} height={293} priority className="block h-auto w-[clamp(120px,14vw,160px)]" />
            <div className="grid gap-1 border-l border-ink/30 pl-5">
              <span className="text-xs uppercase tracking-[0.12em] text-red-deep">Hiring partner</span>
              <span className="text-[15px] leading-snug">Built with Digikraft 360° for the analysts they hire. Finish the course and interview for their open roles.</span>
            </div>
          </div>

          <dl className="grid max-w-[560px] grid-cols-3 border-t-2 border-ink">
            <div className="grid gap-1 pr-4 pt-3.5"><dt className="order-2 text-[13px] text-ink/70">modules</dt><dd className="display text-[clamp(30px,3.2vw,44px)] leading-none tracking-[-0.04em]">{course.modules.length}</dd></div>
            <div className="grid gap-1 border-l border-ink/30 px-4 pt-3.5"><dt className="order-2 text-[13px] text-ink/70">at your own pace</dt><dd className="display text-[clamp(30px,3.2vw,44px)] leading-none tracking-[-0.04em]">~8h</dd></div>
            {paying
              ? <div className="grid gap-1 border-l border-ink/30 pl-4 pt-3.5"><dt className="order-2 text-[13px] text-ink/70">paid once</dt><dd className="display text-[clamp(30px,3.2vw,44px)] leading-none tracking-[-0.04em] text-red-strong">{formatINR(ANALYST_PRICE)}</dd></div>
              : <div className="grid gap-1 border-l border-ink/30 pl-4 pt-3.5"><dt className="order-2 text-[13px] text-ink/70">guaranteed interview</dt><dd className="display text-[clamp(30px,3.2vw,44px)] leading-none tracking-[-0.04em] text-red-strong">1</dd></div>}
          </dl>

          <div className="grid max-w-[560px] gap-3">
            <span className={eyebrow}>By the end, you can</span>
            <ul className="grid gap-2.5 text-[15px] leading-normal">
              {[
                "Query data with SQL, prepare it for analysis, and avoid the usual traps",
                "Analyse data soundly, separating association from causation, and present it honestly",
                "Explain India's DPDP Act and Rules, and settle the lawful basis for each use",
              ].map((t) => <li key={t} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5">{check}{t}</li>)}
            </ul>
          </div>

          <p className="flex max-w-[560px] items-center gap-3 rounded-2xl bg-ink px-[18px] py-3.5 text-[15px] leading-snug text-paper">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-red-soft"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /><rect width="20" height="14" x="2" y="6" rx="2" /></svg>
            <span>Finish all {course.modules.length} modules and you are guaranteed an <strong className="text-red-soft">interview with Digikraft 360°</strong> for their data analyst roles.</span>
          </p>
        </div>

        <div className="rounded-3xl bg-surface p-[clamp(20px,3vw,32px)] shadow-card">
          {email
            ? <AnalystJoinForm initial={initial} email={email} firstModuleHref={paying ? resume : first} mode={paying ? "pay" : "enrol"} modules={course.modules.length} />
            : <AnalystSignIn inApp={inApp} />}
        </div>
      </section>

      <AnalystRoute tiles={tiles} partWords={PART_WORDS} finishing={analystOffer.finishing} notAJob={analystOffer.notAJob} />

      <section aria-label="What you get" className="pb-[clamp(48px,6vw,88px)]">
        <div className="mb-2 border-t-2 border-ink pt-3.5"><span className="text-xs uppercase tracking-[0.12em]">What you get</span></div>
        <div className="grid gap-x-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))]">
          <div className="grid gap-2.5 border-b border-ink/30 py-5"><span className="display text-[clamp(22px,2vw,28px)] leading-[1.05] tracking-[-0.03em]">{course.modules.length} modules, about 8 hours.</span><span className="text-[15px] leading-relaxed text-ink/80">Worked examples, quizzes and exercises with model answers, and a capstone.</span></div>
          <div className="grid gap-2.5 border-b border-ink/30 py-5"><span className="display text-[clamp(22px,2vw,28px)] leading-[1.05] tracking-[-0.03em]">A guaranteed <span className="italic text-red-strong">interview.</span></span><span className="text-[15px] leading-relaxed text-ink/80">{analystOffer.promise}</span></div>
          <div className="grid gap-2.5 border-b border-ink/30 py-5"><span className="display text-[clamp(22px,2vw,28px)] leading-[1.05] tracking-[-0.03em]">Yours to keep.</span><span className="text-[15px] leading-relaxed text-ink/80">Read it at your own pace, on any device, with your progress saved.</span></div>
        </div>

        {ANALYST_OPENINGS.length > 0 && (
          <ul className="mt-7 max-w-[72ch] divide-y divide-ink/20 border-y border-ink/20 text-[15px]">
            {ANALYST_OPENINGS.map((o) => (
              <li key={`${o.title}-${o.where}`} className="py-3">
                <p className="font-bold">{o.title} <span className="font-normal text-muted">· {o.where}</span></p>
                <p className="text-muted">{o.summary}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-7 max-w-[72ch] text-sm leading-relaxed text-ink/75">
          {ANALYST_OPENINGS.length === 0 && "Open roles are shared when you ask for your interview. "}
          {paying && <>{analystOffer.refund} Full terms in the <Link href="/refund-policy" className="underline underline-offset-2">refund policy</Link>. </>}
          Already enrolled? <Link href={ANALYST_PATH} className="underline underline-offset-2">Go to the course</Link>.
        </p>
      </section>
    </div>
  );
}
