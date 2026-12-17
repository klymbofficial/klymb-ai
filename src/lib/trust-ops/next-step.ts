import { assessment17A } from "@/data/trust-ops/assessment-1-7";
import {
  ASSESSMENT_NO, TRUST_OPS_MODULES,
  certificateHref, labHref, lessonHref, moduleHref, trustOpsModule,
  type CourseStanding,
} from "@/data/trust-ops/course";
import { finalAssessment, FINAL_PASS, FINAL_TRIES } from "@/data/trust-ops/final";
import { lessonSlug, minutesFrom, readingOrder } from "@/data/trust-ops/lessons";
import type { Lab } from "@/data/trust-ops/types";
import type { LabStanding, ModuleStep } from "@/lib/company/trust-ops-data";
import type { CourseWhere } from "@/lib/trust-ops/where";

/**
 * A learner's one next step, how far through they are, and what a pass
 * finishes (user, 17 Dec: "continue where you left off" and a clear "what
 * next" after every step). Pure, so it's tested without a database.
 */

const TOTAL = TRUST_OPS_MODULES.length;

/** "About 3 h 20 min", to the nearest 10 minutes. */
export function aboutTime(min: number): string {
  const m = Math.max(10, Math.round(min / 10) * 10);
  const h = Math.floor(m / 60);
  return `About ${h ? `${h} h` : ""}${h && m % 60 ? " " : ""}${m % 60 ? `${m % 60} min` : ""}`;
}

/** Minutes a required test takes, roughly: a timed one its limit, a check a minute a question and two to read. */
export const testMinutes = (l: Lab) => l.limitMinutes ?? Math.max(5, l.sections.reduce((n, x) => n + x.tasks.length, 0) + 2);

/** A module's required tests: its check, and for Module 1 the assessment first. */
export const requiredOf = (no: number): Lab[] => [...(no === 1 ? [assessment17A as Lab] : []), trustOpsModule(no)!.check];

export interface NextStep {
  /** The module this step is in; null once every module is complete. */
  module: number | null;
  eyebrow: string;
  title: string;
  meta: string;
  label: string | null;
  href: string | null;
  /** True while the step is the module's reading, so the button can go back to the last lesson opened. */
  reading: boolean;
}

/**
 * The one next thing in the course: the first unfinished module's video, then
 * its lessons (until one of its tests is tried), then its first required test
 * not passed; then the final; then the certificate.
 */
export function courseNext(w: CourseWhere, st: CourseStanding, sl: Record<string, LabStanding>, steps: readonly ModuleStep[], date: (d: string) => string): NextStep {
  const watched = (n: number) => steps.some((x) => x.module === n && x.step === "video");
  const ms = st.modules.find((m) => !m.complete);
  if (ms) {
    const m = trustOpsModule(ms.no)!;
    const req = requiredOf(ms.no);
    const first = readingOrder(ms.no)[0];
    const todo = req.find((l) => !sl[l.no]?.passedAt) ?? req[req.length - 1];
    const tried = req.some((l) => (sl[l.no]?.tries ?? 0) > 0);
    const step = !watched(ms.no) ? { label: `Watch the Module ${ms.no} video`, href: `${moduleHref(w, ms.no)}#video`, reading: false, what: `${m.videoMinutes} min video` }
      : !tried && first ? { label: `Start reading: ${first.no} ${first.title}`, href: lessonHref(w, ms.no, lessonSlug(first)), reading: true, what: `${readingOrder(ms.no).length} short lessons` }
      : { label: `Take the ${todo.title}`, href: labHref(w, todo), reading: false, what: todo.kind === "assessment" ? "Timed, 25 min" : "8 questions, 6 to pass, as many tries as you need" };
    return { module: ms.no, eyebrow: `Up next · Module ${ms.no} of ${TOTAL}`, title: m.title, meta: `${m.subtitle} · ${step.what}`, label: step.label, href: step.href, reading: step.reading };
  }
  if (st.final.passedAt) return { module: null, eyebrow: "Course complete", title: "You've passed the final.", meta: `Passed on ${date(st.final.passedAt)} with ${st.final.best}%.`, label: "View your certificate", href: certificateHref(w), reading: false };
  if (st.final.left) return { module: null, eyebrow: "Every module complete", title: "The final assessment", meta: `${FINAL_PASS}% to pass · ${st.final.left} of ${FINAL_TRIES} tries left`, label: st.final.tries ? "Try the final again" : "Take the final", href: labHref(w, finalAssessment), reading: false };
  return { module: null, eyebrow: "Every module complete", title: "No tries left at the final", meta: "Ask your company admin if you need another try.", label: null, href: null, reading: false };
}

/**
 * How far through the course: each video, each required test and the final
 * count once (a complete module in full); and the time left, roughly: videos
 * not watched, reading not started, tests not passed.
 */
export function courseProgress(st: CourseStanding, sl: Record<string, LabStanding>, steps: readonly ModuleStep[]): { percent: number; left: string | null } {
  const watched = (n: number) => steps.some((x) => x.module === n && x.step === "video");
  let units = 1, done = st.final.passedAt ? 1 : 0, minutes = st.final.passedAt ? 0 : testMinutes(finalAssessment);
  for (const m of TRUST_OPS_MODULES) {
    const req = requiredOf(m.no);
    units += 1 + req.length;
    if (st.modules[m.no - 1]?.complete) { done += 1 + req.length; continue; }
    done += (watched(m.no) ? 1 : 0) + req.filter((l) => sl[l.no]?.passedAt).length;
    minutes += (watched(m.no) ? 0 : m.videoMinutes) + (req.some((l) => (sl[l.no]?.tries ?? 0) > 0) ? 0 : minutesFrom(m.no)) + req.filter((l) => !sl[l.no]?.passedAt).reduce((n, l) => n + testMinutes(l), 0);
  }
  return { percent: Math.round((done / units) * 100), left: done === units ? null : aboutTime(minutes) };
}

/**
 * What passing `lab` now finishes, for the big "Module 3 complete" card: its
 * module (Module 1 needs both its check and its assessment), or the course.
 * Null when a pass finishes nothing new.
 */
export function passCompletes(lab: Lab, st: CourseStanding, sl: Record<string, LabStanding>, isFinal: boolean): { title: string; body: string } | null {
  if (isFinal) return st.final.passedAt ? null : { title: "Course complete!", body: "You've passed the final assessment. Your certificate is ready." };
  if (lab.kind !== "check" && lab.kind !== "assessment") return null;
  if (st.modules[lab.module - 1]?.complete) return null;
  const other = lab.kind === "assessment" ? trustOpsModule(1)!.check.no : lab.module === 1 ? ASSESSMENT_NO : null;
  if (other && !sl[other]?.passedAt) return null;
  const next = trustOpsModule(lab.module + 1);
  return { title: `Module ${lab.module} complete`, body: next ? `Module ${next.no} · ${next.title} is open now.` : "Every module is done. The final assessment is open now." };
}
