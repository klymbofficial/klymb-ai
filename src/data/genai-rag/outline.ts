import { modulesFor, sectionHref, type CourseModule } from "@/app/course-preview/genai-rag/course";
import { sections as genaiCapstone } from "./capstone";
import { GENAI, GENAI_FINAL, genaiLabs, type EngineeringCourse } from "./catalog";
import type { Progress } from "./progress";

/**
 * The Gen AI and Agentic AI courses as the checklist System Design has (user,
 * 22 Dec): every module's overview, lessons, summary and assignment, with
 * what's done, what's next and what's locked. Pure, so the course home and
 * the list beside a lesson can't disagree. No progress (an admin's preview)
 * opens everything and marks nothing, and also lists the capstone project,
 * locked: a preview shows it is part of the course (user, 22 Dec).
 */

export interface OutlineItem { key: string; href: string | null; title: string; sub: string; mark: "done" | "now" | "open" | "closed"; right: string }
/** `heading` is what the list shows: "Module 1 · …", or the capstone's own name. */
export interface OutlineModule { id: string; heading: string; status: string; items: OutlineItem[] }
export interface NextUp { href: string | null; label: string; eyebrow: string; title: string; meta: string }

export const TOTAL_LESSONS = Array.from({ length: 6 }, (_, i) => genaiLabs(i + 1).length).reduce((a, b) => a + b, 0);

export const labSlug = (no: string) => no.replace(".", "-");
/** Lessons done: a lesson counts once its lab is submitted. */
export const lessonsDone = (modules: readonly CourseModule[], p: Progress) => modules.reduce((n, _, i) => n + genaiLabs(i + 1).length - p.missing(i + 1).length, 0);

const seconds = (d?: string) => { if (!d) return 0; const [m, s] = d.split(":").map(Number); return m * 60 + s; };
/** Minutes of video in the lessons not done yet. */
export const videoLeft = (modules: readonly CourseModule[], p: Progress) =>
  modules.reduce((n, m, i) => n + m.sections.reduce((t, s) => t + (s.lab && !p.labDone(i + 1, s.lab.no) ? seconds(s.duration) : 0), 0), 0) / 60;

/** What to do next: the first unfinished module's overview, its next lesson, its assignment, then the final. */
export function nextUp(course: EngineeringCourse, home: string, p?: Progress | null): NextUp {
  const modules = modulesFor(course);
  if (!p) return { href: sectionHref("1", "overview", home), label: "Open Module 1", eyebrow: "Preview", title: modules[0].title, meta: "Every module is open here. Nothing you do in a preview is saved." };
  if (p.certified) return { href: `${home}/certificate`, label: "View certificate", eyebrow: "Course complete", title: "You passed the course", meta: `Final assessment: ${p.final.best}%` };
  if (p.ready) {
    const left = GENAI_FINAL.tries - p.final.tries;
    if (left <= 0) return { href: null, label: "No attempts left", eyebrow: "Final assessment", title: `Your best score is ${p.final.best}%`, meta: "All three attempts are used. Ask your company admin what to do next." };
    return { href: `${home}/labs/final`, label: p.final.tries ? "Retake the final" : "Start the final", eyebrow: "Final assessment", title: "Every module is passed", meta: `30 questions · ${GENAI_FINAL.mark}% to pass · ${left} ${left === 1 ? "attempt" : "attempts"} left` };
  }
  const no = p.checks.findIndex(c => !c.passedAt) + 1;
  const unit = modules[no - 1];
  const where = `Module ${no} of ${modules.length} · ${unit.title}`;
  if (!p.steps.some(s => s.module === no)) {
    const { duration } = unit.sections[0];
    return { href: sectionHref(unit.id, "overview", home), label: no === 1 ? "Start the course" : `Start Module ${no}`, eyebrow: `Up next · Module ${no} of ${modules.length}`, title: unit.title, meta: `${duration ? `${duration} overview video, then ` : ""}${genaiLabs(no).length} lessons and an assignment` };
  }
  const missing = p.missing(no)[0];
  if (missing) {
    const section = unit.sections.find(s => s.lab?.no === missing)!;
    return { href: sectionHref(unit.id, section.slug, home), label: `Continue with lesson ${missing}`, eyebrow: `Up next · ${where}`, title: section.title, meta: `${section.duration ? `${section.duration} video, then ` : "Reading, then "}a hands-on lab` };
  }
  const check = p.checks[no - 1];
  return { href: `${home}/labs/check-${no}`, label: check.tries ? "Try the assignment again" : "Start the assignment", eyebrow: `Up next · ${where}`, title: `Module ${no} assignment`, meta: `10 questions · 7 correct to pass${check.best === null ? "" : ` · best so far ${check.best}%`}` };
}

/** The capstone's parts, all locked. Only Gen AI has one written; no course shows a project that doesn't exist. */
function lockedCapstone(course: EngineeringCourse): OutlineModule[] {
  if (course !== GENAI) return [];
  return [{
    id: "capstone",
    heading: "Capstone project · Build a RAG Assistant on Your Team's Documents",
    status: "Locked",
    items: genaiCapstone.flatMap(s => s.lab && s.slug.startsWith("c-")
      ? [{ key: s.slug, href: null, title: s.title, sub: "Project work", mark: "closed" as const, right: "Locked" }] : []),
  }];
}

export function courseOutline(course: EngineeringCourse, home: string, p?: Progress | null): OutlineModule[] {
  const next = p ? nextUp(course, home, p).href : null;
  const modules = modulesFor(course).map((unit, i): OutlineModule => {
    const no = i + 1;
    const open = !p || p.open(no);
    const labs = genaiLabs(no).length;
    const missing = p?.missing(no).length ?? 0;
    const check = p?.checks[i];
    const item = (key: string, href: string, title: string, sub: string, done: boolean, right: string, canOpen = open): OutlineItem => {
      const now = !done && canOpen && href === next;
      return { key, href: canOpen ? href : null, title, sub, mark: done ? "done" : now ? "now" : canOpen ? "open" : "closed", right: done ? right : now ? "Up next" : canOpen ? "" : "Locked" };
    };
    return {
      id: unit.id,
      heading: `Module ${unit.id} · ${unit.title}`,
      status: !p ? `${labs} lessons` : check?.passedAt ? "Complete" : !open ? "Locked" : `${labs - missing} of ${labs} lessons done`,
      items: [
        ...unit.sections.map(s => item(
          s.slug, sectionHref(unit.id, s.slug, home), s.lab ? `${s.lab.no} ${s.title}` : s.title,
          s.duration ? `${s.duration} video${s.lab ? " + lab" : ""}` : s.lab ? "Reading + lab" : "Reading",
          !!p && (s.lab ? p.labDone(no, s.lab.no) : p.has(no, `read:${s.slug}`) || p.has(no, `video:${s.slug}`)),
          "Done",
        )),
        // The assignment opens once every lab in the module is in.
        item("check", `${home}/labs/check-${no}`, `Module ${no} assignment`, "10 questions · 7 to pass", !!check?.passedAt, `Passed · ${check?.best}%`, open && !missing),
      ],
    };
  });
  return p ? modules : [...modules, ...lockedCapstone(course)];
}
