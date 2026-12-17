/**
 * AI Content Integrity & Trust Operations (user, 15 + 17 Dec): a company
 * Upskill course shaped like System Design. Eight modules, each with its
 * video, notes, the learner workbook (PDF) and a module check; hands-on labs
 * as practice; Module 1 also has its scored assessment (1.7). Passing every
 * module opens the final (70%, 3 tries), and passing that earns the
 * certificate.
 *
 * Everything scored is recorded in course.lab_attempts (0131, 0132): labs as
 * "1.6", checks as "check-3", the assessment as "1.7", the final as "final".
 */
import { assessment17A, assessment17B } from "./assessment-1-7";
import { finalAssessment } from "./final";
import { lab16 } from "./labs-1-6";
import { lab26, lab35 } from "./labs-forensics";
import { lab45, lab46, lab55, lab64 } from "./labs-operations";
import { lab75, lab76, lab82 } from "./labs-regulatory";
import { module1, module2, module3, module4 } from "./modules-1-4";
import { module5, module6, module7, module8 } from "./modules-5-8";
import type { TrustModule } from "./module-types";
import type { Lab } from "./types";
import { courseHome, type CourseWhere } from "@/lib/trust-ops/where";

export const TRUST_OPS_COURSE = "content-integrity";
export const TRUST_OPS_TITLE = "AI Content Integrity & Trust Operations";
export const TRUST_OPS_SUMMARY = "Eight modules on spotting AI-made and manipulated media, weighing evidence, treating every language fairly, handling surges and writing decisions that hold up on appeal. Videos, workbooks, hands-on labs and a certificate.";

export const TRUST_OPS_MODULES: readonly TrustModule[] = [module1, module2, module3, module4, module5, module6, module7, module8];

/** The hands-on labs: practice, scored on submit, never needed to complete a module. */
export const TRUST_OPS_LABS: readonly Lab[] = [lab16, lab26, lab35, lab45, lab46, lab55, lab64, lab75, lab76, lab82];

export const ASSESSMENT_NO = "1.7";
export const FINAL_NO = "final";

/** Everything with a page under labs/[lab]: labs, checks, the assessment (form A stands for both) and the final. */
const ACTIVITIES: readonly Lab[] = [...TRUST_OPS_LABS, ...TRUST_OPS_MODULES.map((m) => m.check), assessment17A, finalAssessment];

export const trustOpsLab = (slug: string) => ACTIVITIES.find((l) => l.slug === slug) ?? null;
export const trustOpsLabByNo = (no: string) => ACTIVITIES.find((l) => l.no === no) ?? null;
/** Every lab object that may list a media file under this slug (both forms of 1.7). */
export const labsForMedia = (slug: string): Lab[] => (slug === assessment17A.slug ? [assessment17A, assessment17B] : ACTIVITIES.filter((l) => l.slug === slug));

export const trustOpsModule = (no: number) => TRUST_OPS_MODULES.find((m) => m.no === no) ?? null;
export const labsOfModule = (no: number) => TRUST_OPS_LABS.filter((l) => l.module === no);

/** Links start from where the course is shown: a company's workspace, or the private preview link (see where.ts). */
export const labHref = (w: CourseWhere, lab: Pick<Lab, "slug">) => `${courseHome(w)}/labs/${lab.slug}`;
export const moduleHref = (w: CourseWhere, no: number) => `${courseHome(w)}/modules/${no}`;
export const certificateHref = (w: CourseWhere) => `${courseHome(w)}/certificate`;
/** The module video, its thumbnail and its workbook pages, from the private bucket (see the modules/[module]/[file] route). */
export const videoHref = (w: CourseWhere, no: number) => `${moduleHref(w, no)}/video`;
export const posterHref = (w: CourseWhere, no: number) => `${moduleHref(w, no)}/poster`;
/** A lesson page: "1-3" for 1.3, "summary" for the module summary. */
export const lessonHref = (w: CourseWhere, no: number, lessonSlug: string) => `${moduleHref(w, no)}/lessons/${lessonSlug}`;

/** What a module needs to be complete: its check, and for Module 1 the assessment too. */
export const moduleNeeds = (no: number): string[] => (no === 1 ? [`check-${no}`, ASSESSMENT_NO] : [`check-${no}`]);

// ── Where a person stands (pure: the pages, the admin view and the tests agree) ──

export interface Attempt { lab: string; score: number; passed: boolean; at: string }

export interface ModuleStanding {
  no: number;
  /** Open when it's Module 1 or the one before is complete. */
  open: boolean;
  complete: boolean;
  /** When the last thing it needed was first passed. */
  completedAt: string | null;
  checkBest: number | null;
  checkTries: number;
  /** Module 1 only: the assessment. */
  assessment: { best: number | null; tries: number; passed: boolean } | null;
  lastAt: string | null;
}

export interface CourseStanding {
  modules: ModuleStanding[];
  done: number;
  final: { open: boolean; tries: number; left: number; best: number | null; passedAt: string | null; attempts: Attempt[] };
}

const firstPassAt = (xs: readonly Attempt[]) => xs.filter((a) => a.passed).map((a) => a.at).sort()[0] ?? null;
const best = (xs: readonly Attempt[]) => (xs.length ? Math.max(...xs.map((a) => a.score)) : null);

export function courseStanding(attempts: readonly Attempt[]): CourseStanding {
  const of = (no: string) => attempts.filter((a) => a.lab === no);
  const modules: ModuleStanding[] = [];
  for (const m of TRUST_OPS_MODULES) {
    const needs = moduleNeeds(m.no).map((n) => firstPassAt(of(n)));
    const complete = needs.every(Boolean);
    const check = of(`check-${m.no}`);
    const a17 = m.no === 1 ? of(ASSESSMENT_NO) : null;
    const mine = attempts.filter((a) => moduleNeeds(m.no).includes(a.lab) || labsOfModule(m.no).some((l) => l.no === a.lab));
    modules.push({
      no: m.no,
      open: m.no === 1 || !!modules.at(-1)?.complete,
      complete,
      completedAt: complete ? (needs as string[]).sort().at(-1)! : null,
      checkBest: best(check),
      checkTries: check.length,
      assessment: a17 ? { best: best(a17), tries: a17.length, passed: !!firstPassAt(a17) } : null,
      lastAt: mine.map((a) => a.at).sort().at(-1) ?? null,
    });
  }
  const done = modules.filter((m) => m.complete).length;
  const fin = of(FINAL_NO).sort((x, y) => (x.at < y.at ? -1 : 1));
  const tries = finalAssessment.tries ?? 3;
  return {
    modules,
    done,
    final: { open: done === TRUST_OPS_MODULES.length, tries: fin.length, left: Math.max(0, tries - fin.length), best: best(fin), passedAt: firstPassAt(fin), attempts: fin },
  };
}
