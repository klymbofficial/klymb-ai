"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { canSendClaudeLinkedinAsk } from "@/lib/claude-linkedin-ask";
import { db } from "@/lib/db/client";

export type GroupMarkResult = { ok: true; matched: number; numbers: number } | { ok: false; message: string };

/**
 * Marks Claude learners as in the WhatsApp group from phone numbers pasted
 * off the group's member list. WhatsApp gives a website no way to read the
 * group, so this is how the admin tells the site. Matched on the last 10
 * digits, so "+91 70588 33165" and "7058833165" are the same number.
 * Only adds: a learner already marked stays marked.
 */
export async function markClaudeGroupMembers(pasted: string): Promise<GroupMarkResult> {
  const admin = await getAdmin();
  if (!admin || !canSendClaudeLinkedinAsk(admin.email)) return { ok: false, message: "Not authorised." };
  const tails = [...new Set(
    String(pasted ?? "").slice(0, 20000)
      .split(/[\n,;]+/)
      .map((line) => line.replace(/\D/g, ""))
      .filter((d) => d.length >= 10 && d.length <= 15)
      .map((d) => d.slice(-10)),
  )];
  if (!tails.length) return { ok: false, message: "No phone numbers found. Paste one number per line." };

  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { data, error } = await sql.rows<{ id: string }>`
    update course.learners
       set whatsapp_joined_at = now()
     where track = 'claude'
       and whatsapp_joined_at is null
       and phone is not null
       and right(regexp_replace(phone, '\\D', '', 'g'), 10) = any(${tails}::text[])
    returning id
  `;
  if (error) {
    console.error("claude group mark failed:", error.code, error.message);
    return { ok: false, message: "That couldn't be saved right now. Try again." };
  }
  await logAdmin(admin, "learner.whatsapp_group", null, { numbers: tails.length, matched: data?.length ?? 0 });
  revalidatePath("/admin/registrations");
  return { ok: true, matched: data?.length ?? 0, numbers: tails.length };
}
