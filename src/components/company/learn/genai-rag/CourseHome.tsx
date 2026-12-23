import clsx from "clsx";
import { OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { FinalCard, UpNextCard } from "@/components/company/learn/LearnerParts";
import { CourseVideo } from "@/app/course-preview/genai-rag/CourseVideo";
import { modulesFor } from "@/app/course-preview/genai-rag/course";
import { GENAI, GENAI_FINAL, courseInfo, type EngineeringCourse } from "@/data/genai-rag/catalog";
import { TOTAL_LESSONS, courseOutline, lessonsDone, nextUp, videoLeft } from "@/data/genai-rag/outline";
import type { Progress } from "@/data/genai-rag/progress";
import { durationText, pacePlan } from "@/lib/company/learner-plan";
import { CourseSyllabus } from "./Outline";

/** What a learner's page adds to the preview: where the course sits, who assigned it and by when. */
export interface LearnerFacts { back: { href: string; label: string }; company: string; dueOn: string | null; assignedAt: string | null; meta: React.ReactNode }

/**
 * The Gen AI and Agentic AI course home, laid out like System Design's (user,
 * 22 Dec): what's next, three numbers, the whole course as a checklist, and
 * how it works beside it.
 */
export function CourseHome({ course = GENAI, home = courseInfo[course].preview, progress, learner }: {
  course?: EngineeringCourse; home?: string; progress?: Progress | null; learner?: LearnerFacts;
}) {
  const modules = modulesFor(course);
  const { title, duration, lead, overview } = courseInfo[course];
  const passed = progress ? lessonsDone(modules, progress) : 0;
  const scores = progress?.checks.flatMap(c => c.best === null ? [] : [c.best]) ?? [];
  const triesLeft = GENAI_FINAL.tries - (progress?.final.tries ?? 0);
  const allLessons = passed >= TOTAL_LESSONS;
  return (
    <>
      <OrgPageHead
        crumbs={learner && [learner.back, { label: title }]} title={title}
        meta={learner?.meta ?? <><span>{TOTAL_LESSONS} lessons · {modules.length} modules</span><span>Self-paced</span></>}
      />
      <UpNextCard
        step={nextUp(course, home, progress)} passed={passed} total={TOTAL_LESSONS} done={!!progress?.certified} preview={!progress}
        note={!progress ? "" : progress.certified ? "Course complete." : allLessons ? "All lessons done. Finish the assignments, then the final." : `About ${durationText(videoLeft(modules, progress))} of video left, plus the labs.`}
        plan={progress && learner && !allLessons ? pacePlan({ total: TOTAL_LESSONS, passed, dueOn: learner.dueOn, assignedAt: learner.assignedAt, now: new Date() }) : null}
      />

      {progress && (
        <dl className="mt-4 grid grid-cols-3 gap-3">
          {[
            ["Lessons done", `${passed} / ${TOTAL_LESSONS}`],
            ["Average assignment score", scores.length ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%` : "—"],
            ["Final assessment", progress.final.best !== null ? `${progress.final.best}%` : progress.ready ? "Ready" : "Locked"],
          ].map(([k, v]) => (
            <div key={k} className={clsx(PANEL, "px-4 py-3")}>
              <dt className="text-xs font-semibold text-muted">{k}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="content-title" className="flex min-w-0 flex-col gap-4">
          <h2 id="content-title" className="text-lg font-bold">Course content</h2>
          <details className={clsx(PANEL, "overflow-hidden")}>
            <summary className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2 hover:bg-slate-50">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line/50 text-xs font-bold">▶</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Course introduction</span><span className="block text-xs text-muted">{duration} video</span></span>
              <span className="text-sm text-muted">Watch</span>
            </summary>
            <CourseVideo base={home} slug="introduction" title="Course introduction" autoStart={false} />
            <div className="p-5"><p className="font-semibold">{lead}</p><p className="mt-2 text-sm leading-6 text-muted">{overview}</p></div>
          </details>
          <CourseSyllabus outline={courseOutline(course, home, progress)} />
          <FinalCard
            state={progress?.certified ? "done" : !progress || (progress.ready && triesLeft > 0) ? "now" : "closed"}
            note={<>30 questions · {GENAI_FINAL.mark}% to pass · {GENAI_FINAL.tries} attempts, your best score counts{progress && progress.final.best !== null && <> · best {progress.final.best}% in {progress.final.tries} {progress.final.tries === 1 ? "try" : "tries"}</>}</>}
            action={progress?.certified ? { href: `${home}/certificate`, label: "View certificate" }
              : !progress ? { href: `${home}/labs/final`, label: "Preview the final" }
              : !progress.ready ? "Unlocks after all 6 assignments"
              : triesLeft > 0 ? { href: `${home}/labs/final`, label: progress.final.tries ? "Retake the final" : "Start the final" }
              : "All three attempts are used"}
          />
        </section>
        <aside aria-labelledby="how-title" className={clsx(PANEL, "p-5 text-sm lg:sticky lg:top-6")}>
          <h2 id="how-title" className="font-bold">How this course works</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              ["Watch and read", "Each lesson is a short video with notes under it."],
              ["Do its lab", "A hands-on exercise, then five ungraded questions. Submitting them finishes the lesson."],
              ["Pass the module assignment", "7 of 10 to pass. The next module opens straight away."],
              ["Take the final", `After all six modules: ${GENAI_FINAL.mark}% to pass, and a certificate with your name.`],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-tint text-xs font-bold text-red-strong">{i + 1}</span>
                <span><strong className="block font-semibold">{t}</strong><span className="text-muted">{b}</span></span>
              </li>
            ))}
          </ol>
          {learner && <p className="mt-4 border-t border-line/25 pt-4 text-muted">{learner.company} can see the lessons you finish, your scores and when you were last active.</p>}
        </aside>
      </div>
    </>
  );
}
