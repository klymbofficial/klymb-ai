import "server-only";
import { getJoinVisits } from "@/lib/admin/analytics";
import { getKlymbAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { sourceReport, type SourceLead, type SourcePayment } from "@/lib/lead-sources";
import { istToday } from "@/lib/sales";

export type SourcesReport = ReturnType<typeof sourceReport> & { ok: boolean; visitsKnown: boolean };

/**
 * What each ad and link brought in over the last `days` IST days, today included.
 * Holds names and numbers, and earnings, so it is for the Klymb account alone.
 * `ok` is false when the database didn't answer, so the page never shows a false zero.
 */
export async function getLeadSources(days: number): Promise<SourcesReport> {
  const none = { ok: false, visitsKnown: false, links: [], people: [] };
  if (!(await getKlymbAdmin())) return none;
  const sql = db();
  if (!sql) return none;
  const to = istToday();
  const from = istToday(new Date(Date.now() - (days - 1) * 864e5));

  const [leads, payments, visits] = await Promise.all([
    // Every join form, whenever it was sent: a payment today may follow last month's form.
    sql.rows<SourceLead>`
      select l.id, l.created_at, l.name, l.phone, l.email, l.org, l.stage, l.source_detail, l.notes,
             array(
               select lower(l.email) where l.email is not null
               union select lower(r.email) from course.registrations r
                where l.phone is not null and right(regexp_replace(r.phone, '\\D', '', 'g'), 10) = right(l.phone, 10)
               union select lower(p.email) from course.sd_preregistrations p
                where l.phone is not null and right(regexp_replace(p.phone, '\\D', '', 'g'), 10) = right(l.phone, 10)
             ) as emails
        from course.sales_leads l
       where l.source_detail like 'Join form%' or l.notes ~* 'join form [0-9]{4}-[0-9]{2}-[0-9]{2}'
       order by l.created_at desc
       limit 5000`,
    sql.rows<SourcePayment>`
      select email, campaign, status, created_at, track,
             coalesce(amount_inr, case when currency = 'INR' then amount else 0 end) as amount
        from course.payments
       where hidden_at is null and created_at >= ${`${from}T00:00:00+05:30`}`,
    getJoinVisits(from, to),
  ]);
  const error = leads.error ?? payments.error;
  if (error) {
    console.error("lead sources read failed:", error.code, error.message);
    return none;
  }
  return { ok: true, visitsKnown: visits !== null, ...sourceReport({ from, to, leads: leads.data ?? [], payments: payments.data ?? [], visits }) };
}
