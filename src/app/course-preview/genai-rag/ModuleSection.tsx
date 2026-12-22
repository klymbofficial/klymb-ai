import clsx from "clsx";
import Link from "next/link";
import { BTN_PRIMARY, BTN_SECONDARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { CourseOutline } from "@/components/company/learn/genai-rag/Outline";
import { LessonStage } from "@/components/company/learn/genai-rag/LessonStage";
import { KnowledgeCheck } from "@/components/company/learn/trust-ops/KnowledgeCheck";
import { LessonBlocks } from "@/components/company/learn/trust-ops/LessonBlocks";
import { ContinueLink, LessonReading } from "@/components/company/learn/trust-ops/Reading";
import { HowThisWorks, Walkthrough } from "@/components/company/learn/trust-ops/Walkthrough";
import type { Section } from "@/data/genai-rag/types";
import { readMinutes } from "@/data/trust-ops/lessons";
import { mediaSlug, moduleLabel, modulesFor, sectionHref, type CourseModule } from "./course";
import { CourseVideo } from "./CourseVideo";
import { Worksheet } from "./Worksheet";
import { activity } from "@/data/genai-rag/questions";
import { publicLab } from "@/lib/trust-ops/scoring";
import { Practice } from "@/components/company/learn/genai-rag/Practice";
import { ActivityLink } from "@/components/company/learn/genai-rag/Activity";
import { ReadButton } from "@/components/company/learn/genai-rag/Completion";
import { AGENTIC, GENAI, courseInfo, genaiHome, type EngineeringCourse } from "@/data/genai-rag/catalog";
import { TOTAL_LESSONS, courseOutline, lessonsDone } from "@/data/genai-rag/outline";
import type { Progress } from "@/data/genai-rag/progress";

const tour = [
  { target: "course-nav", title: "Course contents", body: "Every lesson and assignment, with what you have finished and what is next." },
  { target: "lesson-video", title: "Watch this section", body: "Each video covers just this section. English captions are available in the player." },
  { target: "lesson-kc", title: "Check your understanding", body: "Try each question before revealing the workbook answer." },
  { target: "lesson-lab", title: "Do the lab", body: "The exercise, your worksheet and five questions are here. Submitting them finishes the lesson." },
  { target: "lesson-next", title: "Keep going", body: "Use the links below the reading to move between sections." },
];

function label(section: Section) {
  return section.lab ? `${section.lab.no} ${section.title}` : section.title;
}

const BODY = "min-w-0 p-5 [overflow-wrap:anywhere] sm:p-8 [&_table]:[overflow-wrap:normal] [&_th]:whitespace-nowrap";

export function ModuleSection({ course = GENAI, unit, section, company, progress, scope = "preview", back }: {
  course?: EngineeringCourse; unit: CourseModule; section: Section; company?: string; progress?: Progress | null; scope?: string; back?: { href: string; label: string };
}) {
  const modules = modulesFor(course);
  const { title: courseTitle, preview } = courseInfo[course];
  const home = company ? genaiHome(company, course) : preview;
  const href = (id: string, section?: string) => sectionHref(id, section, home);
  const { id, title: moduleTitle, sections } = unit;
  const position = modules.indexOf(unit);
  const previousUnit = modules[position - 1];
  const nextUnit = modules[position + 1];
  const name = moduleLabel(id);
  const count = sections.length - 2;
  const index = sections.indexOf(section);
  const previous = sections[index - 1];
  const next = sections[index + 1];
  const { slug, lab, title, duration, blocks } = section;
  const overview = slug === "overview";
  const number = lab?.no ?? `${id}.S`;
  const minutes = readMinutes({ no: number, title, minutes: null, blocks });
  // An admin with the course too: its address shows them everyone's progress, so their own page is ?learn=1.
  const courseHome = progress ? `${home}?learn=1` : home;
  const crumbs = [...(back ? [back] : []), { label: courseTitle, href: courseHome }];
  const labDone = !!lab && !!progress?.labDone(position + 1, lab.no);
  const practiceLab = lab ? activity(slug, course) : null;
  const missing = progress?.missing(position + 1) ?? [];
  const tracking = company && progress ? { course, company, id, section: slug } : null;
  const tourId = lab ? "genai-lesson" : "genai-module";

  // The video on top, the notes under it, then the knowledge check: System Design's lesson page.
  const lesson = (
    <>
      {duration ? (
        <div data-walk="lesson-video" className="overflow-hidden rounded-lg border border-line/30 bg-white">
          <CourseVideo base={home} slug={mediaSlug(id, slug)} title={label(section)}
            tracking={tracking ? { ...tracking, done: !!progress?.has(position + 1, "video:" + slug) } : undefined} />
        </div>
      ) : (
        <p className={clsx(PANEL, "px-5 py-4 text-sm sm:px-8")}><strong>This lesson is reading only.</strong> Its video is coming soon.</p>
      )}
      <article data-lesson-body="" className={clsx(PANEL, BODY)}>
        <LessonBlocks blocks={blocks} />
        {tracking && <ReadButton tracking={{ ...tracking, done: !!progress?.has(position + 1, "read:" + slug) }} />}
      </article>
      {lab?.questions && <div className="scroll-mt-6" id="check"><KnowledgeCheck no={lab.no} questions={lab.questions} /></div>}
    </>
  );

  return (
    <>
      <OrgPageHead
        crumbs={overview ? [...crumbs, { label: name }] : [...crumbs, { label: name, href: href(id) }, { label: lab?.no ?? "Summary" }]}
        title={overview ? `${name} · ${moduleTitle}` : `${lab?.no ?? name} · ${title}`}
        meta={
          <>
            {overview ? <span>{count} lessons · About 1 hour a day</span> : <span>{moduleTitle}</span>}
            {lab && <span>Lesson {index} of {count}</span>}
            {duration && <span>{duration} video</span>}
            <span>{minutes} min read</span>
            {lab && <span>{lab.minutes ?? 40} min lab</span>}
          </>
        }
        actions={<HowThisWorks id={tourId} />}
      />
      <Walkthrough id={tourId} steps={tour.filter(step => {
        if (step.target === "lesson-video") return !!duration;
        if (step.target === "lesson-kc") return !!lab?.questions;
        if (step.target === "lesson-lab") return !!lab;
        return true;
      })} autoStart={false} />
      {!overview && <LessonReading company={`${course}-${scope}`} last={{ module: position + 1, slug, no: number, title, href: href(id, slug) }} />}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div key={`${id}-${slug}`} className="min-w-0">
          {lab ? (
            <LessonStage lab={lab.no} done={labDone} lesson={lesson}>
              <section aria-labelledby="lab-title" className={clsx(PANEL, BODY)}>
                <p className="text-xs font-bold uppercase tracking-wide text-red-strong">Lab {lab.no} · {lab.minutes ?? 40} min</p>
                <h2 id="lab-title" className="mt-1 mb-4 text-xl font-bold">{lab.title}</h2>
                <LessonBlocks blocks={lab.blocks} />
                <Worksheet course={course} scope={scope} lesson={lab.no} prompts={course === AGENTIC ? lab.worksheet : ["Exercise notes"]} file={lab.file} />
                <p className="mt-5 rounded-md bg-red-tint p-4 text-sm leading-6"><strong>Before moving on</strong> · {lab.review}</p>
              </section>
              {practiceLab && <Practice course={course} company={company} lab={publicLab(practiceLab)} tracked={!!progress} completed={labDone} />}
            </LessonStage>
          ) : <div className="flex flex-col gap-6">{lesson}</div>}
          {slug === "summary" && (missing.length ? (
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
          {!nextUnit && slug === "summary" && (!progress || progress.canAttempt(position + 1, "final")) && (
            <ActivityLink href={home + "/labs/final"} title="Final assessment" note="30 questions · 21 correct to pass" score={progress?.final} />
          )}
          <nav data-walk="lesson-next" aria-label="Lessons" className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link href={previous ? href(id, previous.slug) : previousUnit ? href(previousUnit.id, "summary") : courseHome} className={BTN_SECONDARY}>
              ← {previous ? previous.lab?.no ?? `${name} overview` : previousUnit ? `${moduleLabel(previousUnit.id)} summary` : "Course home"}
            </Link>
            {overview ? (
              <ContinueLink company={`${course}-${scope}`} module={position + 1} reading fallback={{ label: `Start lesson ${next.lab?.no}`, href: href(id, next.slug) }} className={BTN_PRIMARY} />
            ) : next ? (
              <Link href={href(id, next.slug)} className={clsx(progress && lab && !labDone ? BTN_SECONDARY : BTN_PRIMARY, "min-h-11")}>Next · {label(next)} →</Link>
            ) : nextUnit && (!progress || progress.open(position + 2)) ? (
              <Link href={href(nextUnit.id)} className={clsx(BTN_PRIMARY, "min-h-11")}>Next · {moduleLabel(nextUnit.id)} →</Link>
            ) : (
              <Link href={courseHome} className={BTN_PRIMARY}>Back to course home →</Link>
            )}
          </nav>
        </div>
        <div className="lg:sticky lg:top-6">
          <CourseOutline outline={courseOutline(course, home, progress)} module={id} section={slug}
            note={progress ? `${lessonsDone(modules, progress)} of ${TOTAL_LESSONS} lessons` : `${TOTAL_LESSONS} lessons`} />
        </div>
      </div>
    </>
  );
}
