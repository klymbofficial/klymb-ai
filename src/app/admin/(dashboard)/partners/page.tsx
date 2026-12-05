import clsx from "clsx";
import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { ExportCsv } from "@/components/admin/ExportCsv";
import { PageTitle } from "@/components/admin/PageTitle";
import { AddPartner, PartnerControls, PartnerPayoutForm } from "@/components/admin/PartnersAdmin";
import { StatTile } from "@/components/admin/StatTile";
import { site } from "@/data/config";
import { requireKlymbAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { formatINR } from "@/lib/format";
import { monthLabel } from "@/lib/internship";
import { getPartnerBoard } from "@/lib/partner-db";
import { monthOfIST, PARTNER_KEEP_DAYS, PARTNER_KINDS, partnerCommissionOf, partnerLink, partnerSaleCounts, partnerTotals, stepRate, type PartnerFunnel } from "@/lib/partners";
import { SD_OFFER } from "@/lib/sd-offer";

export const dynamic = "force-dynamic";

const rupees = (paise: number) => formatINR(paise / 100);
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const kindLabel = (k: string) => PARTNER_KINDS.find((x) => x.key === k)?.label ?? k;

const STEPS: { key: keyof PartnerFunnel; label: string }[] = [
  { key: "clicks", label: "Link opens" },
  { key: "viewed", label: "Saw the page" },
  { key: "signIn", label: "Clicked sign-in" },
  { key: "form", label: "Filled details" },
  { key: "checkout", label: "Opened payment" },
];

/** One partner's funnel, step by step, with how many made it from the step before. */
function Funnel({ f, sales }: { f: PartnerFunnel; sales: number }) {
  const all = [...STEPS.map((s) => ({ label: s.label, n: f[s.key] })), { label: "Bought", n: sales }];
  return (
    <ol className="m-0 flex list-none flex-wrap items-stretch gap-1 p-0 text-xs">
      {all.map((s, i) => {
        const rate = i > 0 ? stepRate(s.n, all[i - 1].n) : null;
        return (
          <li key={s.label} className={clsx("flex min-w-[78px] flex-col border px-2 py-1.5", i === all.length - 1 ? "border-ink bg-ink text-paper" : "border-line/40")}>
            <span className="nums text-base font-extrabold leading-none">{s.n}</span>
            <span className={i === all.length - 1 ? "text-paper/80" : "text-muted"}>{s.label}</span>
            {rate !== null && <span className={clsx("text-[10px]", i === all.length - 1 ? "text-paper/70" : "text-muted")}>{rate}% of previous</span>}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Creators and faculty who share System Design: their link, the price it
 * carries, how far people get through it, their sales and what they've earned
 * and been paid. The Klymb account only: other owners and admins never see it.
 */
export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireKlymbAdmin();
  const sql = db();
  const board = sql ? await getPartnerBoard(sql) : null;
  const now = monthOfIST(new Date());
  const months = [...new Set([now, ...(board?.sales ?? []).map((s) => monthOfIST(s.created_at))])].sort().reverse();
  const asked = (await searchParams).month;
  const month = asked && /^\d{4}-\d{2}$/.test(asked) ? asked : now;

  const rows = (board?.partners ?? []).map((p) => {
    const sales = board!.sales.filter((s) => s.partner_id === p.id);
    const payouts = board!.payouts.filter((x) => x.partner_id === p.id);
    return { ...p, sales, payouts, t: partnerTotals(sales, payouts, month), link: partnerLink(site.url, p.code) };
  });
  const sum = rows.reduce((a, r) => ({
    clicks: a.clicks + r.funnel.clicks, sales: a.sales + r.t.sales, revenue: a.revenue + r.t.revenue,
    monthCommission: a.monthCommission + r.t.monthCommission, monthPaid: a.monthPaid + r.t.monthPaid, owed: a.owed + r.t.owed,
  }), { clicks: 0, sales: 0, revenue: 0, monthCommission: 0, monthPaid: 0, owed: 0 });
  const csv = rows.map((r) => ({
    name: r.name, type: kindLabel(r.kind), code: r.code, link: r.link, price_inr: r.price ?? SD_OFFER.full, commission_pct: r.commission_pct, active: r.active,
    link_opens: r.funnel.clicks, saw_page: r.funnel.viewed, clicked_sign_in: r.funnel.signIn, filled_details: r.funnel.form, opened_payment: r.funnel.checkout,
    sales: r.t.sales, revenue_inr: r.t.revenue / 100, earned_inr: r.t.earned / 100, paid_inr: r.t.paid / 100, owed_inr: r.t.owed / 100,
    [`commission_${month}_inr`]: r.t.monthCommission / 100,
  }));

  return (
    <>
      <PageTitle
        eyebrow="System Design"
        title="Creators & faculty"
        intro={`Each partner gets a link, klymb.ai/p/CODE, that opens System Design at their price with nothing to type. Anyone who buys within ${PARTNER_KEEP_DAYS} days of opening it counts as their sale. They earn their own % of what the buyer paid, on paid sales only (a refunded sale earns nothing), so pay after the month and the refund window close. Changing a % applies to new sales only.`}
        actions={rows.length ? <ExportCsv rows={csv} filename={`klymb-partners-${month}`} /> : undefined}
      />
      {board === null ? (
        <EmptyState title="Partners aren't set up yet" body="Migration db/migrations/0121_partners.sql hasn't run on this database. It runs on its own with the next deploy." />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Link opens, all time" value={sum.clicks} />
            <StatTile label="Sales, all time" value={sum.sales} hint={rupees(sum.revenue)} />
            <StatTile label={`Commission, ${monthLabel(month)}`} value={rupees(sum.monthCommission)} hint={`${rupees(sum.monthPaid)} paid for this month`} />
            <StatTile label="Owed overall" value={rupees(sum.owed)} tone={sum.owed ? "red" : "ink"} />
          </div>

          <AddPartner full={SD_OFFER.full} />

          {rows.length === 0 ? (
            <EmptyState title="No partners yet" body="Add your first creator or faculty member above. Their link works as soon as it's saved." />
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {months.map((m) => (
                  <Link key={m} href={`/admin/partners?month=${m}`} className={clsx("border px-2.5 py-1 text-xs font-bold", m === month ? "border-ink bg-ink text-paper" : "border-line/40 hover:bg-surface")}>{monthLabel(m)}</Link>
                ))}
              </div>
              <div className="flex flex-col gap-3">
                {rows.map((r) => (
                  <section key={r.id} className={clsx("card flex flex-col gap-4 p-5", !r.active && "opacity-70")}>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="m-0 text-lg font-extrabold">
                          {r.name} <span className="align-middle text-[11px] font-bold uppercase tracking-wider text-muted">{kindLabel(r.kind)}{!r.active && " · paused"}</span>
                        </h2>
                        <p className="m-0 font-mono text-sm font-bold">klymb.ai/p/{r.code}</p>
                        <p className="m-0 text-xs text-muted">
                          {r.price ? `₹${r.price.toLocaleString("en-IN")} through the link` : "Normal price"} · {r.commission_pct}% commission
                          {r.contact && ` · ${r.contact}`}
                          {r.old_codes.length > 0 && ` · old links: ${r.old_codes.join(", ")}`}
                        </p>
                        {r.note && <p className="m-0 mt-1 text-xs">{r.note}</p>}
                      </div>
                      <PartnerControls
                        id={r.id} link={r.link} active={r.active} full={SD_OFFER.full}
                        start={{ name: r.name, kind: r.kind, code: r.code, price: r.price ? String(r.price) : "", pct: String(r.commission_pct), contact: r.contact ?? "", note: r.note ?? "" }}
                      />
                    </div>

                    <Funnel f={r.funnel} sales={r.t.sales} />

                    <div className="grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
                      <div><p className="m-0 text-xs text-muted">Revenue, all time</p><p className="m-0 font-bold">{rupees(r.t.revenue)}{r.t.refunded > 0 && <span className="font-normal text-muted"> · {r.t.refunded} refunded</span>}</p></div>
                      <div><p className="m-0 text-xs text-muted">Earned, {monthLabel(month)}</p><p className="m-0 font-bold">{rupees(r.t.monthCommission)} <span className="font-normal text-muted">({r.t.monthSales} {r.t.monthSales === 1 ? "sale" : "sales"})</span></p></div>
                      <div><p className="m-0 text-xs text-muted">Earned / paid, all time</p><p className="m-0 font-bold">{rupees(r.t.earned)} / {rupees(r.t.paid)}</p></div>
                      <div><p className="m-0 text-xs text-muted">Owed</p><p className={clsx("m-0 font-bold", r.t.owed && "text-red-deep")}>{r.t.owed ? rupees(r.t.owed) : "Nothing"}</p></div>
                    </div>

                    {r.commission_pct > 0 || r.t.earned > 0 ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-bold">Mark paid for {monthLabel(month)}:</span><PartnerPayoutForm id={r.id} month={month} suggested={Math.max(0, r.t.monthCommission - r.t.monthPaid)} /></div>
                    ) : null}

                    <details className="text-sm">
                      <summary className="cursor-pointer text-xs font-bold">Orders and payouts</summary>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-xs">
                          <thead className="uppercase tracking-wider text-muted"><tr><th className="py-1.5 pr-3">Ordered</th><th className="py-1.5 pr-3">Buyer</th><th className="py-1.5 pr-3">Amount</th><th className="py-1.5 pr-3">Status</th><th className="py-1.5 pr-3">Commission</th></tr></thead>
                          <tbody className="divide-y divide-line/20">
                            {r.sales.length === 0 && <tr><td colSpan={5} className="py-2 text-muted">No orders through this link yet.</td></tr>}
                            {r.sales.map((x, n) => (
                              <tr key={n} className={partnerSaleCounts(x.status) ? "" : "text-muted"}>
                                <td className="py-1.5 pr-3">{when(x.created_at)}</td>
                                <td className="py-1.5 pr-3">{x.email}</td>
                                <td className="py-1.5 pr-3">{rupees(x.amount)}</td>
                                <td className="py-1.5 pr-3">{x.status === "created" ? "Not paid" : x.status}</td>
                                <td className="py-1.5 pr-3 font-bold">{partnerSaleCounts(x.status) ? `${rupees(partnerCommissionOf(x.amount, x.pct))} (${x.pct}%)` : "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {r.payouts.length > 0 && (
                          <table className="mt-3 w-full min-w-[480px] text-left text-xs">
                            <thead className="uppercase tracking-wider text-muted"><tr><th className="py-1.5 pr-3">For</th><th className="py-1.5 pr-3">Amount</th><th className="py-1.5 pr-3">Paid on</th><th className="py-1.5 pr-3">How</th></tr></thead>
                            <tbody className="divide-y divide-line/20">
                              {r.payouts.map((x, n) => (
                                <tr key={n}><td className="py-1.5 pr-3">{monthLabel(x.month.slice(0, 7))}</td><td className="py-1.5 pr-3 font-bold">{rupees(x.amount)}</td><td className="py-1.5 pr-3">{when(x.paid_at)}</td><td className="py-1.5 pr-3">{x.method.toUpperCase()}{x.reference ? ` · ${x.reference}` : ""}</td></tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </details>
                  </section>
                ))}
              </div>
              <p className="text-xs text-muted">&ldquo;Saw the page&rdquo; and later steps count only visitors who allowed analytics cookies, so they can be lower than link opens. Sales are always counted.</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
