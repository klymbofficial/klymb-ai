"use server";

import { revalidatePath } from "next/cache";
import { AI_ENG_DAYS } from "@/data/ai-engineering/course";
import { isEngineeringCourse, AGENTIC, GENAI, genaiModules } from "@/data/genai-rag/catalog";
import { TRUST_OPS_COURSE, TRUST_OPS_MODULES } from "@/data/trust-ops/course";
import { allowCompany, isAdmin } from "@/lib/company/access";
import { logCompany } from "@/lib/company/audit";
import { getWorkspaceMember } from "@/lib/company/auth";
import { courseRoster } from "@/lib/company/person-detail-data";
import { resetProgress } from "@/lib/company/progress-reset";
import { readResetScope, type ResetCourse } from "@/lib/company/progress-reset-rules";
import { AI_ENGINEERING_COURSE, SYSTEM_DESIGN } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";
import { SD_COURSE } from "@/lib/sd-offer";

export type ResetResult = { ok: true; message: string } | { ok: false; message: string };

const COURSES: Record<string, ResetCourse> = {
  [SD_COURSE]: { hasFinal: true, unitIds: SYSTEM_DESIGN.lessons.map((l) => l.id) },
  [AI_ENGINEERING_COURSE]: { hasFinal: false, unitIds: AI_ENG_DAYS.map((d) => String(d.day)) },
  [AGENTIC]: { hasFinal: true, unitIds: genaiModules.map(m => String(m.no)) },
  [GENAI]: { hasFinal: true, unitIds: genaiModules.map(m => String(m.no)) },
  [TRUST_OPS_COURSE]: { hasFinal: true, unitIds: TRUST_OPS_MODULES.map((m) => String(m.no)) },
};
const UNAVAILABLE: ResetResult = { ok: false, message: "That didn't work. Nothing was reset. Try again in a minute." };

/**
 * Deletes one employee's progress on a course (user, 13 Dec): company admins
 * only, for someone the company assigned the course to, with no email to
 * them. Recorded in the audit log with what was reset and how many records.
 */
export async function resetEmployeeProgress(slug: string, course: string, rawEmail: string, raw: { what?: unknown; ids?: unknown }): Promise<ResetResult> {
  const member = await getWorkspaceMember(slug);
  if (!allowCompany(member, slug) || !isAdmin(member)) return { ok: false, message: "Only company admins can reset progress." };
  const shape = COURSES[course];
  const scope = shape ? readResetScope(shape, raw) : null;
  if (!scope) return { ok: false, message: "Choose what to reset." };
  const email = normaliseEmail(rawEmail);
  const sql = db();
  if (!email || !sql) return UNAVAILABLE;
  const roster = await courseRoster(sql, member, course);
  if (!roster) return UNAVAILABLE;
  const person = roster.find((p) => p.email === email);
  if (!person) return { ok: false, message: "That person doesn't have the course assigned here." };

  const counts = await resetProgress(sql, member.companyId, course, email, scope);
  if (!counts) return UNAVAILABLE;
  await logCompany(member, "company.progress_reset", { course, email, what: scope.what, units: scope.ids, ...counts });
  revalidatePath(`/org/${slug}/learning`, "layout");

  const who = person.name ?? email;
  const part = scope.what === "all" ? "all their progress" : scope.what === "final" ? "their final assessment tries" : `${scope.ids.length} ${course === AI_ENGINEERING_COURSE ? "day" : course === TRUST_OPS_COURSE || isEngineeringCourse(course) ? "module" : "lesson"}${scope.ids.length === 1 ? "" : "s"}`;
  return { ok: true, message: `Reset ${part} for ${who}.${counts.certificates ? " Their certificate was revoked." : ""}` };
}
