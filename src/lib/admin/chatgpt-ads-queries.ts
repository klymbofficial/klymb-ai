import "server-only";
import type { SpendRow } from "@/lib/chatgpt-ads";
import type { PaymentFact, RegistrationFact, TouchFact } from "@/lib/chatgpt-ads-report";
import type { Db } from "@/lib/db/client";

export interface AdSale extends PaymentFact { order_id: string; refunds: number }
export interface SpendEntry extends SpendRow { source: "manual" | "import"; entered_by: string; updated_at: string }
export interface AdsData { touches: TouchFact[]; registrations: RegistrationFact[]; payments: AdSale[]; spend: SpendEntry[]; hidden: number }

/**
 * Every row behind the ChatGPT Ads page, for days in India from `from` to
 * `to`. A payment counts only once Razorpay's signature was checked (it then
 * has a payment ID); money added by hand and hidden test purchases don't.
 * Null when it can't be read, for example before migration 0139. Checks
 * nobody: pages use getAdsData in chatgpt-ads.ts, which does.
 */
export async function readAdsData(sql: Db, from: string, to: string): Promise<AdsData | null> {
  const [touches, registrations, payments, spend, hidden] = await Promise.all([
    sql.rows<TouchFact>`
      select distinct day, offer, ad_id, visitor_id from course.ad_touches where day between ${from}::date and ${to}::date
    `,
    sql.rows<RegistrationFact>`
      select (r.registered_at at time zone 'Asia/Kolkata')::date as day, r.email, r.offer as registered, t.offer, t.ad_id
        from course.ad_registrations r join course.ad_touches t on t.id = r.touch_id
       where (r.registered_at at time zone 'Asia/Kolkata')::date between ${from}::date and ${to}::date
    `,
    sql.rows<AdSale>`
      select (coalesce(p.paid_at, p.created_at) at time zone 'Asia/Kolkata')::date as day,
             p.email, p.track, p.razorpay_payment_id as payment_id, p.razorpay_order_id as order_id,
             p.ad_touch_id is not null as from_ad, t.offer, t.ad_id,
             p.amount, p.currency, case when p.currency = 'INR' then p.amount else p.amount_inr end as amount_inr, p.status,
             r.refunded, coalesce(r.n, 0) as refunds
        from course.payments p
        left join course.ad_touches t on t.id = p.ad_touch_id
        left join (
          select razorpay_payment_id, sum(amount)::int as refunded, count(*)::int as n
            from course.payment_refunds group by 1
        ) r on r.razorpay_payment_id = p.razorpay_payment_id
       where p.track in ('system-design', 'subscription') and p.status in ('paid', 'refunded')
         and p.method = 'razorpay' and p.razorpay_payment_id is not null and p.hidden_at is null
         and (coalesce(p.paid_at, p.created_at) at time zone 'Asia/Kolkata')::date between ${from}::date and ${to}::date
       order by coalesce(p.paid_at, p.created_at) desc
    `,
    sql.rows<SpendEntry>`
      select day, ad_id, offer, amount_paise, impressions, clicks, source, entered_by, updated_at
        from course.ad_spend where day between ${from}::date and ${to}::date order by day desc, offer, ad_id
    `,
    sql.scalar<number>`
      select count(*)::int from course.payments p
       where p.ad_touch_id is not null and p.hidden_at is not null and p.status in ('paid', 'refunded')
         and (coalesce(p.paid_at, p.created_at) at time zone 'Asia/Kolkata')::date between ${from}::date and ${to}::date
    `,
  ]);
  if (!touches.data || !registrations.data || !payments.data || !spend.data || hidden.error) return null;
  return { touches: touches.data, registrations: registrations.data, payments: payments.data, spend: spend.data, hidden: hidden.data ?? 0 };
}

/** Saves spend in one statement, so an import is all or nothing. A day and ad already there is replaced. */
export function saveSpend(sql: Db, rows: SpendRow[], source: "manual" | "import", by: string) {
  return sql.rows<{ replaced: boolean }>`
    insert into course.ad_spend (day, ad_id, offer, amount_paise, impressions, clicks, source, entered_by)
    select r.day, r.ad_id, r.offer, r.amount_paise, r.impressions, r.clicks, ${source}, ${by}
      from jsonb_to_recordset(${JSON.stringify(rows)}::jsonb)
        as r(day date, ad_id text, offer text, amount_paise int, impressions int, clicks int)
    on conflict (day, ad_id) do update
      set offer = excluded.offer, amount_paise = excluded.amount_paise, impressions = excluded.impressions, clicks = excluded.clicks,
          source = excluded.source, entered_by = excluded.entered_by, updated_at = now()
    returning (xmax <> 0) as replaced
  `;
}
