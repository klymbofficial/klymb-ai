"use server";

import { adminTimeline } from "@/lib/admin/b2b-activity-data";
import type { TimelineEvent } from "@/lib/company/journey";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";

/** One company member's history, for the admin B2B activity page. Klymb admins only. */
export async function companyPersonTimeline(companyId: unknown, rawEmail: unknown): Promise<{ ok: true; events: TimelineEvent[] } | { ok: false; message: string }> {
  const email = normaliseEmail(rawEmail);
  const sql = db();
  if (typeof companyId !== "string" || !/^[0-9a-f-]{36}$/i.test(companyId) || !email || !sql) return { ok: false, message: "This can't be loaded right now." };
  const events = await adminTimeline(sql, companyId, email);
  if (events === undefined) return { ok: false, message: "That person isn't in this company any more." };
  if (!events) return { ok: false, message: "This can't be loaded right now." };
  return { ok: true, events };
}
