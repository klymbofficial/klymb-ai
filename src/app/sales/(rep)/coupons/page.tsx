import { PageTitle } from "@/components/admin/PageTitle";
import { RepCoupons, type RepCouponRow } from "@/components/admin/sales/RepCoupons";
import { RepTabs } from "@/components/admin/sales/SalesTabs";
import { site } from "@/data/config";
import { requireSalesUser } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { couponLink, furthest, maskEmail, type CouponOpener } from "@/lib/sd-coupon-opens";
import { findCouponRules, findRepCouponAccess, repCouponRules } from "@/lib/sd-coupons";
import { SD_OFFER } from "@/lib/sd-offer";

export const dynamic = "force-dynamic";

/** An intern's own System Design coupon codes, made within the owner's limits. */
export default async function RepCouponsPage() {
  const user = await requireSalesUser();
  const sql = db();
  // Their limits: none unless an owner set the defaults and turned coupons on for them.
  const [rules, access] = sql ? await Promise.all([findCouponRules(sql), findRepCouponAccess(sql, user.email)]) : [null, null];
  const mine = repCouponRules(rules?.data ?? null, access?.data ?? null);
  const rows = sql
    ? ((await sql.rows<RepCouponRow>`
        select c.code, c.price, c.max_uses, c.paused_at, c.note, c.created_at,
               (select count(*)::int from course.payments p where p.coupon_code = c.code and p.status = 'paid') as used
          from course.sd_coupons c where c.created_by = ${user.email}
         order by c.created_at desc limit 200
      `).data ?? [])
    : [];
  // Sales with their codes are credited through their personal link code, found at checkout; without one, nothing is credited.
  const internCode = sql ? ((await sql.row<{ code: string }>`select code from course.intern_codes where email = ${user.email} and active`).data?.code ?? null) : null;
  // Who opened each of their links, one row per code and browser, newest first. Emails are partly hidden.
  const codes = rows.map((r) => r.code);
  const openers = sql && codes.length
    ? ((await sql.rows<CouponOpener>`
        select props->>'coupon' as code, anon_id, max(email) as email, min(created_at) as first_at, max(created_at) as last_at,
               array_agg(distinct step) as steps, max(props->>'city') as city, max(props->>'country') as country,
               bool_or(coalesce((props->>'inApp')::boolean, false)) as in_app
          from course.sd_events
         where event = 'offer' and props->>'coupon' = any(${codes}::text[]) and created_at > now() - interval '180 days'
         group by 1, 2
         order by max(created_at) desc
         limit 500
      `).data ?? [])
    : [];
  const opens = openers.map((o) => ({
    code: o.code, id: o.anon_id, who: o.email ? maskEmail(o.email) : "Not signed in",
    place: [o.city, o.country].filter(Boolean).join(", "), got: furthest(o.steps), paid: o.steps.includes("paid"), last_at: o.last_at,
  }));

  return (
    <>
      <PageTitle
        eyebrow="Coupons"
        title="Your offer codes"
        intro={`Make a code for the people you're talking to: at full price just to track the sale, or lower within your limit. Full price is ₹${SD_OFFER.full.toLocaleString("en-IN")}. Each code is random and works as soon as you make it; share its link and it fills in at checkout. Used counts paid orders only. Sales through your codes count as yours, in Earnings.`}
      />
      <RepTabs current="coupons" />
      <RepCoupons rules={mine} full={SD_OFFER.full} rows={rows.map((r) => ({ ...r, link: couponLink(site.url, r.code) }))} opens={opens} credited={!!internCode} />
    </>
  );
}
