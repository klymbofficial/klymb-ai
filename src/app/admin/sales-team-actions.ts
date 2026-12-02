"use server";

import { revalidatePath } from "next/cache";
import type { SalesResult } from "@/app/admin/sales-actions";
import { getSalesAdmin } from "@/lib/admin/auth";
import { getOwners } from "@/lib/admin/sales";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";
import { dailyOutreachOf, monthOfTarget, splitEqually, targetOf } from "@/lib/sales-team";

const profilePath = (email: string) => `/admin/sales/team/${encodeURIComponent(email)}`;

/** Sets an intern's sign-up target for a month. An empty box clears it. */
export async function saveRepTarget(emailRaw: string, monthRaw: string, value: string): Promise<SalesResult> {
  const admin = await getSalesAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const email = normaliseEmail(emailRaw);
  const month = monthOfTarget(monthRaw);
  if (!email || !month) return { ok: false, message: "That could not be saved." };
  const clear = value.trim() === "";
  const signups = clear ? null : targetOf(value);
  if (!clear && signups === null) return { ok: false, message: "Enter a whole number, like 10." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { error } = clear
    ? await sql.run`delete from course.sales_rep_targets where email = ${email} and month = ${month}::date`
    : await sql.run`
        insert into course.sales_rep_targets (email, month, signups, set_by)
        select ${email}, ${month}::date, ${signups}, ${admin.email}
         where exists (select 1 from course.sales_reps where email = ${email})
        on conflict (email, month) do update set signups = excluded.signups, set_by = excluded.set_by, updated_at = now()
      `;
  if (error) {
    console.error("rep target save failed:", error.code, error.message);
    return { ok: false, message: error.code === "42P01" ? "Run db/migrations/0107_sales_rep_targets.sql first." : "That could not be saved." };
  }
  revalidatePath("/admin/sales/team");
  revalidatePath(profilePath(email));
  return { ok: true };
}

/**
 * Hands every open lead (not Signed or Rejected) an intern owns to someone
 * else who can work Sales. Signed and rejected leads keep their name.
 */
export async function moveOpenLeads(fromRaw: string, toRaw: string): Promise<SalesResult> {
  const admin = await getSalesAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const from = normaliseEmail(fromRaw);
  const to = normaliseEmail(toRaw);
  if (!from || !to) return { ok: false, message: "Pick who gets the leads." };
  if (from === to) return { ok: false, message: "Pick someone else." };
  if (!(await getOwners()).some((o) => o.email === to)) return { ok: false, message: "They can't be given leads." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { data, error } = await sql.row<{ moved: number }>`
    with moved as (
      update course.sales_leads set owner_email = ${to}, updated_at = now()
       where owner_email = ${from} and stage not in ('signed', 'rejected')
      returning 1
    )
    select count(*)::int as moved from moved
  `;
  if (error) {
    console.error("move open leads failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved." };
  }
  for (const p of ["/admin/sales", "/admin/sales/leads", "/admin/sales/team", "/sales", "/sales/list", "/sales/board", profilePath(from), profilePath(to)]) revalidatePath(p);
  return { ok: true, id: String(data?.moved ?? 0) };
}

/** Sets how many messages or calls an intern should make each day. An empty box clears it. */
export async function saveRepDailyOutreach(emailRaw: string, value: string): Promise<SalesResult> {
  if (!(await getSalesAdmin())) return { ok: false, message: "Not authorised." };
  const email = normaliseEmail(emailRaw);
  if (!email) return { ok: false, message: "That could not be saved." };
  const clear = value.trim() === "";
  const daily = clear ? null : dailyOutreachOf(value);
  if (!clear && daily === null) return { ok: false, message: "Enter a whole number from 1 to 1,000." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { error } = await sql.run`update course.sales_reps set daily_outreach = ${daily} where email = ${email}`;
  if (error) {
    console.error("rep daily outreach save failed:", error.code, error.message);
    return { ok: false, message: error.code === "42703" ? "Run db/migrations/0114_sales_rep_daily_outreach.sql first." : "That could not be saved." };
  }
  revalidatePath("/admin/sales/team");
  revalidatePath(profilePath(email));
  return { ok: true };
}

export type ShareListResult = { ok: true; given: { email: string; n: number }[] } | { ok: false; message: string };

/**
 * Shares out a whole list (a lead's "Source detail", such as "US AI cohort"):
 * every unassigned lead in it that isn't Signed or Rejected goes to one
 * person, or is split equally among several, oldest first. Leads someone
 * already owns keep their owner.
 */
export async function shareList(listRaw: string, peopleRaw: string[]): Promise<ShareListResult> {
  if (!(await getSalesAdmin())) return { ok: false, message: "Not authorised." };
  const list = String(listRaw ?? "").trim();
  const people = [...new Set(peopleRaw.map((p) => normaliseEmail(p)).filter((p): p is string => Boolean(p)))];
  if (!list) return { ok: false, message: "Pick a list first." };
  if (people.length === 0) return { ok: false, message: "Pick who gets the leads." };
  const allowed = new Set((await getOwners()).map((o) => o.email));
  if (people.some((p) => !allowed.has(p))) return { ok: false, message: "Someone picked can't be given leads." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { data, error } = await sql.rows<{ id: string }>`
    select id from course.sales_leads
     where trim(source_detail) = ${list} and owner_email is null and stage not in ('signed', 'rejected')
     order by created_at, id
  `;
  if (error) {
    console.error("share list read failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved." };
  }
  const ids = (data ?? []).map((r) => r.id);
  if (ids.length === 0) return { ok: false, message: "No unassigned open leads left in this list." };
  const given: { email: string; n: number }[] = [];
  for (const part of splitEqually(ids, people)) {
    if (part.ids.length === 0) { given.push({ email: part.email, n: 0 }); continue; }
    // owner_email is null again here, so a lead taken meanwhile isn't moved.
    const r = await sql.row<{ n: number }>`
      with moved as (
        update course.sales_leads set owner_email = ${part.email}, updated_at = now()
         where id = any(${part.ids}::uuid[]) and owner_email is null
        returning 1
      )
      select count(*)::int as n from moved
    `;
    if (r.error) {
      console.error("share list update failed:", r.error.code, r.error.message);
      return { ok: false, message: "Only part of the list could be shared. Check the list and try again." };
    }
    given.push({ email: part.email, n: r.data?.n ?? 0 });
  }
  for (const p of ["/admin/sales", "/admin/sales/leads", "/admin/sales/team", "/sales", "/sales/list", "/sales/board"]) revalidatePath(p);
  for (const p of people) revalidatePath(profilePath(p));
  return { ok: true, given };
}
