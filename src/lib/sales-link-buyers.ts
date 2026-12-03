import "server-only";
import type { Db } from "@/lib/db/client";
import { normalisePhone } from "@/lib/sales";

/**
 * Someone who paid through an intern's link (or an intern's coupon) is that
 * intern's win: the buyer goes into Sales as a Signed lead owned by them.
 *
 * If the buyer is already a lead (same email, or same phone from their
 * registration), that lead moves to Signed and to the intern. If not, a new
 * lead is added, list "Intern link". Each payment is done once
 * (course.payments.lead_signed_at), so moving the lead later sticks.
 *
 * Runs when a payment comes in and with every Sales sync, which also picks
 * up sales made before this existed. `orderId` narrows it to one order.
 * Only paid orders count; a refunded one is left alone.
 */
export async function signLinkBuyers(sql: Db, orderId: string | null = null): Promise<number> {
  const { data, error } = await sql.rows<{ id: string; email: string; created_at: string; intern: string; intern_name: string | null; name: string | null; phone: string | null }>`
    select p.id, lower(p.email) as email, p.created_at, k.email as intern,
           (select r.name from course.sales_reps r where r.email = k.email) as intern_name,
           coalesce(pr.name, rg.name) as name, coalesce(pr.phone, rg.phone) as phone
      from course.payments p
      join (select code, email from course.intern_codes
            union all
            select code, email from course.intern_code_aliases) k on k.code = p.intern_code
      left join lateral (
        select name, phone from course.sd_preregistrations where email = lower(p.email) limit 1
      ) pr on true
      left join lateral (
        select name, phone from course.registrations where lower(email) = lower(p.email) order by created_at desc limit 1
      ) rg on true
     where p.intern_code is not null and p.status = 'paid' and p.lead_signed_at is null and p.email is not null
       and (${orderId}::text is null or p.razorpay_order_id = ${orderId})
     order by p.created_at
     limit 200
  `;
  if (error) {
    // Before 0116 (or 0115) has run there's nothing to do yet.
    if (error.code !== "42703" && error.code !== "42P01") console.error("link buyers read failed:", error.code, error.message);
    return 0;
  }

  let done = 0;
  for (const b of data ?? []) {
    const phone = normalisePhone(b.phone ?? "");
    const name = (b.name?.trim() || b.email.split("@")[0]).slice(0, 120);
    const day = new Date(b.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
    const note = `Paid ${day} through ${b.intern_name ?? b.intern}'s link, moved to Signed automatically`;

    const found = await sql.row<{ id: string }>`
      select id from course.sales_leads
       where email = ${b.email}
          or (${phone}::text is not null and phone is not null and right(phone, 10) = right(${phone}, 10))
       order by (email = ${b.email}) desc nulls last, created_at
       limit 1
    `;
    if (found.error) {
      console.error("link buyer lookup failed:", found.error.code, found.error.message);
      continue;
    }
    const write = found.data
      ? await sql.run`
          update course.sales_leads set
            stage = 'signed',
            stage_changed_at = case when stage = 'signed' then stage_changed_at else now() end,
            signed_at = coalesce(signed_at, ${b.created_at}::timestamptz),
            owner_email = ${b.intern},
            next_follow_up = null,
            notes = concat_ws(E'\n', nullif(notes, ''), ${note}::text),
            updated_at = now()
           where id = ${found.data.id}`
      : await sql.run`
          insert into course.sales_leads (name, phone, email, source, source_detail, stage, stage_changed_at, signed_at, owner_email, notes, created_by)
          values (${name}, ${phone}, ${b.email}, 'website', 'Intern link', 'signed', now(), ${b.created_at}::timestamptz, ${b.intern}, ${note}, 'intern-link')
          on conflict do nothing`;
    if (write.error) {
      console.error("link buyer sign failed:", write.error.code, write.error.message);
      continue;
    }
    const mark = await sql.run`update course.payments set lead_signed_at = now() where id = ${b.id}`;
    if (mark.error) console.error("link buyer mark failed:", mark.error.code, mark.error.message);
    else done++;
  }
  return done;
}
