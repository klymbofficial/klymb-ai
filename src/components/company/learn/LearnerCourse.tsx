import clsx from "clsx";
import Link from "next/link";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { ProgressMeter } from "@/components/company/OrgCharts";
import { AssignmentMeta, FinalRow, Syllabus, UpNext, learnBase, nextStep } from "@/components/company/learn/LearnerParts";
import { libraryCourses } from "@/data/course-cards";
import type { LearnerRecord } from "@/lib/company/learner-data";
import { PASS_MARK } from "@/lib/course-app";

/**
 * An employee's course (user, 26 Nov): one card that says what to do next,
 * then the whole course as a checklist, with how it works beside it. Nothing
 * from the public course's sales side: no refund, referral, community or streak.
 */
export function LearnerCourseHome({ slug, me, company, home }: { slug: string; me: LearnerRecord; company: string; home: string }) {
  const scored = [...me.checks.values()];
  const avg = scored.length ? Math.round(scored.reduce((s, c) => s + c.bestScore, 0) / scored.length) : null;
  return (
    <>
      <OrgPageHead crumbs={[{ href: home, label: "My Upskill" }, { label: me.course.title }]} title={me.course.title} meta={<AssignmentMeta me={me} company={company} />} />
      <UpNext slug={slug} me={me} />

      <dl className="mt-4 grid grid-cols-3 gap-3">
        {[
          ["Lessons passed", `${me.passed.size} / ${me.course.lessons.length}`],
          ["Average check score", avg === null ? "—" : `${avg}%`],
          ["Final assessment", me.finalBest === null ? (me.passed.size >= me.course.lessons.length ? "Ready" : "Locked") : `${me.finalBest}%`],
        ].map(([k, v]) => (
          <div key={k} className={clsx(PANEL, "px-4 py-3")}>
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="content-title" className="flex min-w-0 flex-col gap-4">
          <h2 id="content-title" className="text-lg font-bold">Course content</h2>
          <Syllabus slug={slug} me={me} />
          <FinalRow slug={slug} me={me} />
        </section>
        <aside aria-labelledby="how-title" className={clsx(PANEL, "p-5 text-sm lg:sticky lg:top-6")}>
          <h2 id="how-title" className="font-bold">How this course works</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              ["Watch a short video", "Each lesson is one video, a few minutes long."],
              ["Pass its quick check", `${Math.round(PASS_MARK * 100)}% to pass. The next lesson opens straight away, so go at your own pace.`],
              ["Take the final", `After every lesson: ${me.course.finalMark}% to pass, and a certificate with your name.`],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-tint text-xs font-bold text-red-strong">{i + 1}</span>
                <span><strong className="block font-semibold">{t}</strong><span className="text-muted">{b}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line/25 pt-4 text-muted">{company} can see the lessons you pass, your scores and when you were last active.</p>
        </aside>
      </div>
    </>
  );
}

/** One assigned course on My Upskill, on the B2C library's card (user, 13 Dec): the due date, progress, and the next step in one tap. */
export function MyCourseCard({ slug, me, company }: { slug: string; me: LearnerRecord; company: string }) {
  const step = nextStep(slug, me);
  const total = me.course.lessons.length;
  const details = learnBase(slug, me.course.slug);
  // Every tracked course is a library course.
  const course = libraryCourses.find((c) => c.slug === me.course.slug)!;
  return (
    <li>
      <LibraryCard
        course={course}
        org={{
          href: step.href ?? details,
          cta: step.href ? step.label : "Course details",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted"><AssignmentMeta me={me} company={company} /></div>
              <div className="flex items-center gap-3">
                <div className="flex-1"><ProgressMeter value={me.passed.size} total={total} label="Lessons passed" color={me.certifiedAt ? "#15803d" : "#83050b"} /></div>
                <span className="tabular-nums text-muted">{me.passed.size} of {total} lessons</span>
              </div>
              <p><span className="text-muted">{step.eyebrow.replace(/^Up next · /, "Next: ")}</span>{step.href && me.next && !me.certifiedAt ? <> · <span className="font-semibold">{step.title}</span></> : null}</p>
              {/* The whole card is one link, so this one sits above its cover. */}
              {step.href && <Link href={details} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Course details</Link>}
            </div>
          ),
        }}
      />
    </li>
  );
}
