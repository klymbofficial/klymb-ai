import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/admin/EmptyState";
import { ExportCsv } from "@/components/admin/ExportCsv";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { site } from "@/data/config";
import { requireKlymbAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { formatINR } from "@/lib/format";
import { getPartnerDetail } from "@/lib/partner-db";
import { appOf, behaviourOf, clickSplits, dailyOf, dayOfIST, deviceOf, reelOf, splitBy, stepCounts, stepLabel, trailsOf, type SplitRow } from "@/lib/partner-detail";
import { partnerCommissionOf, partnerLink, partnerReturn, partnerSaleCounts, stepRate } from "@/lib/partners";
import { paceOf } from "@/lib/sd-pace";
import { timeZoneOf } from "@/lib/timezone";

export const dynamic = "force-dynamic";

const rupees = (paise: number) => formatINR(paise / 100);
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const dayLabel = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const pct = (n: number, of: number) => { const r = stepRate(n, of); return r === null ? "—" : `${r}%`; };
const REFUND = { "on-track": "On track for refund", lost: "Missed a day", earned: "Earned refund" } as const;

function SplitTable({ title, rows, note }: { title: string; rows: SplitRow[]; note?: string }) {
  return (
    <div className="card flex flex-col gap-2 p-4">
      <h3 className="m-0 text-sm font-extrabold">{title}</h3>
      {rows.length === 0 ? <p className="m-0 text-xs text-muted">No visitors yet.</p> : (
        <div className="overflow-x-auto"><table className="w-full text-left text-xs">
          <thead className="uppercase tracking-wider text-muted"><tr><th className="py-1 pr-2"></th><th className="py-1 pr-2">Visitors</th><th className="py-1 pr-2">Sign-in</th><th className="py-1 pr-2">Payment</th><th className="py-1 pr-2">Bought</th><th className="py-1">Rate</th></tr></thead>
          <tbody className="divide-y divide-line/20">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="py-1.5 pr-2 font-bold">{r.label}</td>
                <td className="nums py-1.5 pr-2">{r.visitors}</td>
                <td className="nums py-1.5 pr-2">{r.signIn}</td>
                <td className="nums py-1.5 pr-2">{r.checkout}</td>
                <td className="nums py-1.5 pr-2 font-bold">{r.bought}</td>
                <td className="nums py-1.5">{pct(r.bought, r.visitors)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      {note && <p className="m-0 text-[11px] text-muted">{note}</p>}
    </div>
  );
}

function CountTable({ title, rows, note }: { title: string; rows: { label: string; opens: number; people: number }[]; note?: string }) {
  return (
    <div className="card flex flex-col gap-2 p-4">
      <h3 className="m-0 text-sm font-extrabold">{title}</h3>
      {rows.length === 0 ? <p className="m-0 text-xs text-muted">Nothing yet.</p> : (
        <table className="w-full text-left text-xs">
          <thead className="uppercase tracking-wider text-muted"><tr><th className="py-1 pr-2"></th><th className="py-1 pr-2">Opens</th><th className="py-1">First-time</th></tr></thead>
          <tbody className="divide-y divide-line/20">
            {rows.slice(0, 12).map((r) => <tr key={r.label}><td className="py-1.5 pr-2 font-bold">{r.label}</td><td className="nums py-1.5 pr-2">{r.opens}</td><td className="nums py-1.5">{r.people}</td></tr>)}
          </tbody>
        </table>
      )}
      {note && <p className="m-0 text-[11px] text-muted">{note}</p>}
    </div>
  );
}

const Bars = ({ items }: { items: { label: string; n: number; of: number }[] }) => (
  <ul className="m-0 flex list-none flex-col gap-1 p-0 text-xs">
    {items.map((x) => (
      <li key={x.label} className="grid grid-cols-[150px_1fr_70px] items-center gap-2">
        <span className="text-muted">{x.label}</span>
        <span className="h-2 bg-surface"><span className="block h-2 bg-ink/80" style={{ width: `${x.of ? (x.n / x.of) * 100 : 0}%` }} /></span>
        <span className="nums font-bold">{x.n} <span className="font-normal text-muted">{pct(x.n, x.of)}</span></span>
      </li>
    ))}
  </ul>
);

const duration = (m: number | null) => (m === null ? "—" : m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 6) / 10} hours` : `${Math.round(m / 144) / 10} days`);

/**
 * One creator's or faculty member's link in full: opens and sales by day,
 * where visitors dropped off, which reel, device and app they came from, how
 * their buyers are doing in the course, and every visitor's trail. Klymb only.
 */
export default async function PartnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireKlymbAdmin();
  const { id } = await params;
  const sql = db();
  const detail = sql ? await getPartnerDetail(sql, id) : null;
  if (detail === "missing") return <EmptyState title="Partners aren't set up yet" body="Migration 0121_partners.sql hasn't run on this database." />;
  if (!detail) notFound();

  const { partner: p } = detail;
  const paidBuyers = detail.buyers.filter((b) => partnerSaleCounts(b.status));
  const trails = trailsOf(detail.events, new Set(paidBuyers.map((b) => b.email)));
  const steps = stepCounts(trails);
  const today = dayOfIST(new Date().toISOString());
  const days = dailyOf({ clicks: detail.clicks, trails, sales: paidBuyers.map((b) => ({ at: b.created_at, amount: b.amount })) }, today);
  const peak = Math.max(1, ...days.map((d) => d.clicks));

  const clicks = detail.clicks.reduce((a, c) => a + c.n, 0);
  const revenue = paidBuyers.reduce((a, b) => a + b.amount, 0);
  const refunded = detail.buyers.filter((b) => b.status === "refunded");
  const unpaid = detail.buyers.filter((b) => b.status === "created").length;
  const earned = paidBuyers.reduce((a, b) => a + partnerCommissionOf(b.amount, b.pct), 0);
  const roi = partnerReturn(p.fee, revenue, earned, paidBuyers.length);
  const how = behaviourOf(trails);
  const peakHour = Math.max(1, ...how.hours);
  const opens = detail.clickRows ? clickSplits(detail.clickRows) : null;

  const progress = detail.buyers.filter((b) => b.status === "paid" || b.status === "refunded").map((b) => {
    const passes = detail.passes.filter((x) => x.email === b.email);
    const finals = detail.finals.filter((x) => x.email === b.email);
    const pace = paceOf({ passes, finals, refundable: true, timeZone: timeZoneOf(detail.zones.find((z) => z.email === b.email)?.timezone) ?? undefined });
    const act = detail.activity.find((a) => a.email === b.email);
    return {
      ...b, passed: passes.length, day: pace.day, refund: pace.refund, finalBest: pace.finalBest, streak: pace.streak,
      lastLesson: passes.map((x) => x.at).sort().at(-1) ?? null,
      lastActive: act?.last_at ?? null, minutes: act?.minutes ?? 0, videos: act?.videos ?? 0,
      friends: detail.friends.find((f) => f.email === b.email)?.n ?? 0,
    };
  });
  const started = progress.filter((b) => b.passed > 0).length;
  const finished = progress.filter((b) => b.refund === "earned" || b.finalBest !== null).length;

  const csv = trails.map((t) => ({
    first_seen: when(t.firstAt), last_seen: when(t.lastAt), email: t.email ?? "", name: t.name ?? "", phone: t.phone ?? "", coupon: t.coupon ?? "", reel_tag: t.campaign ?? "", device: deviceOf(t), app: appOf(t),
    furthest_step: stepLabel(t.furthest), stuck_at: t.stuck ? stepLabel(t.stuck) : "", bought: t.bought ? "yes" : "no",
    days_on_page: t.visitDays, scrolled_pct: t.scroll, intro_watched_pct: t.intro ?? "", intro_sound: t.sound ? "yes" : "no", minutes_to_buy: t.minutesToBuy ?? "",
    trail: t.steps.map((s) => `${time(s.at)} ${stepLabel(s.step)}`).join(" → "),
  }));

  return (
    <>
      <PageTitle
        eyebrow="Creators & faculty"
        title={p.name}
        intro={`${partnerLink(site.url, p.code)} · ${p.price ? `₹${p.price.toLocaleString("en-IN")} through the link` : "normal price"} · ${p.commission_pct}% commission${p.active ? "" : " · paused"}. Add ?utm_campaign=reel1 (or story1, bio…) to the link for each post to see which one sold.`}
        actions={trails.length ? <ExportCsv rows={csv} filename={`klymb-${p.code.toLowerCase()}-visitors`} /> : undefined}
      />

      <div className="flex flex-col gap-6">
        <Link href="/admin/partners" className="self-start text-xs font-bold underline underline-offset-2">← All creators &amp; faculty</Link>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Link opens" value={clicks} hint={`${trails.length} visitors tracked on the page`} />
          <StatTile label="Sales" value={paidBuyers.length} hint={`${pct(paidBuyers.length, clicks)} of link opens${unpaid ? ` · ${unpaid} left at payment` : ""}`} />
          <StatTile label="Revenue" value={rupees(revenue)} hint={refunded.length ? `${refunded.length} refunded (${rupees(refunded.reduce((a, b) => a + b.amount, 0))}) not counted` : "After refunds"} />
          <StatTile label="Their commission" value={rupees(earned)} hint={`${started} of ${progress.length} buyers started · ${finished} reached the final`} />
        </div>

        <section className="card flex flex-col gap-3 p-5">
          <h2 className="m-0 text-base font-extrabold">Money: what they cost and what they brought</h2>
          <div className="grid grid-cols-2 gap-3 text-sm lg:grid-cols-5">
            <div><p className="m-0 text-xs text-muted">Fixed fee paid</p><p className="m-0 font-bold">{p.fee ? rupees(roi.fee) : "None"}</p></div>
            <div><p className="m-0 text-xs text-muted">Spent (fee + commission)</p><p className="m-0 font-bold">{rupees(roi.spent)}</p></div>
            <div><p className="m-0 text-xs text-muted">Cost per sale</p><p className="m-0 font-bold">{roi.perSale === null ? "No sales yet" : rupees(roi.perSale)}</p></div>
            <div><p className="m-0 text-xs text-muted">Fee recovered</p><p className="m-0 font-bold">{roi.recovered === null ? "No fee" : `${roi.recovered}%`}</p></div>
            <div><p className="m-0 text-xs text-muted">Profit / loss</p><p className={clsx("m-0 font-bold", roi.net < 0 ? "text-red-deep" : "")}>{roi.net < 0 ? `−${rupees(-roi.net)}` : rupees(roi.net)}</p></div>
          </div>
          <p className="m-0 text-[11px] text-muted">Revenue counts paid sales only, before Razorpay&apos;s fee. Set the fixed fee with Edit on the Creators &amp; faculty page.</p>
        </section>

        <section className="card flex flex-col gap-3 p-5">
          <h2 className="m-0 text-base font-extrabold">Where visitors dropped off</h2>
          <ol className="m-0 flex list-none flex-wrap gap-1 p-0 text-xs">
            <li className="flex min-w-[92px] flex-col border border-line/40 px-2 py-1.5"><span className="nums text-base font-extrabold">{clicks}</span><span className="text-muted">Link opens</span></li>
            {steps.map((s) => {
              const setback = s.key === "blocked" || s.key === "order_failed" || s.key === "rzp_closed" || s.key === "rzp_failed";
              const viewers = steps.find((x) => x.key === "view")?.n ?? 0;
              const rate = s.key === "view" ? `${pct(s.n, clicks)} of link opens` : `${pct(s.n, viewers)} of visitors`;
              return (
                <li key={s.key} className={clsx("flex min-w-[92px] flex-col border px-2 py-1.5", s.key === "paid" ? "border-ink bg-ink text-paper" : setback ? "border-red/40 bg-red/5" : "border-line/40")}>
                  <span className="nums text-base font-extrabold">{s.n}</span>
                  <span className={s.key === "paid" ? "text-paper/80" : "text-muted"}>{s.label}</span>
                  <span className={clsx("text-[10px]", s.key === "paid" ? "text-paper/70" : "text-muted")}>{rate}</span>
                </li>
              );
            })}
          </ol>
          <p className="m-0 text-[11px] text-muted">Red boxes are where people got stuck. Page steps count only visitors who allowed analytics; link opens and sales are always counted.</p>
        </section>

        <section className="card flex flex-col gap-2 p-5">
          <h2 className="m-0 text-base font-extrabold">Day by day</h2>
          {days.length === 0 ? <p className="m-0 text-xs text-muted">Nothing yet. The first open of the link shows up here.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="uppercase tracking-wider text-muted"><tr><th className="py-1 pr-3">Day</th><th className="py-1 pr-3">Link opens</th><th className="py-1 pr-3"></th><th className="py-1 pr-3">Visitors</th><th className="py-1 pr-3">Opened payment</th><th className="py-1 pr-3">Sales</th><th className="py-1">Revenue</th></tr></thead>
                <tbody className="divide-y divide-line/20">
                  {days.map((d) => (
                    <tr key={d.day} className={d.clicks || d.sales ? "" : "text-muted"}>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{dayLabel(d.day)}</td>
                      <td className="nums py-1.5 pr-3 font-bold">{d.clicks}</td>
                      <td className="w-[30%] py-1.5 pr-3"><div className="h-2 bg-ink/80" style={{ width: `${(d.clicks / peak) * 100}%` }} /></td>
                      <td className="nums py-1.5 pr-3">{d.visitors}</td>
                      <td className="nums py-1.5 pr-3">{d.checkouts}</td>
                      <td className="nums py-1.5 pr-3 font-bold">{d.sales}</td>
                      <td className="nums py-1.5">{d.revenue ? rupees(d.revenue) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="grid gap-3 xl:grid-cols-3">
          <SplitTable title="By reel or post" rows={splitBy(trails, reelOf)} note="From the ?utm_campaign= tag on the link." />
          <SplitTable title="By device" rows={splitBy(trails, deviceOf)} />
          <SplitTable title="By app" rows={splitBy(trails, appOf)} note="Sign-in and payment don't work inside Instagram, so these visitors must open a browser first." />
        </div>

        <section className="card flex flex-col gap-4 p-5">
          <h2 className="m-0 text-base font-extrabold">How visitors behaved</h2>
          <div className="grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
            <div><p className="m-0 text-xs text-muted">Typical time from first visit to buying</p><p className="m-0 font-bold">{duration(how.minutesToBuy)}</p></div>
            <div><p className="m-0 text-xs text-muted">Came back on another day</p><p className="m-0 font-bold">{how.cameBack} <span className="font-normal text-muted">({how.cameBackBought} of them bought)</span></p></div>
            <div><p className="m-0 text-xs text-muted">Played the free intro</p><p className="m-0 font-bold">{how.intro.played} <span className="font-normal text-muted">({how.intro.sound} with sound)</span></p></div>
            <div><p className="m-0 text-xs text-muted">Buyers who watched the intro</p><p className="m-0 font-bold">{how.introBuyers} of {trails.filter((t) => t.bought).length}</p></div>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="flex flex-col gap-2"><h3 className="m-0 text-sm font-extrabold">How much of the intro they watched</h3><Bars items={how.intro.q.map((x) => ({ label: x.q === 100 ? "To the end" : `${x.q}%`, n: x.n, of: how.intro.played }))} /></div>
            <div className="flex flex-col gap-2"><h3 className="m-0 text-sm font-extrabold">How far down the page they scrolled</h3><Bars items={how.scroll.map((x) => ({ label: x.q === 100 ? "To the bottom" : `${x.q}% of the page`, n: x.n, of: how.visitors }))} /></div>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-sm font-extrabold">Hour of day they arrived (India time)</h3>
            <div className="flex h-24 items-end gap-[3px]">
              {how.hours.map((n, h) => (
                <div key={h} className="flex flex-1 flex-col items-center gap-1" title={`${h}:00 · ${n} visitors`}>
                  <div className="w-full bg-ink/80" style={{ height: `${(n / peakHour) * 72}px` }} />
                  <span className="text-[9px] text-muted">{h % 3 === 0 ? h : ""}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="m-0 text-[11px] text-muted">Intro and scroll are recorded from 8 Dec 2026, so earlier visitors show 0.</p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="m-0 text-base font-extrabold">Where link opens came from {opens && <span className="text-xs font-normal text-muted">· {opens.firstTime} first-time, {opens.repeat} repeat opens</span>}</h2>
          {opens === null ? <EmptyState title="Not recorded yet" body="Migration 0122_partner_insights.sql adds this. It runs with the next deploy." /> : (
            <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
              <CountTable title="App or site" rows={opens.source} note="Link previews (WhatsApp, Instagram cards) aren't counted." />
              <CountTable title="State" rows={opens.state} />
              <CountTable title="City" rows={opens.place} note="From the network's location; no IP is kept." />
              <CountTable title="Device" rows={opens.device} />
            </div>
          )}
        </section>

        <section className="card flex flex-col gap-2 p-5">
          <h2 className="m-0 text-base font-extrabold">Buyers and how they&apos;re doing</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-xs">
              <thead className="uppercase tracking-wider text-muted"><tr><th className="py-1.5 pr-3">Ordered</th><th className="py-1.5 pr-3">Buyer</th><th className="py-1.5 pr-3">Paid</th><th className="py-1.5 pr-3">Status</th><th className="py-1.5 pr-3">Lessons passed</th><th className="py-1.5 pr-3">Streak</th><th className="py-1.5 pr-3">Videos watched</th><th className="py-1.5 pr-3">Time in course</th><th className="py-1.5 pr-3">Last active</th><th className="py-1.5 pr-3">Friends who bought</th><th className="py-1.5 pr-3">Refund</th><th className="py-1.5 pr-3">Final</th><th className="py-1.5">Commission</th></tr></thead>
              <tbody className="divide-y divide-line/20">
                {detail.buyers.length === 0 && <tr><td colSpan={13} className="py-2 text-muted">No orders through this link yet.</td></tr>}
                {detail.buyers.map((b) => {
                  const g = progress.find((x) => x.payment_id === b.payment_id);
                  return (
                    <tr key={b.payment_id} className={partnerSaleCounts(b.status) ? "" : "text-muted"}>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{when(b.created_at)}</td>
                      <td className="py-1.5 pr-3">{b.email}</td>
                      <td className="nums py-1.5 pr-3">{rupees(b.amount)}</td>
                      <td className="py-1.5 pr-3">{b.status === "created" ? "Left at payment" : b.status}</td>
                      <td className="nums py-1.5 pr-3">{g ? g.passed : "—"}</td>
                      <td className="nums py-1.5 pr-3">{g ? `${g.streak}d` : "—"}</td>
                      <td className="nums py-1.5 pr-3">{g ? g.videos : "—"}</td>
                      <td className="nums py-1.5 pr-3">{g ? duration(g.minutes) : "—"}</td>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{g?.lastActive ? when(g.lastActive) : "—"}</td>
                      <td className="nums py-1.5 pr-3">{g ? g.friends : "—"}</td>
                      <td className="py-1.5 pr-3">{g ? (b.refund_claimed_at ? `Claimed ${when(b.refund_claimed_at)}` : REFUND[g.refund]) : "—"}</td>
                      <td className="nums py-1.5 pr-3">{g?.finalBest != null ? `${g.finalBest}%` : "—"}</td>
                      <td className="nums py-1.5 font-bold">{partnerSaleCounts(b.status) ? rupees(partnerCommissionOf(b.amount, b.pct)) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card flex flex-col gap-2 p-5">
          <h2 className="m-0 text-base font-extrabold">Every visitor&apos;s trail <span className="text-xs font-normal text-muted">({trails.length}, newest first)</span></h2>
          {trails.length === 0 ? <p className="m-0 text-xs text-muted">No tracked visitors yet.</p> : (
            <ul className="m-0 flex list-none flex-col divide-y divide-line/20 p-0">
              {trails.slice(0, 300).map((t) => (
                <li key={t.anon} className="flex flex-col gap-1 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={clsx("px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider", t.bought ? "bg-ink text-paper" : t.stuck ? "bg-red/10 text-red-deep" : "bg-surface text-muted")}>
                      {t.bought ? "Bought" : t.stuck ? `Stuck: ${stepLabel(t.stuck)}` : `Reached: ${stepLabel(t.furthest)}`}
                    </span>
                    <span className="font-bold">{t.name ?? t.email ?? `Visitor ${t.anon.slice(0, 6)}`}</span>
                    {(t.name && t.email) || t.phone ? <span>{[t.name && t.email, t.phone].filter(Boolean).join(" · ")}</span> : null}
                    {t.coupon && <span className="bg-surface px-1.5 py-0.5 font-mono text-[10px] font-bold">Coupon {t.coupon}</span>}
                    <span className="text-muted">{deviceOf(t)} · {appOf(t)}{t.campaign ? ` · ${t.campaign}` : ""}</span>
                    <span className="text-muted">{when(t.firstAt)}{t.visitDays > 1 ? ` · came on ${t.visitDays} days` : ""}</span>
                    {(t.scroll > 0 || t.intro !== null) && <span className="text-muted">Scrolled {t.scroll}%{t.intro !== null ? ` · intro ${t.intro}%${t.sound ? " with sound" : ""}` : ""}</span>}
                  </div>
                  <p className="m-0 leading-relaxed text-muted">
                    {t.steps.map((s, i) => (
                      <span key={i}>{i > 0 && " → "}<span className={clsx(s.step === "paid" && "font-bold text-ink")}>{stepLabel(s.step)}</span> <span className="text-[10px]">{dayOfIST(s.at) === dayOfIST(t.firstAt) ? time(s.at) : when(s.at)}</span></span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {trails.length > 300 && <p className="m-0 text-[11px] text-muted">Showing the newest 300. Download CSV for everyone.</p>}
        </section>
      </div>
    </>
  );
}
