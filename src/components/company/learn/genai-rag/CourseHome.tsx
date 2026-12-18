import Link from "next/link";
import { BTN_PRIMARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { CourseVideo } from "@/app/course-preview/genai-rag/CourseVideo";
import { courseTitle, home as previewHome, mediaSlug, moduleLabel, modules, sectionHref } from "@/app/course-preview/genai-rag/course";

import type { Progress } from "@/data/genai-rag/progress";
import { GENAI_FINAL } from "@/data/genai-rag/catalog";
import { ActivityLink } from "./Activity";

export function CourseHome({ home = previewHome, progress, due }: {
  home?: string; progress?: Progress | null; due?: string;
}) {
  const next = progress?.checks.findIndex(check => !check.passedAt) ?? 0;
  const current = next < 0 ? "capstone" : String(next + 1);
  const missing = next >= 0 && progress ? progress.missing(next + 1) : [];
  const started = progress?.steps.some(step => step.module === next + 1);
  const resume = progress?.certified ? home + "/certificate" : next < 0 || !started
    ? sectionHref(current, "overview", home)
    : missing.length ? sectionHref(current, missing[0].replace(".", "-"), home) : home + "/labs/check-" + current;
  const action = progress?.certified ? "View certificate" : next < 0 ? "Open capstone" : started
    ? (missing.length ? "Continue lesson " + missing[0] : "Open Module " + current + " assignment")
    : "Start with Module " + current;
  return (
    <>
      <OrgPageHead title={courseTitle} meta={<><span>6 modules · Capstone project</span><span>Self-paced</span>{due && <span>{due}</span>}</>} />
      <section aria-label="Course introduction" className={`${PANEL} grid items-center gap-6 p-5 sm:p-6 lg:grid-cols-2 lg:gap-10`}>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wide text-red-strong">Course introduction · 2:25</h2>
          <p className="mt-3 text-lg font-semibold text-balance">Build an assistant that answers from your own documents and shows where each answer came from.</p>
          <p className="mt-3 leading-6 text-muted">
            Start with a support question a model gets wrong. Then use retrieval-augmented generation (RAG) to find the right passage, answer from it and test the result.
          </p>
          <p className="mt-3 text-sm leading-6">Submit all five answers in each ungraded lab. Pass each module assignment with 7 of 10 to open the next module.</p>
          {progress && <div className="mt-4 text-sm font-semibold">
            {progress.done} of 6 modules completed
            <progress aria-label="Modules completed" max={6} value={progress.done} className="mt-1 block h-2 w-full accent-green-700" />
          </div>}
          <Link href={resume} className={`${BTN_PRIMARY} mt-5 min-h-11`}>{action} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="overflow-hidden rounded-md border border-line/30">
          <CourseVideo base={home} slug="introduction" title="Course introduction" />
        </div>
      </section>
      <h2 className="mb-4 mt-9 text-lg font-semibold">What’s in it</h2>
      <ol className={`${PANEL} divide-y divide-line/20`}>
        {modules.map(({ id, sections, title, summary }, index) => {
          const score = progress?.checks[index];
          const no = index + 1;
          const locked = progress && !progress.open(no);
          const seconds = sections.reduce((total, section) => {
            if (!section.duration) return total;
            const [min, sec] = section.duration.split(":").map(Number);
            return total + min * 60 + sec;
          }, 0);
          const count = sections.length - 2;
          if (locked) return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 p-5 text-muted">
              <p className="font-semibold">{moduleLabel(id)} · {title}</p>
              <span className="text-sm">Locked · Pass Module {index} first</span>
            </li>
          );
          return (
            <li key={id}>
              <Link href={sectionHref(id, "overview", home)} className="group flex items-center gap-4 p-5 hover:bg-slate-50">
                {seconds > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local preview thumbnail
                  <img alt="" src={`${home}/media/${mediaSlug(id, "overview")}.jpg`} width={128} height={72} className="hidden rounded border border-line/30 sm:block" />
                ) : (
                  <span aria-hidden="true" className="hidden h-[72px] w-32 place-items-center rounded border border-line/30 bg-slate-50 text-sm font-semibold text-muted sm:grid">
                    {id === "6" ? "Workbook" : "Project"}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">
                    {moduleLabel(id)} · {id === "capstone" ? "5 parts · 3 hours" :
                      `${seconds ? Math.round(seconds / 60) + " min video" : "Video coming soon"} · ${count} lessons · ${count} labs`}
                  </p>
                  <h3 className="mt-1 font-semibold group-hover:underline">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{summary}</p>
                  {progress && score && <p className="mt-2 text-sm font-medium">
                    {count - progress.missing(no).length}/{count} labs submitted
                    {seconds > 0 && ` · ${sections.filter(s => progress.has(no, "video:" + s.slug)).length}/${sections.length} videos watched`}
                    {score.best !== null && ` · Assignment best ${score.best}% · ${score.tries} attempts`}
                  </p>}
                </div>
                <span className="text-sm font-semibold text-[#1f4fd1]"><span className="hidden sm:inline">{!progress ? "Preview" : score?.passedAt ? "✓ Passed" : "Open"} </span>→</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {progress?.certified ? (
        <Link className={`${BTN_PRIMARY} mt-5`} href={home + "/certificate"}>View certificate · Final {progress.final.best}% →</Link>
      ) : !progress || progress.canAttempt(6, "final") ? (
        <ActivityLink title="Final assessment" href={home + "/labs/final"} score={progress?.final}
          note={`30 questions · 70% to pass · ${GENAI_FINAL.tries - (progress?.final.tries ?? 0)} attempts remaining`} />
      ) : (
        <p className={`${PANEL} mt-5 p-5 text-sm`}>{progress.ready ? `Final assessment · Best ${progress.final.best}%. All three attempts used. Contact your company admin.` : "Final assessment · Pass all six module assignments to unlock."}</p>
      )}
    </>
  );
}
