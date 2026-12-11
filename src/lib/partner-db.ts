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

export interface ClickInfo { source: string; device: string; city: string | null; region: string | null; country: string | null; repeat: boolean }

/** One open of a partner's link, with where it came from. Never blocks the redirect. */
export async function recordPartnerClick(sql: Db, partnerId: string, c?: ClickInfo) {
  let { error } = c
    ? await sql.run`insert into course.partner_clicks (partner_id, source, device, city, region, country, repeat) values (${partnerId}, ${c.source}, ${c.device}, ${c.city}, ${c.region}, ${c.country}, ${c.repeat})`
    : { error: null };
  // Before migration 0122 the extra columns aren't there: still count the open.
  if (!c || error?.code === "42703") ({ error } = await sql.run`insert into course.partner_clicks (partner_id) values (${partnerId})`);
  if (error) console.error("partner click failed:", error.code, error.message);
}

export interface Partner {
  id: string; code: string; name: string; kind: PartnerKind; price: number | null; commission_pct: number;
  contact: string | null; note: string | null; active: boolean; created_at: string;
  old_codes: string[];
  /** Fixed fee paid, in rupees. */
  fee: number | null;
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
             (to_jsonb(p)->>'fee')::int as fee,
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

export interface PartnerBuyer {
  payment_id: string; email: string; amount: number; pct: number; status: string; created_at: string;
  refund_claimed_at: string | null;
}

/**
 * Everything one partner's link led to: the partner, every page step their
 * visitors took (with the browser, device, app and reel tag), link opens per
 * day in India, and every order with what the buyer has done in the course
 * since (lesson passes, final attempts, time zone) for their pace. Null when
 * the partner doesn't exist; `missing` when the tables aren't there yet.
 */
export async function getPartnerDetail(sql: Db, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const partner = await sql.row<Partner>`
    select p.id, p.code, p.name, p.kind, p.price, p.commission_pct, p.contact, p.note, p.active, p.created_at,
           (to_jsonb(p)->>'fee')::int as fee,
           coalesce((select array_agg(a.code order by a.retired_at) from course.partner_code_aliases a where a.partner_id = p.id), '{}') as old_codes
      from course.partners p where p.id = ${id}
  `;
  if (partner.error) {
    if (partner.error.code === "42P01" || partner.error.code === "42703") return "missing" as const;
    throw new Error(`partner read failed: ${partner.error.message}`);
  }
  if (!partner.data) return null;
  const codes = [partner.data.code, ...partner.data.old_codes];

  const [events, clicks, buyers, clickRows] = await Promise.all([
    sql.rows<{ anon: string; email: string | null; step: string; campaign: string | null; coupon: string | null; name: string | null; phone: string | null; in_app: boolean | null; device: string | null; at: string }>`
      select e.anon_id as anon, e.email, e.step, e.props->>'campaign' as campaign,
             e.props->>'coupon' as coupon, e.props->>'name' as name, e.props->>'phone' as phone,
             (e.props->>'inApp')::boolean as in_app, e.device, e.created_at as at
        from course.sd_events e
       where e.event = 'offer' and e.props->>'partner' = any(${codes}) and e.step is not null
       order by e.created_at desc
       limit 20000
    `,
    sql.rows<{ day: string; n: number }>`
      select to_char(k.at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as day, count(*)::int as n
        from course.partner_clicks k where k.partner_id = ${id}
       group by 1
    `,
    sql.rows<PartnerBuyer>`
      select p.id as payment_id, p.email, coalesce(p.amount_inr, case when p.currency = 'INR' then p.amount else 0 end) as amount,
             coalesce(p.partner_pct, 0) as pct, p.status, p.created_at, p.refund_claimed_at
        from course.payments p
       where p.partner_id = ${id}
       order by p.created_at desc
    `,
    // Where each open came from: on its own, so a database without 0122 still shows the page.
    sql.rows<{ source: string | null; device: string | null; city: string | null; region: string | null; country: string | null; repeat: boolean }>`
      select source, device, city, region, country, repeat from course.partner_clicks where partner_id = ${id}
    `,
  ]);
  const failed = events.error ?? clicks.error ?? buyers.error;
  if (failed) throw new Error(`partner detail failed: ${failed.message}`);

  const emails = [...new Set((buyers.data ?? []).filter((b) => b.status === "paid" || b.status === "refunded").map((b) => b.email))];
  const [passes, finals, zones, activity, friends] = emails.length
    ? await Promise.all([
      sql.rows<{ email: string; lesson: string; at: string }>`
        select email, lesson, passed_at as at from course.lesson_checks
         where course = 'system-design' and passed_at is not null and email = any(${emails})
      `,
      sql.rows<{ email: string; attempt: number; score: number; at: string }>`
        select email, attempt, score, taken_at as at from course.final_attempts
         where course = 'system-design' and email = any(${emails})
      `,
      sql.rows<{ email: string; timezone: string | null }>`
        select email, timezone from course.enrollments where course = 'system-design' and email = any(${emails})
      `,
      // What they've done in the course: last seen, and lesson videos watched to the end.
      sql.rows<{ email: string; last_at: string; videos: number; minutes: number }>`
        select email, max(created_at) as last_at,
               count(distinct lesson) filter (where event = 'video_progress' and (props->>'pct')::int >= 100 and lesson is not null and lesson <> 'overview')::int as videos,
               -- The course pings every 30 seconds while a lesson is open.
               (count(*) filter (where event = 'ping') / 2)::int as minutes
          from course.sd_events
         where email = any(${emails}) and event <> 'offer'
         group by email
      `,
      // Friends who bought with their link.
      sql.rows<{ email: string; n: number }>`
        select referrer_email as email, count(*)::int as n from course.payments
         where status = 'paid' and referrer_email = any(${emails})
         group by referrer_email
      `,
    ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return {
    partner: partner.data,
    events: (events.data ?? []).map((e) => ({ anon: e.anon, email: e.email, step: e.step, campaign: e.campaign, coupon: e.coupon, name: e.name, phone: e.phone, inApp: !!e.in_app, device: e.device, at: new Date(e.at).toISOString() })),
    clicks: clicks.data ?? [],
    clickRows: clickRows.error ? null : clickRows.data ?? [],
    activity: (activity.data ?? []).map((a) => ({ ...a, last_at: new Date(a.last_at).toISOString() })),
    friends: friends.data ?? [],
    buyers: (buyers.data ?? []).map((b) => ({ ...b, created_at: new Date(b.created_at).toISOString(), refund_claimed_at: b.refund_claimed_at ? new Date(b.refund_claimed_at).toISOString() : null })),
    passes: passes.data ?? [],
    finals: finals.data ?? [],
    zones: zones.data ?? [],
  };
}
