"use server";

import { revalidatePath } from "next/cache";
import { adminFor } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { issueKey, revokeKey } from "@/lib/custom-course/api-key";

/** Issues (or replaces) the company's API key. The key is returned once and never stored. */
export async function issueKeyAction(slug: string): Promise<{ ok: true; key: string } | { ok: false; error: string }> {
  const member = await adminFor(slug);
  const sql = db();
  if (!member || !sql) return { ok: false, error: "Only your company's admins can do this." };
  const key = await issueKey(sql, member.companyId, member.email);
  revalidatePath(`/org/${member.companySlug}/settings/api`);
  return key ? { ok: true, key } : { ok: false, error: "The key couldn't be made. Try again." };
}

export async function revokeKeyAction(slug: string): Promise<{ ok: boolean; error?: string }> {
  const member = await adminFor(slug);
  const sql = db();
  if (!member || !sql) return { ok: false, error: "Only your company's admins can do this." };
  const ok = await revokeKey(sql, member.companyId);
  revalidatePath(`/org/${member.companySlug}/settings/api`);
  return ok ? { ok } : { ok, error: "The key couldn't be turned off." };
}
