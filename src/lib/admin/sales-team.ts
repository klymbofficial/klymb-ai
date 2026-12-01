import "server-only";
import { getSalesAdmin } from "@/lib/admin/auth";
import { getInternBoard } from "@/lib/admin/interns";
import { db } from "@/lib/db/client";
import { internTotals } from "@/lib/internship";
import { istToday, PAID_COUNTED_FROM, type Channel, type Stage } from "@/lib/sales";
import { teamRange, type TeamRange, type TeamRangeKey } from "@/lib/sales-team";

/**
 * The Sales team page: each intern's work and results. Owners and sales
 * managers only, like the rest of Sales.
 *
 * Activity (outreach, conversations, leads opened) is what the intern did in
 * the period. Pipeline is the leads they own right now. Signed and revenue
 * count leads they own that were signed, or paid, in the period; revenue uses
 * the same email-or-phone match as the Paid badge in Sales.
 */

export interface RepPerformance {
  email: string;
  name: string | null;
  active: boolean;
  created_at: string;
  // Activity in the period.
  outreach: number;
  byChannel: Partial<Record<Channel, number>>;
  conversations: number;
  opened: number;
  lastActive: string | null;
  // Pipeline now.
  assigned: number;
  contacted: number;
  stages: Partial<Record<Stage, number>>;
  overdue: number;
  dueToday: number;
  signedEver: number;
  // Results in the period.
  signed: number;
  /** Paise. */
  revenue: number;
  // Target for the period's month.
  target: number | null;
  signedInMonth: number;
  // Their personal link, for the period's month. Paise; null without a link.
  earnings: { sales: number; commission: number; owed: number } | null;
}

export interface TeamPerformance {
  range: TeamRange;
  /** False before 0107_sales_rep_targets.sql has run: targets can't be set yet. */
  targetsReady: boolean;
  reps: RepPerformance[];
}

const num = (v: unknown) => Number(v ?? 0);

/** Metrics for these interns in the range. */
async function measure(reps: { email: string; name: string | null; active: boolean; created_at: string }[], range: TeamRange) {
  const sql = db();
  const emails = reps.map((r) => r.email);
  if (!sql || emails.length === 0) return { targetsReady: true, reps: [] as RepPerformance[] };

  const s = range.start.toISOString(), e = range.end.toISOString();
  const monthStart = `${range.month}T00:00:00+05:30`;
  const today = istToday();

  const [touches, views, last, pipeline, revenue, targets, board] = await Promise.all([
    sql.rows<{ email: string; channel: Channel; n: number; convos: number }>`
      select by_email as email, channel,
             count(*) filter (where not inbound)::int as n,
             count(distinct lead_id) filter (where replied)::int as convos
        from course.sales_touches
       where by_email = any(${emails}::text[]) and created_at >= ${s} and created_at < ${e}
       group by by_email, channel`,
    sql.rows<{ email: string; n: number }>`
      select by_email as email, count(*)::int as n from course.sales_lead_views
       where by_email = any(${emails}::text[]) and viewed_at >= ${s} and viewed_at < ${e}
       group by by_email`,
    sql.rows<{ email: string; at: string }>`
      select email, max(at) as at from (
        select by_email as email, max(created_at) as at from course.sales_touches where by_email = any(${emails}::text[]) group by by_email
        union all
        select by_email, max(viewed_at) from course.sales_lead_views where by_email = any(${emails}::text[]) group by by_email
      ) x group by email`,
    sql.rows<{ email: string; stage: Stage; n: number; contacted: number; overdue: number; due: number; signed: number; signed_month: number }>`
      select l.owner_email as email, l.stage, count(*)::int as n,
             count(*) filter (where exists (select 1 from course.sales_touches t where t.lead_id = l.id and not t.inbound))::int as contacted,
             count(*) filter (where l.next_follow_up < ${today}::date and l.stage not in ('signed', 'rejected'))::int as overdue,
             count(*) filter (where l.next_follow_up = ${today}::date and l.stage not in ('signed', 'rejected'))::int as due,
             count(*) filter (where l.stage = 'signed' and l.signed_at >= ${s} and l.signed_at < ${e})::int as signed,
             count(*) filter (where l.stage = 'signed' and l.signed_at >= ${monthStart}::timestamptz
                                and l.signed_at < ${monthStart}::timestamptz + interval '1 month')::int as signed_month
        from course.sales_leads l
       where l.owner_email = any(${emails}::text[])
       group by l.owner_email, l.stage`,
    // A payment counts once, for the intern who owns the lead it matches.
    sql.rows<{ email: string; amount: number }>`
      with mine as (
        select id, owner_email, email, phone from course.sales_leads where owner_email = any(${emails}::text[])
      ), ids as (
        select id, owner_email, email from mine where email is not null
        union
        select m.id, m.owner_email, lower(r.email) from mine m
          join course.registrations r on m.phone is not null
           and right(regexp_replace(r.phone, '\\D', '', 'g'), 10) = right(m.phone, 10)
        union
        select m.id, m.owner_email, p.email from mine m
          join course.sd_preregistrations p on m.phone is not null
           and right(regexp_replace(p.phone, '\\D', '', 'g'), 10) = right(m.phone, 10)
      ), pays as (
        select distinct on (pay.id) ids.owner_email, coalesce(pay.amount_inr, case when pay.currency = 'INR' then pay.amount else 0 end) as amount
          from ids join course.payments pay on lower(pay.email) = ids.email
         where pay.status in ('paid', 'refunded')
           and pay.created_at >= ${s} and pay.created_at < ${e} and pay.created_at >= ${PAID_COUNTED_FROM}
         order by pay.id, ids.owner_email
      )
      select owner_email as email, coalesce(sum(amount), 0)::int as amount from pays group by owner_email`,
    sql.rows<{ email: string; signups: number }>`
      select email, signups from course.sales_rep_targets where month = ${range.month}::date and email = any(${emails}::text[])`,
    getInternBoard(),
  ]);

  for (const r of [touches, views, last, pipeline, revenue]) {
    if (r.error) console.error("sales team read failed:", r.error.code, r.error.message);
  }
  // Before 0107 the targets table isn't there; everything else still shows.
  const targetsReady = !targets.error || targets.error.code !== "42P01";
  if (targets.error && targetsReady) console.error("sales team targets read failed:", targets.error.code, targets.error.message);

  const month = range.month.slice(0, 7);
  const out = reps.map((rep): RepPerformance => {
    const t = (touches.data ?? []).filter((x) => x.email === rep.email);
    const p = (pipeline.data ?? []).filter((x) => x.email === rep.email);
    const sum = (k: keyof (typeof p)[number]) => p.reduce((a, x) => a + num(x[k]), 0);
    const code = board?.interns.find((i) => i.email === rep.email);
    const totals = code && board
      ? internTotals(board.sales.filter((x) => x.intern_code === code.code), board.payouts.filter((x) => x.email === rep.email), month)
      : null;
    return {
      ...rep,
      outreach: t.reduce((a, x) => a + x.n, 0),
      byChannel: Object.fromEntries(t.map((x) => [x.channel, x.n])),
      conversations: t.reduce((a, x) => a + x.convos, 0),
      opened: num((views.data ?? []).find((x) => x.email === rep.email)?.n),
      lastActive: (last.data ?? []).find((x) => x.email === rep.email)?.at ?? null,
      assigned: sum("n"),
      contacted: sum("contacted"),
      stages: Object.fromEntries(p.map((x) => [x.stage, x.n])),
      overdue: sum("overdue"),
      dueToday: sum("due"),
      signedEver: num(p.find((x) => x.stage === "signed")?.n),
      signed: sum("signed"),
      revenue: num((revenue.data ?? []).find((x) => x.email === rep.email)?.amount),
      target: (targets.data ?? []).find((x) => x.email === rep.email)?.signups ?? null,
      signedInMonth: sum("signed_month"),
      earnings: totals ? { sales: totals.monthSales, commission: totals.monthCommission, owed: totals.owed } : null,
    };
  });
  return { targetsReady, reps: out };
}

/** Every active intern, with their numbers for the range. */
export async function getTeamPerformance(key: TeamRangeKey): Promise<TeamPerformance | null> {
  if (!(await getSalesAdmin())) return null;
  const range = teamRange(key);
  const sql = db();
  if (!sql) return { range, targetsReady: false, reps: [] };
  const { data, error } = await sql.rows<{ email: string; name: string | null; active: boolean; created_at: string }>`
    select email, name, active, created_at from course.sales_reps where active order by coalesce(name, email)
  `;
  if (error && error.code !== "42P01") console.error("sales team reps read failed:", error.code, error.message);
  const m = await measure(data ?? [], range);
  return { range, ...m };
}

export interface ProfileDay { day: string; outreach: number; conversations: number; signed: number }
export interface ProfileLead { id: string; name: string; stage: Stage; next_follow_up: string | null; status_note: string | null; last_touch_at: string | null }
export interface ProfileActivity { at: string; kind: "touch" | "view"; channel: Channel | null; replied: boolean; note: string | null; lead_id: string; lead_name: string }

export interface RepProfile {
  rep: RepPerformance;
  range: TeamRange;
  targetsReady: boolean;
  /** The last 30 days, India time, oldest first. */
  days: ProfileDay[];
  leads: ProfileLead[];
  activity: ProfileActivity[];
}

/** One intern (active or removed) in depth. Null if they were never on the team. */
export async function getRepProfile(email: string, key: TeamRangeKey): Promise<RepProfile | null> {
  if (!(await getSalesAdmin())) return null;
  const sql = db();
  if (!sql) return null;
  const { data: rep } = await sql.row<{ email: string; name: string | null; active: boolean; created_at: string }>`
    select email, name, active, created_at from course.sales_reps where email = ${email}
  `;
  if (!rep) return null;
  const range = teamRange(key);
  const today = istToday();

  const [m, days, leads, activity] = await Promise.all([
    measure([rep], range),
    sql.rows<ProfileDay>`
      with d as (
        select generate_series(${today}::date - 29, ${today}::date, interval '1 day')::date as day
      )
      select d.day::text as day,
             (select count(*) from course.sales_touches t
               where t.by_email = ${email} and not t.inbound
                 and (t.created_at at time zone 'Asia/Kolkata')::date = d.day)::int as outreach,
             (select count(distinct t.lead_id) from course.sales_touches t
               where t.by_email = ${email} and t.replied
                 and (t.created_at at time zone 'Asia/Kolkata')::date = d.day)::int as conversations,
             (select count(*) from course.sales_leads l
               where l.owner_email = ${email} and l.stage = 'signed'
                 and (l.signed_at at time zone 'Asia/Kolkata')::date = d.day)::int as signed
        from d order by d.day`,
    sql.rows<ProfileLead>`
      select l.id, l.name, l.stage, l.next_follow_up::text as next_follow_up, l.status_note,
             (select max(created_at) from course.sales_touches t where t.lead_id = l.id) as last_touch_at
        from course.sales_leads l
       where l.owner_email = ${email}
       order by l.next_follow_up asc nulls last, l.created_at desc
       limit 500`,
    sql.rows<ProfileActivity>`
      select * from (
        select t.created_at as at, 'touch' as kind, t.channel, t.replied, t.note, l.id as lead_id, l.name as lead_name
          from course.sales_touches t join course.sales_leads l on l.id = t.lead_id
         where t.by_email = ${email} and not t.inbound
         order by t.created_at desc limit 60
      ) a
      union all
      select * from (
        select v.viewed_at, 'view', null, false, null, l.id, l.name
          from course.sales_lead_views v join course.sales_leads l on l.id = v.lead_id
         where v.by_email = ${email}
         order by v.viewed_at desc limit 60
      ) b
      order by at desc limit 60`,
  ]);
  for (const r of [days, leads, activity]) {
    if (r.error) console.error("sales rep profile read failed:", r.error.code, r.error.message);
  }
  return { rep: m.reps[0], range, targetsReady: m.targetsReady, days: days.data ?? [], leads: leads.data ?? [], activity: activity.data ?? [] };
}
