"use server";

import { allowCompany, viewOf } from "@/lib/company/access";
import { getWorkspaceMember } from "@/lib/company/auth";
import type { PersonDetail } from "@/lib/company/person-detail";
import { courseRoster, loadDetails } from "@/lib/company/person-detail-data";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";

export type DetailResult = { ok: true; detail: PersonDetail } | { ok: false; message: string };

/**
 * One person's full record on a course, for the side panel (user, 13 Dec).
 * Only for whoever sees the course's people page (admins, company heads, team
 * leads), and only for someone in their scope the company assigned it to.
 */
export async function personDetail(slug: string, course: string, rawEmail: string): Promise<DetailResult> {
  const member = await getWorkspaceMember(slug);
  if (!allowCompany(member, slug) || viewOf(member) === "self") return { ok: false, message: "You can't see this person's progress." };
  const email = normaliseEmail(rawEmail);
  const sql = db();
  if (!email || !sql) return { ok: false, message: "Their progress can't be loaded right now. Try again in a minute." };
  const roster = await courseRoster(sql, member, course);
  if (roster === undefined) return { ok: false, message: "That course isn't tracked." };
  if (roster === null) return { ok: false, message: "Their progress can't be loaded right now. Try again in a minute." };
  const person = roster.find((p) => p.email === email);
  if (!person) return { ok: false, message: "That person doesn't have the course assigned here." };
  const details = await loadDetails(sql, member.companyId, course, [person]);
  const detail = details?.get(email);
  return detail ? { ok: true, detail } : { ok: false, message: "Their progress can't be loaded right now. Try again in a minute." };
}
