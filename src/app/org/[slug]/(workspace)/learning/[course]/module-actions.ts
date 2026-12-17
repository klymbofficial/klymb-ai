"use server";

import { revalidatePath } from "next/cache";
import { TRUST_OPS_COURSE, courseStanding } from "@/data/trust-ops/course";
import { requireCompany } from "@/lib/company/auth";
import { myAttempts, myTrustOpsAssignment, recordModuleStep, type ModuleStepName } from "@/lib/company/trust-ops-data";
import { db } from "@/lib/db/client";

/**
 * Ticks "Watch the video" on a module's checklist (the workbook is read as lessons, with no tick: user, 17 Dec)
 * (user, 17 Dec; 0133): for a learner the course is assigned to, on a module
 * that is open to them. Someone previewing gets nothing recorded.
 */
export async function markModuleStep(slug: string, module: number, step: ModuleStepName): Promise<{ ok: boolean }> {
  if (!Number.isInteger(module) || module < 1 || module > 8 || step !== "video") return { ok: false };
  const member = await requireCompany(slug);
  const sql = db();
  if (!sql) return { ok: false };
  const mine = await myTrustOpsAssignment(sql, member);
  if (!mine) return { ok: false };
  const attempts = await myAttempts(sql, member);
  if (!attempts || !courseStanding(attempts).modules[module - 1]?.open) return { ok: false };
  const ok = await recordModuleStep(sql, member, module, step);
  if (ok) revalidatePath(`/org/${member.companySlug}/learning/${TRUST_OPS_COURSE}`, "layout");
  return { ok };
}
