import clsx from "clsx";
import Link from "next/link";
import { BTN_PRIMARY, BTN_SECONDARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { CourseShell } from "@/components/company/learn/trust-ops/CourseNav";
import { KnowledgeCheck } from "@/components/company/learn/trust-ops/KnowledgeCheck";
import { LessonBlocks } from "@/components/company/learn/trust-ops/LessonBlocks";
import { ContinueLink, LessonReading } from "@/components/company/learn/trust-ops/Reading";
import { HowThisWorks, Walkthrough } from "@/components/company/learn/trust-ops/Walkthrough";
import type { Section } from "@/data/genai-rag/types";
import { readMinutes } from "@/data/trust-ops/lessons";
import { courseTitle, home as previewHome, mediaSlug, moduleLabel, modules, sectionHref, type CourseModule } from "./course";
import { CourseVideo } from "./CourseVideo";
import { Worksheet } from "./Worksheet";
import { activity } from "@/data/genai-rag/questions";
import { publicLab } from "@/lib/trust-ops/scoring";
import { Practice } from "@/components/company/learn/genai-rag/Practice";
import { ActivityLink } from "@/components/company/learn/genai-rag/Activity";
import { ReadButton } from "@/components/company/learn/genai-rag/Completion";
import { genaiHome } from "@/data/genai-rag/catalog";
import type { Progress } from "@/data/genai-rag/progress";

const tour = [
  { target: "course-nav", title: "Course contents", body: "Open any lesson from here. You can also jump straight to a worksheet." },
  { target: "lesson-video", title: "Watch this section", body: "Each video covers just this section. English captions are available in the player." },
  { target: "lesson-kc", title: "Check your understanding", body: "Try each question before revealing the workbook answer." },
  { target: "lesson-lab", title: "Your worksheet", body: "Follow the steps, record your results and download the worksheet before closing the tab." },
  { target: "lesson-next", title: "Keep going", body: "Use the links below the reading to move between sections." },
];

function label(section: Section) {
  return section.lab ? `${section.lab.no} ${section.title}` : section.title;
}

function Contents({ unit, current, home, progress }: { unit: CourseModule; current: Section; home: string; progress?: Progress | null }) {
  return (
    <nav aria-label="Course contents" className="text-sm">
      <Link href={home} className="mb-2 block rounded-md px-2 py-2 font-semibold text-muted hover:bg-slate-100">← Course home</Link>
      {modules.map(({ id, title, sections }, index) => progress && !progress.open(index + 1) ? (
        <p key={id} className="p-2 text-muted">{moduleLabel(id)} · Locked</p>
      ) : (
        <details key={id} open={id === unit.id} suppressHydrationWarning>
          <summary className="cursor-pointer rounded-md px-2 py-2 font-semibold hover:bg-slate-100">
            {moduleLabel(id)} · {title}
          </summary>
          <ol className="ml-3 border-l border-line/30 pl-2">
            {sections.map(section => (
              <li key={section.slug}>
                <Link
                  href={sectionHref(id, section.slug, home)}
                  aria-current={section === current ? "page" : undefined}
                  className={clsx("flex min-h-10 items-baseline justify-between gap-2 rounded-md p-2",
                    section === current ? "bg-red-tint font-semibold text-red-strong" : "hover:bg-slate-100")}
                >
                  <span>{progress?.has(index + 1, "read:" + section.slug) && "✓ "}{label(section)}</span>
                  {section.duration && <span className="text-xs tabular-nums text-muted">{section.duration}</span>}
                </Link>
              </li>
            ))}
            {id !== "capstone" && <li>
              <Link href={progress?.missing(index + 1).length ? sectionHref(id, "summary", home) + "#assignment" : `${home}/labs/check-${id}`} className="block rounded-md p-2 font-semibold hover:bg-slate-100">
                {progress?.checks[index].passedAt && "✓ "}Module {id} assignment{progress?.missing(index + 1).length ? " · Locked" : ""}
              </Link>
            </li>}
          </ol>
        </details>
      ))}
      <details className="mt-2" suppressHydrationWarning>
        <summary className="cursor-pointer p-2 font-semibold">{unit.id === "capstone" ? "Project checklists" : "Practice labs"}</summary>
        {unit.sections.map(({ lab, slug, title }) => lab && (
          <Link key={slug} className="block rounded-md p-2 hover:bg-slate-100" href={`${sectionHref(unit.id, slug, home)}#lab`}>
            {progress?.labDone(Number(unit.id), lab.no) && "✓ "}{lab.no} · {unit.id === "capstone" ? title : lab.title}
          </Link>
        ))}
      </details>
      <a className="block p-2 font-semibold text-[#1f4fd1] hover:underline" href={`${home}/media/${mediaSlug(unit.id, "workbook.pdf")}`} download={`${moduleLabel(unit.id).replace(" ", "-")}-workbook.pdf`}>
        Download workbook (PDF)
      </a>
    </nav>
  );
}

export function ModuleSection({ unit, section, company, progress, scope = "preview" }: {
  unit: CourseModule; section: Section; company?: string; progress?: Progress | null; scope?: string;
}) {
  const home = company ? genaiHome(company) : previewHome;
  const href = (id: string, section?: string) => sectionHref(id, section, home);
  const { id, title: moduleTitle, sections } = unit;
  const position = modules.indexOf(unit);
  const previousUnit = modules[position - 1];
  const nextUnit = modules[position + 1];
  const name = moduleLabel(id);
  const project = id === "capstone";
  const count = sections.length - 2;
  const practice = project ? "Checklist" : "Lab";
  const index = sections.indexOf(section);
  const previous = sections[index - 1];
  const next = sections[index + 1];
  const { slug, lab, title, duration, blocks } = section;
  const overview = slug === "overview";
  const number = lab?.no ?? `${id}.S`;
  const minutes = readMinutes({ no: number, title, minutes: null, blocks });
  const crumbs = [{ label: courseTitle, href: home }];
  const practiceLab = lab && !project ? activity(slug) : null;
  const missing = project ? [] : progress?.missing(position + 1) ?? [];
  const tracking = company && progress ? { company, id, section: slug } : null;
  const tourId = lab ? "genai-lesson" : "genai-module";

  return (
    <>
      <OrgPageHead
        crumbs={overview ? [...crumbs, { label: name }] : [...crumbs, { label: name, href: href(id) }, { label: lab?.no ?? "Summary" }]}
        title={overview ? `${name} · ${moduleTitle}` : `${lab?.no ?? name} · ${title}`}
        meta={
          <>
            {overview ? <span>{project ? "5 parts · About 3 hours" : `${count} lessons · About 1 hour a day`}</span> : <span>{moduleTitle}</span>}
            {lab && <span>{project ? "Part" : "Lesson"} {index} of {count}</span>}
            {duration && <span>{duration} video</span>}
            <span>{minutes} min read</span>
            {lab && <span>{lab.minutes ?? 40} min {project ? "project work" : "lab"}</span>}
          </>
        }
        actions={<HowThisWorks id={tourId} />}
      />
      <Walkthrough id={tourId} steps={tour.filter(step => {
        if (step.target === "lesson-video") return !!duration;
        if (step.target === "lesson-kc") return !!lab?.questions || (project && slug === "summary");
        if (step.target === "lesson-lab") return !!lab;
        return true;
      })} autoStart={false} />
      {!overview && <LessonReading company={`genai-rag-${scope}`} last={{ module: position + 1, slug, no: number, title, href: href(id, slug) }} />}
      <CourseShell nav={<Contents unit={unit} current={section} home={home} progress={progress} />}>
        <div className="mx-auto max-w-3xl">
          <article key={`${id}-${slug}`} data-lesson-body="" className={clsx(PANEL, "min-w-0 [overflow-wrap:anywhere] [&_table]:[overflow-wrap:normal] [&_th]:whitespace-nowrap")}>
            {duration ? (
              <div data-walk="lesson-video" className="overflow-hidden rounded-t-lg border-b border-line/25">
                <CourseVideo base={home} slug={mediaSlug(id, slug)} title={label(section)}
                  tracking={tracking ? { ...tracking, done: !!progress?.has(position + 1, "video:" + slug) } : undefined} />
              </div>
            ) : !project && (
              <p className="rounded-t-lg border-b border-line/25 bg-slate-50 px-5 py-4 text-sm sm:px-8">
                <strong>Video coming soon.</strong> The Module 6 reading, checks and labs are available now.
              </p>
            )}
            <div className="p-5 sm:p-8">
              {lab && (
                <nav aria-label="Jump to" className="mb-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#1f4fd1]">
                  {lab.questions && <a className="hover:underline" href="#check">Knowledge check ↓</a>}
                  <a className="hover:underline" href="#lab">{practice} {lab.no} ↓</a>
                </nav>
              )}
              <LessonBlocks blocks={blocks} />
              {lab && (
                <>
                  {lab.questions && (
                    <div className="mt-8 scroll-mt-6" id="check">
                      <KnowledgeCheck no={lab.no} questions={lab.questions} />
                    </div>
                  )}
                  <section data-walk="lesson-lab" id="lab" aria-labelledby="lab-title" className="mt-10 scroll-mt-6 border-t border-line/30 pt-6">
                    <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{practice} {lab.no} · {lab.minutes ?? 40} min</p>
                    <h2 id="lab-title" className="mt-1 mb-4 text-xl font-bold">{lab.title}</h2>
                    <LessonBlocks blocks={lab.blocks} />
                    <Worksheet scope={scope} lesson={lab.no} prompts={project ? lab.worksheet : ["Exercise notes"]} file={lab.file} />
                    <p className="mt-5 rounded-md bg-red-tint p-4 text-sm leading-6"><strong>Before moving on</strong> · {lab.review}</p>
                    {practiceLab && <Practice company={company} lab={publicLab(practiceLab)} tracked={!!progress}
                      completed={!!progress?.labDone(position + 1, practiceLab.no)} />}
                  </section>
                </>
              )}
              {tracking && <ReadButton tracking={{ ...tracking, done: !!progress?.has(position + 1, "read:" + slug) }} />}
            </div>
          </article>
          {slug === "summary" && !project && (missing.length ? (
            <div id="assignment" className={`${PANEL} mt-5 p-5`}>
              <h2 className="font-bold">Module {id} assignment · 10 questions</h2>
              <p className="mt-1 text-sm">Submit these ungraded labs to unlock the assignment. You need 7 correct answers to pass the assignment.</p>
              <div className="mt-3 flex flex-wrap gap-4">
                {missing.map(no => <Link key={no} href={href(id, no.replace(".", "-")) + "#lab"} className="font-semibold text-[#1f4fd1] underline">Lab {no} →</Link>)}
              </div>
            </div>
          ) : (
            <ActivityLink href={`${home}/labs/check-${id}`} title={`Module ${id} assignment`}
              note="10 multiple-choice questions · 7 correct to pass" score={progress?.checks[position]} />
          ))}
          {project && slug === "summary" && (!progress || progress.canAttempt(6, "final")) && (
            <ActivityLink href={home + "/labs/final"} title="Final assessment" note="30 questions · 21 correct to pass" score={progress?.final} />
          )}
          <nav data-walk="lesson-next" aria-label="Lessons" className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href={previous ? href(id, previous.slug) : previousUnit ? href(previousUnit.id, "summary") : home} className={BTN_SECONDARY}>
              ← {previous ? previous.lab?.no ?? `${name} overview` : previousUnit ? `${moduleLabel(previousUnit.id)} summary` : "Course home"}
            </Link>
            {overview ? (
              <ContinueLink company={`genai-rag-${scope}`} module={position + 1} reading fallback={{ label: `Start ${project ? "part" : "lesson"} ${next.lab?.no}`, href: href(id, next.slug) }} className={BTN_PRIMARY} />
            ) : next ? (
              <Link href={href(id, next.slug)} className={clsx(BTN_PRIMARY, "min-h-11")}>Next · {label(next)} →</Link>
            ) : nextUnit && (!progress || progress.open(position + 2)) ? (
              <Link href={href(nextUnit.id)} className={clsx(BTN_PRIMARY, "min-h-11")}>Next · {moduleLabel(nextUnit.id)} →</Link>
            ) : (
              <Link href={home} className={BTN_PRIMARY}>Back to course home →</Link>
            )}
          </nav>
        </div>
      </CourseShell>
    </>
  );
}
