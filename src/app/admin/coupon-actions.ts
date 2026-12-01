"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { db } from "@/lib/db/client";
import { couponOf, endOfDayIST } from "@/lib/sd-coupons";
import { SD_OFFER } from "@/lib/sd-offer";

export interface CouponInput { code: string; price: string; maxUses: string; endsOn: string; note: string }

type Result = { ok: true } | { ok: false; message: string };

const MIGRATION = "Run db/migrations/0039_sd_coupons.sql in Neon first.";

/** Makes a System Design coupon code. Owners only. */
export async function createCoupon(i: CouponInput): Promise<Result> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can make coupon codes." };
  const code = couponOf(i.code);
  if (!code) return { ok: false, message: "The code needs 4 to 20 letters or digits, no spaces." };
  const price = Number(i.price);
  if (!Number.isInteger(price) || price < 1 || price >= SD_OFFER.full) return { ok: false, message: `The price must be a whole number of rupees, from 1 to ${SD_OFFER.full - 1}.` };
  const maxUses = i.maxUses.trim() ? Number(i.maxUses) : null;
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) return { ok: false, message: "Uses must be a whole number, or blank for no limit." };
  const endsAt = i.endsOn ? endOfDayIST(i.endsOn) : null;
  if (i.endsOn && !endsAt) return { ok: false, message: "Pick a valid last day, or leave it blank." };
  const note = i.note.trim().slice(0, 120) || null;
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };

  const { data, error } = await sql.row<{ code: string }>`
    insert into course.sd_coupons (code, price, max_uses, ends_at, note, created_by)
    values (${code}, ${price}, ${maxUses}, ${endsAt}, ${note}, ${admin.email})
    on conflict (code) do nothing
    returning code
  `;
  if (error) return { ok: false, message: error.code === "42P01" ? MIGRATION : "That could not be saved." };
  if (!data) return { ok: false, message: `${code} already exists. Pick another code.` };
  await logAdmin(admin, "coupon.create", code, { price, maxUses, endsAt });
  revalidatePath("/admin/coupons");
  return { ok: true };
}

/** Pauses a code so it stops working, or turns it back on. Payments already made keep it. Owners only. */
export async function setCouponPaused(code: string, paused: boolean): Promise<Result> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can change coupon codes." };
  const clean = couponOf(code);
  const sql = db();
  if (!clean || !sql) return { ok: false, message: "Unknown code." };
  const { error } = paused
    ? await sql.run`update course.sd_coupons set paused_at = now() where code = ${clean} and paused_at is null`
    : await sql.run`update course.sd_coupons set paused_at = null where code = ${clean}`;
  if (error) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, paused ? "coupon.pause" : "coupon.resume", clean);
  revalidatePath("/admin/coupons");
  return { ok: true };
}

/**
 * Deletes a code for good: it stops working at checkout and leaves the list.
 * Payments already made keep the code and the price they paid (both are on
 * the payment), so nothing paid is touched. Owners only.
 */
export async function deleteCoupon(code: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can remove coupon codes." };
  const clean = couponOf(code);
  const sql = db();
  if (!clean || !sql) return { ok: false, message: "Unknown code." };
  const { data, error } = await sql.run`delete from course.sd_coupons where code = ${clean}`;
  if (error) return { ok: false, message: "That could not be removed." };
  if (!data) return { ok: false, message: `${clean} was already removed.` };
  await logAdmin(admin, "coupon.delete", clean);
  revalidatePath("/admin/coupons");
  return { ok: true };
}

/**
 * Sets the limits for codes sales interns make: the lowest price and the most
 * people one code can be used by. Codes already made keep their price and
 * uses; pause any you no longer want. Owners only.
 */
export async function setCouponRules(i: { minPrice: string; maxUses: string }): Promise<Result> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can change these limits." };
  const minPrice = Number(i.minPrice);
  if (!Number.isInteger(minPrice) || minPrice < 1 || minPrice > SD_OFFER.full) return { ok: false, message: `The lowest price must be a whole number of rupees, from 1 to ${SD_OFFER.full}.` };
  const maxUses = Number(i.maxUses);
  if (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 10000) return { ok: false, message: "People per code must be a whole number from 1 to 10,000." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { error } = await sql.run`
    insert into course.sales_coupon_rules (id, min_price, max_uses, updated_by)
    values (true, ${minPrice}, ${maxUses}, ${admin.email})
    on conflict (id) do update set min_price = excluded.min_price, max_uses = excluded.max_uses, updated_by = excluded.updated_by, updated_at = now()
  `;
  if (error) return { ok: false, message: error.code === "42P01" ? "Run db/migrations/0108_sales_rep_coupons.sql first." : "That could not be saved." };
  await logAdmin(admin, "coupon.rules", null, { minPrice, maxUses });
  revalidatePath("/admin/coupons");
  revalidatePath("/sales/coupons");
  return { ok: true };
}

/** Stops interns making new codes. Their existing codes keep working until paused. Owners only. */
export async function clearCouponRules(): Promise<Result> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can change these limits." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { error } = await sql.run`delete from course.sales_coupon_rules where id`;
  if (error) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, "coupon.rules", null, { off: true });
  revalidatePath("/admin/coupons");
  revalidatePath("/sales/coupons");
  return { ok: true };
}

/**
 * Turns coupon codes on or off for one sales intern, with their own lowest
 * price (blank = the default). Off stops new codes; ones already made keep
 * working until paused. Owners only.
 */
export async function setRepCouponAccess(i: { email: string; on: boolean; minPrice: string }): Promise<Result> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can change coupon access." };
  const minPrice = i.minPrice.trim() ? Number(i.minPrice) : null;
  if (minPrice !== null && (!Number.isInteger(minPrice) || minPrice < 1 || minPrice > SD_OFFER.full)) {
    return { ok: false, message: `Their lowest price must be a whole number of rupees from 1 to ${SD_OFFER.full}, or blank for the default.` };
  }
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { data, error } = await sql.run`
    update course.sales_reps set coupons_on = ${i.on}, coupon_min_price = ${minPrice} where email = ${i.email.trim().toLowerCase()}
  `;
  if (error) return { ok: false, message: error.code === "42703" ? "Run db/migrations/0109_sales_rep_coupon_access.sql first." : "That could not be saved." };
  if (!data) return { ok: false, message: "That intern isn't on the team." };
  await logAdmin(admin, "coupon.rules", i.email, { on: i.on, minPrice });
  revalidatePath("/admin/sales/team/[email]", "page");
  revalidatePath("/sales/coupons");
  return { ok: true };
}
