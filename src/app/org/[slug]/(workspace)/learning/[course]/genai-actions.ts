"use server";

import { revalidatePath } from "next/cache";
import { modules } from "@/app/course-preview/genai-rag/course";
import { GENAI, GENAI_FINAL } from "@/data/genai-rag/catalog";
import { activity } from "@/data/genai-rag/questions";
import { requireCompany } from "@/lib/company/auth";
import { genaiAccess } from "@/lib/company/genai-rag-access";
import { saveAttempt, saveStep } from "@/lib/company/genai-rag-data";
import { percentOf, readAnswers, scoreLab } from "@/lib/trust-ops/scoring";
import { readWhere, type CourseWhere } from "@/lib/trust-ops/where";
import type { SubmitLabResult } from "./lab-actions";

export async function submitGenai(at: CourseWhere, slug: string, raw: unknown): Promise<SubmitLabResult> {
  const place = readWhere(at);
  const lab = activity(slug);
  const closed = { ok: false, message: "This activity is unavailable. Return to the course to check your progress." } as const;
  if (!place || !lab || lab.kind === "lab") return closed;
  const member = "company" in place ? await requireCompany(place.company) : null;
  if ("preview" in place && (process.env.NODE_ENV !== "development" || place.preview !== GENAI)) return closed;
  const access = member ? await genaiAccess(member) : null;
  if (member && !access) return closed;
  const progress = access?.progress;
  if (progress && !progress.canAttempt(lab.module, lab.no)) return closed;

  const answers = readAnswers(lab, raw);
  const result = scoreLab(lab, answers);
  if (lab.hideKey) result.tasks = result.tasks.map(task => ({ ...task, answer: "", why: "" }));
  const percent = percentOf(result);
  let retry = true;
  if (member && access && progress) {
    const saved = await saveAttempt(access.sql, member, lab.no, answers, result.score, result.max, result.passed, progress.final.tries);
    if (!saved) return { ok: false, message: "This attempt could not be saved. Check your course record before retrying." };
    if (lab.kind === "final") retry = !result.passed && progress.final.tries + 1 < GENAI_FINAL.tries;
    revalidatePath(`/org/${member.companySlug}/learning`, "layout");
  }
  return { ok: true, result, percent, preview: !progress, saved: !!progress, retry };
}

export async function markGenaiStep(company: string, id: string, slug: string, kind: "read" | "video") {
  const index = modules.findIndex(unit => unit.id === id);
  const section = modules[index]?.sections.find(s => s.slug === slug);
  if (!section || !(kind === "read" || (kind === "video" && section.duration))) return false;
  const member = await requireCompany(company);
  const access = await genaiAccess(member);
  if (!access?.progress?.open(index + 1)) return false;
  const ok = await saveStep(access.sql, member, index + 1, `${kind}:${slug}`);
  if (ok) revalidatePath(`/org/${member.companySlug}/learning`, "layout");
  return ok;
}

export async function submitPractice(company: string | undefined, slug: string, raw: unknown) {
  const lab = activity(slug);
  if (!lab || lab.kind !== "lab") return false;
  const answers = readAnswers(lab, raw);
  if (Object.keys(answers).length !== 5) return false;
  const feedback = lab.sections.flatMap(s => s.tasks.map(t => t.why));
  if (company === undefined) return process.env.NODE_ENV === "development" && feedback;
  const member = await requireCompany(company);
  const access = await genaiAccess(member);
  if (!access) return false;
  if (!access.progress) return feedback;
  if (!access.progress.open(lab.module)) return false;
  const ok = await saveStep(access.sql, member, lab.module, "lab:" + lab.slug);
  if (ok) revalidatePath(`/org/${member.companySlug}/learning`, "layout");
  return ok && feedback;
}
