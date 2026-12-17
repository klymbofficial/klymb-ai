"use server";

import { revalidatePath } from "next/cache";
import { assessmentForm } from "@/data/trust-ops/assessment-1-7";
import { ASSESSMENT_NO, FINAL_NO, TRUST_OPS_COURSE, courseStanding, trustOpsLab } from "@/data/trust-ops/course";
import { HUNT_SOURCE, lab16 } from "@/data/trust-ops/labs-1-6";
import type { CaseMedia, Lab } from "@/data/trust-ops/types";
import { viewOf } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { myAttempts, myTrustOpsAssignment, recordLabAttempt } from "@/lib/company/trust-ops-data";
import { percentOf, readAnswers, scoreLab, type LabResult } from "@/lib/trust-ops/scoring";
import { previewLink, recordPreviewAttempt } from "@/lib/trust-ops/preview-links";
import { readWhere, type CourseWhere } from "@/lib/trust-ops/where";
import { db } from "@/lib/db/client";

export type SubmitLabResult =
  | { ok: true; result: LabResult; percent: number; saved: boolean; preview: boolean; retry: boolean }
  | { ok: false; message: string };

const BUSY = "Your answers couldn't be checked just now. Try again in a minute.";
const LINK_OFF = "This preview link has been switched off.";

/**
 * For the assessment and the final the key stays hidden (user, 17 Dec): the
 * learner sees the score, the pass rules and which items were right, never
 * the right answer or the reason.
 */
function withoutKey(r: LabResult): LabResult {
  return {
    ...r,
    tasks: r.tasks.map((t) => ({
      ...t, answer: "", why: "", model: undefined, calibration: undefined,
      parts: t.parts?.map((p) => ({ label: p.label, ok: p.ok, note: p.ok ? "Right" : "Not right" })),
    })),
  };
}

/**
 * Scores one attempt on the server, against the answer key the browser never
 * had (user, 15 Dec), and records it for a learner who has the course.
 * Someone who assigns the course may try anything to preview it: scored,
 * never recorded. A learner can only submit what is open to them: a module's
 * work once the module before it is complete, the final once every module is,
 * and the final at most three times (user, 17 Dec). On the private preview
 * link (no sign-in) it is the same as an admin's preview, once the link is
 * on, and the score goes on that client's link activity (Admin › Preview links).
 */
export async function submitLab(at: CourseWhere, labSlug: string, raw: unknown): Promise<SubmitLabResult> {
  const where = readWhere(at);
  if (!where) return { ok: false, message: "That doesn't exist." };
  const listed = trustOpsLab(labSlug);
  if (!listed) return { ok: false, message: "That doesn't exist." };
  if ("preview" in where) {
    const link = await previewLink(where.preview);
    if (!link) return { ok: false, message: LINK_OFF };
    const scored = scoreLab(listed, readAnswers(listed, raw));
    const percent = percentOf(scored);
    await recordPreviewAttempt(link, listed.slug, { percent, passed: scored.passed });
    return { ok: true, result: listed.hideKey ? withoutKey(scored) : scored, percent, saved: false, preview: true, retry: true };
  }
  const member = await requireCompany(where.company);
  const sql = db();
  if (!sql) return { ok: false, message: BUSY };
  const mine = await myTrustOpsAssignment(sql, member);
  if (mine === undefined) return { ok: false, message: BUSY };
  const preview = mine === null;
  if (preview && viewOf(member) === "self") return { ok: false, message: "This course isn't assigned to you." };

  let lab: Lab = listed;
  let retry = true;
  if (!preview) {
    const attempts = await myAttempts(sql, member);
    if (!attempts) return { ok: false, message: BUSY };
    const s = courseStanding(attempts);
    if (lab.no === FINAL_NO) {
      if (!s.final.open) return { ok: false, message: "The final opens once you've completed all eight modules." };
      if (s.final.passedAt) return { ok: false, message: "You've already passed the final." };
      if (s.final.left <= 0) return { ok: false, message: "You've used all your tries at the final. Ask your company admin if you need another." };
    } else if (!s.modules[lab.module - 1]?.open) {
      return { ok: false, message: `Module ${lab.module} opens once you've completed Module ${lab.module - 1}.` };
    }
    // The assessment's form follows the learner's tries: A, then B, then A…
    if (lab.no === ASSESSMENT_NO) lab = assessmentForm(attempts.filter((a) => a.lab === ASSESSMENT_NO).length);
    if (lab.no === FINAL_NO) retry = s.final.left > 1;
  }

  const answers = readAnswers(lab, raw);
  const scored = scoreLab(lab, answers);
  const result = lab.hideKey ? withoutKey(scored) : scored;
  const percent = percentOf(scored);
  let saved = false;
  if (!preview) {
    const stored = lab.form ? { ...answers, form: lab.form } : answers;
    saved = await recordLabAttempt(sql, member, { lab: lab.no, answers: stored, score: Math.round(scored.score), max: Math.max(1, Math.round(scored.max)), passed: scored.passed });
    if (saved) revalidatePath(`/org/${member.companySlug}/learning/${TRUST_OPS_COURSE}`, "layout");
    if (scored.passed && lab.no === FINAL_NO) retry = false;
  }
  return { ok: true, result, percent, saved, preview, retry };
}

/** Who may open Lab 1.6: someone with the course whose Module 1 is open, an admin previewing, or the preview link. */
async function mayUseLab16(at: CourseWhere): Promise<boolean> {
  const where = readWhere(at);
  if (!where) return false;
  if ("preview" in where) return !!(await previewLink(where.preview));
  const member = await requireCompany(where.company);
  const sql = db();
  if (!sql) return false;
  const mine = await myTrustOpsAssignment(sql, member);
  if (mine === undefined) return false;
  if (mine === null) return viewOf(member) !== "self";
  return true;
}

/**
 * Lab 1.6's hunt (user, 17 Dec): which version of each item to show. For an
 * item made the same way as one of the six samples, a version the learner
 * didn't generate (as lab.html does); for text-to-video, any; for the two
 * that aren't AI, their one file. Worked out here because the pairing gives
 * the method away.
 */
export async function lab16HuntFiles(at: CourseWhere, picks: Record<string, number>): Promise<Record<string, CaseMedia[]> | null> {
  if (!(await mayUseLab16(at))) return null;
  const hunt = lab16.sections[1].tasks.find((t) => t.id === "hunt-method");
  if (!hunt || hunt.kind !== "sort") return null;
  const out: Record<string, CaseMedia[]> = {};
  for (const it of hunt.items) {
    const src = HUNT_SOURCE[it.id];
    const n = it.variants?.length ?? 0;
    if (!n) { out[it.id] = it.files ?? []; continue; }
    const pick = src ? picks[src] : undefined;
    const v = typeof pick === "number" && Number.isInteger(pick) && pick >= 0 && pick < n ? (pick + 1) % n : Math.floor(Math.random() * n);
    out[it.id] = it.variants![v];
  }
  return out;
}

/**
 * Lab 1.6, "Check yourself" (user, 17 Dec): whether one sample's category is
 * right, and why, as soon as it is logged, as lab.html shows it. Only the
 * six sample questions: the hunt's key stays on the server until submitting.
 */
export async function lab16CheckSample(at: CourseWhere, taskId: string, answer: string): Promise<{ ok: boolean; answer: string; why: string } | null> {
  if (!/^b-s[1-6]$/.test(taskId) || !(await mayUseLab16(at))) return null;
  const t = lab16.sections[0].tasks.find((x) => x.id === taskId);
  if (!t || t.kind !== "choice") return null;
  return { ok: answer === t.key, answer: t.options.find((o) => o.id === t.key)?.label ?? t.key, why: t.why };
}
