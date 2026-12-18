import Link from "next/link";
import { BTN_PRIMARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { CourseVideo } from "./CourseVideo";
import { courseTitle, home, mediaSlug, moduleLabel, modules, sectionHref } from "./course";

export default function CoursePreview() {
  return (
    <>
      <OrgPageHead title={courseTitle} meta={<><span>6 modules · Capstone project</span><span>Self-paced</span></>} />
      <section aria-label="Course introduction" className={`${PANEL} grid items-center gap-6 p-5 sm:p-6 lg:grid-cols-2 lg:gap-10`}>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wide text-red-strong">Course introduction · 2:25</h2>
          <p className="mt-3 text-lg font-semibold text-balance">Build an assistant that answers from your own documents and shows where each answer came from.</p>
          <p className="mt-3 leading-6 text-muted">
            Start with a support question a model gets wrong. Then use retrieval-augmented generation (RAG) to find the right passage, answer from it and test the result.
          </p>
          <Link href={sectionHref("1")} className={`${BTN_PRIMARY} mt-5 min-h-11`}>Start with Module 1 <span aria-hidden="true">→</span></Link>
        </div>
        <div className="overflow-hidden rounded-md border border-line/30">
          <CourseVideo slug="introduction" title="Course introduction" />
        </div>
      </section>
      <h2 className="mb-4 mt-9 text-lg font-semibold">What’s in it</h2>
      <ol className={`${PANEL} divide-y divide-line/20`}>
        {modules.map(({ id, sections, title, summary }) => {
          const seconds = sections.reduce((total, section) => {
            if (!section.duration) return total;
            const [min, sec] = section.duration.split(":").map(Number);
            return total + min * 60 + sec;
          }, 0);
          const count = sections.length - 2;
          return (
            <li key={id}>
              <Link href={sectionHref(id)} className="group flex items-center gap-4 p-5 hover:bg-slate-50">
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
                </div>
                <span className="text-sm font-semibold text-[#1f4fd1]"><span className="hidden sm:inline">Preview </span>→</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
