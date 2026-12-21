"use server";

import { revalidatePath } from "next/cache";
import { getKlymbAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { saveSpend } from "@/lib/admin/chatgpt-ads-queries";
import { adIdOf, isDay, parseSpendImport, spendRowOf, type SpendInput } from "@/lib/chatgpt-ads";
import { db } from "@/lib/db/client";
import { todayInIndia } from "@/lib/learn";

export type SpendResult = { ok: true; message: string } | { ok: false; problems: string[] };

const no = (...problems: string[]): SpendResult => ({ ok: false, problems });
const PAGE = "/admin/chatgpt-ads";
const FAILED = "That could not be saved. If migration 0139 hasn't run here, run it first.";

/** One day's actual spend for one ad, typed by an admin. */
export async function addSpend(input: SpendInput): Promise<SpendResult> {
  const admin = await getKlymbAdmin();
  if (!admin) return no("Not authorised.");
  const text = (v: unknown) => String(v ?? "").slice(0, 100);
  const out = spendRowOf({ day: text(input?.day), adId: text(input?.adId), offer: text(input?.offer), amount: text(input?.amount), impressions: text(input?.impressions), clicks: text(input?.clicks) }, todayInIndia());
  if ("problem" in out) return no(out.problem);
  const sql = db();
  if (!sql) return no("Unavailable right now.");
  const { data, error } = await saveSpend(sql, [out.row], "manual", admin.email);
  if (error || !data) return no(FAILED);
  await logAdmin(admin, "ads.spend_save", out.row.ad_id, { ...out.row, replaced: data[0]?.replaced ?? false });
  revalidatePath(PAGE);
  return { ok: true, message: data[0]?.replaced ? "Saved. It replaced the earlier figure for that day and ad." : "Saved." };
}

/** Many days at once, from a CSV or cells pasted from a spreadsheet. One bad line and nothing is saved. */
export async function importSpend(csv: string): Promise<SpendResult> {
  const admin = await getKlymbAdmin();
  if (!admin) return no("Not authorised.");
  if (typeof csv !== "string" || csv.length > 200_000) return no("That file is too large.");
  const out = parseSpendImport(csv, todayInIndia());
  if ("problems" in out) return no(...out.problems.slice(0, 20));
  const sql = db();
  if (!sql) return no("Unavailable right now.");
  const { data, error } = await saveSpend(sql, out.rows, "import", admin.email);
  if (error || !data) return no(FAILED);
  const replaced = data.filter((r) => r.replaced).length;
  await logAdmin(admin, "ads.spend_import", null, { rows: data.length, replaced, entries: out.rows.map((r) => `${r.day} ${r.ad_id} ₹${r.amount_paise / 100}`).join(", ") });
  revalidatePath(PAGE);
  return { ok: true, message: `Imported ${data.length} row${data.length === 1 ? "" : "s"}: ${data.length - replaced} new, ${replaced} replaced.` };
}

/** Takes a wrong entry out; that day then shows as missing again. */
export async function removeSpend(day: string, adId: string): Promise<SpendResult> {
  const admin = await getKlymbAdmin();
  if (!admin) return no("Not authorised.");
  if (!isDay(day) || !adIdOf(adId)) return no("That entry no longer exists.");
  const sql = db();
  if (!sql) return no("Unavailable right now.");
  const { data, error } = await sql.row<{ amount_paise: number }>`
    delete from course.ad_spend where day = ${day}::date and ad_id = ${adId} returning amount_paise
  `;
  if (error) return no(FAILED);
  if (!data) return no("That entry no longer exists.");
  await logAdmin(admin, "ads.spend_remove", adId, { day, amount_paise: data.amount_paise });
  revalidatePath(PAGE);
  return { ok: true, message: "Removed." };
}
