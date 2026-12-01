"use server";

import { revalidatePath } from "next/cache";
import type { SalesResult } from "@/app/admin/sales-actions";
import { getSalesAdmin } from "@/lib/admin/auth";
import { getOwners } from "@/lib/admin/sales";
import { db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";
import { monthOfTarget, targetOf } from "@/lib/sales-team";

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
