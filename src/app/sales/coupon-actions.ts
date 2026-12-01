"use server";

import { revalidatePath } from "next/cache";
import { getSalesUser } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { db } from "@/lib/db/client";
import { couponOf, findCouponRules, repCouponProblem } from "@/lib/sd-coupons";
import { SD_OFFER } from "@/lib/sd-offer";

type Result = { ok: true } | { ok: false; message: string };

/**
 * An intern makes a System Design coupon code within the owner's limits. It is
 * live at once and shows in Admin › Coupons with the intern's name on it.
 */
export async function createRepCoupon(i: { code: string; price: string; maxUses: string; note: string }): Promise<Result> {
  const user = await getSalesUser();
  if (user?.role !== "rep") return { ok: false, message: "Only sales interns make codes here. Owners use Admin › Coupons." };
  const code = couponOf(i.code);
  if (!code) return { ok: false, message: "The code needs 4 to 20 letters or digits, no spaces." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const rules = await findCouponRules(sql);
  if (rules.error) return { ok: false, message: "That could not be saved." };
  const price = Number(i.price);
  const maxUses = i.maxUses.trim() ? Number(i.maxUses) : rules.data?.max_uses ?? 0;
  const problem = repCouponProblem({ price, maxUses }, rules.data, SD_OFFER.full);
  if (problem) return { ok: false, message: problem };
  const note = i.note.trim().slice(0, 120) || null;

  const { data, error } = await sql.row<{ code: string }>`
    insert into course.sd_coupons (code, price, max_uses, note, created_by)
    values (${code}, ${price}, ${maxUses}, ${note}, ${user.email})
    on conflict (code) do nothing
    returning code
  `;
  if (error) return { ok: false, message: "That could not be saved." };
  if (!data) return { ok: false, message: `${code} is already taken. Pick another code.` };
  await logAdmin(user, "coupon.create", code, { price, maxUses, by: "intern" });
  revalidatePath("/sales/coupons");
  revalidatePath("/admin/coupons");
  return { ok: true };
}

/** An intern pauses one of their own codes, or turns it back on. */
export async function setRepCouponPaused(code: string, paused: boolean): Promise<Result> {
  const user = await getSalesUser();
  if (user?.role !== "rep") return { ok: false, message: "Not allowed." };
  const clean = couponOf(code);
  const sql = db();
  if (!clean || !sql) return { ok: false, message: "Unknown code." };
  const { data, error } = paused
    ? await sql.run`update course.sd_coupons set paused_at = now() where code = ${clean} and created_by = ${user.email} and paused_at is null`
    : await sql.run`update course.sd_coupons set paused_at = null where code = ${clean} and created_by = ${user.email}`;
  if (error) return { ok: false, message: "That could not be saved." };
  if (!data) return { ok: false, message: "That isn't one of your codes." };
  await logAdmin(user, paused ? "coupon.pause" : "coupon.resume", clean, { by: "intern" });
  revalidatePath("/sales/coupons");
  revalidatePath("/admin/coupons");
  return { ok: true };
}
