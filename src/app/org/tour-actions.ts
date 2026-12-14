"use server";

import { allowCompany } from "@/lib/company/access";
import { getWorkspaceMember } from "@/lib/company/auth";
import { saveTourSeen } from "@/lib/company/settings-data";
import { db } from "@/lib/db/client";

/**
 * The workspace tour was skipped or finished: it won't open by itself again.
 * Who it is comes from the session and their membership of this workspace,
 * never from the caller.
 */
export async function markTourSeen(slug: string): Promise<boolean> {
  if (typeof slug !== "string") return false;
  const member = await getWorkspaceMember(slug);
  const sql = db();
  if (!allowCompany(member, slug) || !sql) return false;
  return saveTourSeen(sql, member.companyId, member.email);
}
