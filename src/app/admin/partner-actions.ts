"use server";

import { revalidatePath } from "next/cache";
import { getKlymbAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { db } from "@/lib/db/client";
import { partnerCodeOf, partnerProblem, type PartnerInput } from "@/lib/partners";
import { SD_OFFER } from "@/lib/sd-offer";

type Result = { ok: true; code?: string } | { ok: false; message: string };

const MIGRATION = "Partners aren't set up yet: migration 0121_partners.sql hasn't run.";
const PATH = "/admin/partners";

/** The form, cleaned for saving. Assumes partnerProblem passed. */
function rowOf(i: PartnerInput) {
  return {
    name: i.name.trim(),
    kind: i.kind,
    code: partnerCodeOf(i.code)!,
    price: i.price.trim() ? Number(i.price) : null,
    pct: Number(i.pct),
    contact: i.contact.trim() || null,
    note: i.note.trim() || null,
    fee: i.fee?.trim() ? Number(i.fee) : null,
  };
}

/** Adds a creator or faculty member with their link code, price and commission. Klymb account only. */
export async function createPartner(i: PartnerInput): Promise<Result> {
  const admin = await getKlymbAdmin();
  if (!admin) return { ok: false, message: "Only the Klymb account can do this." };
  const problem = partnerProblem(i, SD_OFFER.full);
  if (problem) return { ok: false, message: problem };
  const r = rowOf(i);
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  // A code anyone had before stays theirs, so an old link never starts crediting someone new.
  const { data, error } = await sql.row<{ code: string }>`
    insert into course.partners (code, name, kind, price, commission_pct, contact, note, fee, created_by)
    select ${r.code}, ${r.name}, ${r.kind}, ${r.price}, ${r.pct}, ${r.contact}, ${r.note}, ${r.fee}, ${admin.email}
     where not exists (select 1 from course.partner_code_aliases where code = ${r.code})
    on conflict (code) do nothing
    returning code
  `;
  if (error) return { ok: false, message: error.code === "42P01" ? MIGRATION : "That could not be saved." };
  if (!data) return { ok: false, message: `${r.code} is taken. Pick another link code.` };
  await logAdmin(admin, "partner.create", r.code, { name: r.name, kind: r.kind, price: r.price, pct: r.pct, fee: r.fee });
  revalidatePath(PATH);
  return { ok: true, code: data.code };
}

/**
 * Changes a partner's details. A new link code keeps the old one working
 * (course.partner_code_aliases). A new commission applies to sales from now
 * on; past sales keep the rate they were made at. Klymb account only.
 */
export async function updatePartner(id: string, i: PartnerInput): Promise<Result> {
  const admin = await getKlymbAdmin();
  if (!admin) return { ok: false, message: "Only the Klymb account can do this." };
  const problem = partnerProblem(i, SD_OFFER.full);
  if (problem) return { ok: false, message: problem };
  const r = rowOf(i);
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { data: was, error: readError } = await sql.row<{ code: string }>`select code from course.partners where id = ${id}`;
  if (readError) return { ok: false, message: readError.code === "42P01" ? MIGRATION : "That could not be saved." };
  if (!was) return { ok: false, message: "That partner no longer exists." };

  if (was.code !== r.code) {
    const { data: taken } = await sql.row<{ n: number }>`
      select ((select count(*) from course.partners where code = ${r.code} and id <> ${id})
            + (select count(*) from course.partner_code_aliases where code = ${r.code} and partner_id <> ${id}))::int as n
    `;
    if (taken?.n) return { ok: false, message: `${r.code} is taken. Pick another link code.` };
    // Their own old code coming back: drop it from the old list first.
    await sql.run`delete from course.partner_code_aliases where code = ${r.code} and partner_id = ${id}`;
    const kept = await sql.run`insert into course.partner_code_aliases (code, partner_id) values (${was.code}, ${id}) on conflict (code) do nothing`;
    if (kept.error) return { ok: false, message: "That could not be saved." };
  }
  const { error } = await sql.run`
    update course.partners
       set code = ${r.code}, name = ${r.name}, kind = ${r.kind}, price = ${r.price}, commission_pct = ${r.pct}, contact = ${r.contact}, note = ${r.note}, fee = ${r.fee}
     where id = ${id}
  `;
  if (error) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, "partner.update", r.code, { from: was.code, name: r.name, kind: r.kind, price: r.price, pct: r.pct, fee: r.fee });
  revalidatePath(PATH);
  return { ok: true, code: r.code };
}

/** Pauses a partner's link (it then opens the normal page, credits nobody) or turns it back on. Klymb account only. */
export async function setPartnerActive(id: string, active: boolean): Promise<Result> {
  const admin = await getKlymbAdmin();
  if (!admin) return { ok: false, message: "Only the Klymb account can do this." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const { data, error } = await sql.row<{ code: string }>`update course.partners set active = ${active} where id = ${id} returning code`;
  if (error || !data) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, active ? "partner.resume" : "partner.pause", data.code, {});
  revalidatePath(PATH);
  return { ok: true };
}

/** Records a payout to a partner for a month. Amount in rupees, as typed. Klymb account only. */
export async function recordPartnerPayout(input: { id: string; month: string; rupees: string; method: string; reference: string }): Promise<Result> {
  const admin = await getKlymbAdmin();
  if (!admin) return { ok: false, message: "Only the Klymb account can do this." };
  const rupees = Number(input.rupees);
  if (!Number.isFinite(rupees) || rupees <= 0 || rupees > 10_00_000) return { ok: false, message: "Enter the amount paid, in rupees." };
  if (!/^\d{4}-\d{2}$/.test(input.month)) return { ok: false, message: "Pick a month." };
  const method = ["upi", "bank", "other"].includes(input.method) ? input.method : "other";
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  const amount = Math.round(rupees * 100);
  const { error } = await sql.run`
    insert into course.partner_payouts (partner_id, month, amount, method, reference, created_by)
    values (${input.id}, ${`${input.month}-01`}::date, ${amount}, ${method}, ${input.reference.trim().slice(0, 120) || null}, ${admin.email})
  `;
  if (error) return { ok: false, message: error.code === "42P01" ? MIGRATION : "That could not be saved." };
  await logAdmin(admin, "partner.payout", input.id, { month: input.month, amount, method });
  revalidatePath(PATH);
  return { ok: true };
}
