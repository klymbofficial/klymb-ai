import "server-only";
import type { Db } from "@/lib/db/client";
import type { PartnerFunnel, PartnerKind, PartnerOffer, PartnerPayout, PartnerSale } from "@/lib/partners";

/**
 * The partner behind a code, if they're active. An old code they had before
 * (course.partner_code_aliases) still finds them and returns their current
 * code. `error.code` 42P01 means migration 0121 hasn't run.
 */
export function findPartner(sql: Db, code: string) {
  return sql.row<PartnerOffer & { id: string; commission_pct: number }>`
    select p.id, p.code, p.name, p.price, p.commission_pct from course.partners p
     where p.active and (p.code = ${code} or p.id = (select a.partner_id from course.partner_code_aliases a where a.code = ${code}))
     order by (p.code = ${code}) desc
     limit 1
  `;
}

/** One open of a partner's link. Never blocks the redirect. */
export async function recordPartnerClick(sql: Db, partnerId: string) {
  const { error } = await sql.run`insert into course.partner_clicks (partner_id) values (${partnerId})`;
  if (error) console.error("partner click failed:", error.code, error.message);
}

export interface Partner {
  id: string; code: string; name: string; kind: PartnerKind; price: number | null; commission_pct: number;
  contact: string | null; note: string | null; active: boolean; created_at: string;
  old_codes: string[];
}

export interface PartnerBoard { partners: (Partner & { funnel: PartnerFunnel })[]; sales: PartnerSale[]; payouts: PartnerPayout[] }

/**
 * Every partner with their link funnel, every sale credited to them and every
 * payout, for Admin › Partners. Steps on the page are counted once per
 * browser, from the events the page sends with the partner's code (old codes
 * included). Null when the tables aren't there yet.
 */
export async function getPartnerBoard(sql: Db): Promise<PartnerBoard | null> {
  const [partners, sales, payouts] = await Promise.all([
    sql.rows<Partner & PartnerFunnel>`
      with codes as (
        select id as partner_id, code from course.partners
        union all
        select partner_id, code from course.partner_code_aliases
      ),
      steps as (
        select c.partner_id, e.step, count(distinct e.anon_id)::int as n
          from course.sd_events e
          join codes c on c.code = e.props->>'partner'
         where e.event = 'offer' and e.props ? 'partner'
         group by c.partner_id, e.step
      )
      select p.id, p.code, p.name, p.kind, p.price, p.commission_pct, p.contact, p.note, p.active, p.created_at,
             coalesce((select array_agg(a.code order by a.retired_at) from course.partner_code_aliases a where a.partner_id = p.id), '{}') as old_codes,
             (select count(*)::int from course.partner_clicks k where k.partner_id = p.id) as clicks,
             coalesce((select n from steps s where s.partner_id = p.id and s.step = 'view'), 0) as viewed,
             coalesce((select n from steps s where s.partner_id = p.id and s.step = 'google'), 0) as "signIn",
             coalesce((select n from steps s where s.partner_id = p.id and s.step = 'form_start'), 0) as form,
             coalesce((select n from steps s where s.partner_id = p.id and s.step = 'rzp_open'), 0) as checkout
        from course.partners p
       order by p.active desc, p.created_at
    `,
    sql.rows<PartnerSale>`
      select p.partner_id, coalesce(p.amount_inr, case when p.currency = 'INR' then p.amount else 0 end) as amount,
             coalesce(p.partner_pct, 0) as pct, p.status, p.created_at, p.email
        from course.payments p
       where p.partner_id is not null
       order by p.created_at desc
    `,
    sql.rows<PartnerPayout>`
      select partner_id, to_char(month, 'YYYY-MM-DD') as month, amount, method, reference, paid_at
        from course.partner_payouts order by paid_at desc
    `,
  ]);
  if (partners.error || sales.error || payouts.error) {
    const e = partners.error ?? sales.error ?? payouts.error;
    if (e?.code === "42P01" || e?.code === "42703") return null;
    throw new Error(`partner board failed: ${e?.message}`);
  }
  return {
    partners: (partners.data ?? []).map(({ clicks, viewed, signIn, form, checkout, ...p }) => ({ ...p, funnel: { clicks, viewed, signIn, form, checkout } })),
    sales: sales.data ?? [],
    payouts: payouts.data ?? [],
  };
}
