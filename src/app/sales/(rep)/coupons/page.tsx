import { PageTitle } from "@/components/admin/PageTitle";
import { RepCoupons, type RepCouponRow } from "@/components/admin/sales/RepCoupons";
import { RepTabs } from "@/components/admin/sales/SalesTabs";
import { site } from "@/data/config";
import { requireSalesUser } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { findCouponRules } from "@/lib/sd-coupons";
import { SD_OFFER } from "@/lib/sd-offer";

export const dynamic = "force-dynamic";

/** An intern's own System Design coupon codes, made within the owner's limits. */
export default async function RepCouponsPage() {
  const user = await requireSalesUser();
  const sql = db();
  const rules = sql ? await findCouponRules(sql) : null;
  const rows = sql
    ? ((await sql.rows<RepCouponRow>`
        select c.code, c.price, c.max_uses, c.paused_at, c.note, c.created_at,
               (select count(*)::int from course.payments p where p.coupon_code = c.code and p.status = 'paid') as used
          from course.sd_coupons c where c.created_by = ${user.email}
         order by c.created_at desc limit 200
      `).data ?? [])
    : [];

  return (
    <>
      <PageTitle
        eyebrow="Coupons"
        title="Your offer codes"
        intro={`Make a code that lowers the System Design price for the people you're talking to. Full price is ₹${SD_OFFER.full.toLocaleString("en-IN")}. A code works as soon as you make it; share its link and the code fills in at checkout. Used counts paid orders only.`}
      />
      <RepTabs current="coupons" />
      <RepCoupons rules={rules?.data ?? null} full={SD_OFFER.full} rows={rows} siteUrl={site.url} />
    </>
  );
}
