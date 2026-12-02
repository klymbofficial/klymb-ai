import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatTile } from "@/components/admin/StatTile";
import { StageBadge } from "@/components/admin/sales/SalesTabs";
import { RepCouponAccess } from "@/components/admin/sales/RepCouponAccess";
import { RemoveRep } from "@/components/admin/sales/TeamForms";
import { DailyOutreachForm, MoveOpenLeads, RepTargetForm } from "@/components/admin/sales/TeamPerformanceForms";
import { requireSalesAdmin } from "@/lib/admin/auth";
import { getOwners } from "@/lib/admin/sales";
import { getRepProfile } from "@/lib/admin/sales-team";
import { db } from "@/lib/db/client";
import { findCouponRules } from "@/lib/sd-coupons";
import { SD_OFFER } from "@/lib/sd-offer";
import { formatINR } from "@/lib/format";
import { monthLabel } from "@/lib/internship";
import { CHANNELS, istToday, labelOf, STAGES } from "@/lib/sales";
import { isTeamRange, percent, TEAM_RANGES, targetPace } from "@/lib/sales-team";
import { ago, emailParam } from "../format";

const money = (paise: number) => formatINR(paise / 100);
const shortDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** One intern in depth: numbers, target, the last 30 days, their leads and what they did. */
export default async function SalesRepPage({ params, searchParams }: { params: Promise<{ email: string }>; searchParams: Promise<{ range?: string }> }) {
  await requireSalesAdmin();
  const email = emailParam((await params).email);
  const raw = (await searchParams).range;
  const key = isTeamRange(raw) ? raw : "month";
  const [profile, owners] = await Promise.all([getRepProfile(email, key), getOwners()]);
  if (!profile) notFound();
  // Coupon access: null until 0109 has run, so the card can say so.
  const sql = db();
  const [rules, access, made] = sql
    ? await Promise.all([
        findCouponRules(sql),
        sql.row<{ coupons_on: boolean; coupon_min_price: number | null }>`select coupons_on, coupon_min_price from course.sales_reps where email = ${email}`,
        sql.row<{ n: number }>`select count(*)::int as n from course.sd_coupons where created_by = ${email}`,
      ])
    : [null, null, null];
  // Daily outreach target: an error (42703) until 0114 has run.
  const daily = sql ? await sql.row<{ daily_outreach: number | null }>`select daily_outreach from course.sales_reps where email = ${email}` : null;
  const { rep: r, range, days, leads, activity } = profile;
  const name = r.name ?? r.email.split("@")[0];
  const month = monthLabel(range.month.slice(0, 7));
  const pace = targetPace(r.signedInMonth, r.target, range.dayOfMonth, range.daysInMonth);
  const open = leads.filter((l) => l.stage !== "signed" && l.stage !== "rejected").length;
  const today = istToday();
  const maxDay = Math.max(1, ...days.map((d) => d.outreach));
  const maxChannel = Math.max(1, ...Object.values(r.byChannel).map(Number));

  return (
    <>
      <p className="mb-3 text-sm"><Link href={`/admin/sales/team?range=${key}`} className="font-bold underline underline-offset-4">← Sales team</Link></p>
      <PageTitle
        eyebrow={r.active ? "Sales team · Intern" : "Sales team · Removed"}
        title={name}
        intro={`${r.email} · added ${new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })} · last active ${r.lastActive ? ago(r.lastActive).toLowerCase() : "never"}`}
        actions={<RangeTabs param="range" current={key} options={TEAM_RANGES.map((x) => ({ key: x.key, label: x.label }))} />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatTile label="Outreach" value={r.outreach} hint={`${range.label} · ${r.opened} leads opened`} />
        <StatTile label="Conversations" value={r.conversations} hint={`${percent(r.conversations, r.outreach)} of outreach`} />
        <StatTile label="Signed" value={r.signed} hint={`${range.label} · ${percent(r.signedEver, r.assigned)} of all their leads`} />
        <StatTile label="Revenue" value={money(r.revenue)} hint={`Paid by their leads, ${range.label.toLowerCase()}`} />
        <StatTile label="Overdue follow-ups" value={r.overdue} hint={`${r.dueToday} more due today`} tone={r.overdue ? "red" : "muted"} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="target" className="card p-5">
          <h2 id="target" className="display text-xl">Target · {month}</h2>
          {pace ? (
            <>
              <p className="display nums mt-3 text-4xl">{r.signedInMonth}<span className="text-xl text-muted"> / {pace.target} signed</span></p>
              <div className="mt-3 h-3 w-full bg-surface" role="img" aria-label={`${r.signedInMonth} of ${pace.target}`}>
                <div className="h-full bg-ink" style={{ width: `${Math.min(100, (r.signedInMonth / pace.target) * 100)}%` }} />
              </div>
              <p className={`mt-2 text-sm font-semibold ${pace.done || pace.onPace ? "text-emerald-800" : "text-red-deep"}`}>
                {pace.done ? "Target met." : pace.onPace ? `On pace: ${pace.expected} expected by now.` : `Behind pace: ${pace.expected} expected by now.`}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">No target set for {month}. {r.signedInMonth} signed so far.</p>
          )}
          <div className="mt-4 border-t border-line/20 pt-4">
            {profile.targetsReady
              ? <RepTargetForm email={r.email} month={range.month} monthLabel={month} initial={r.target} />
              : <p className="text-xs text-muted">Targets can be set once db/migrations/0107_sales_rep_targets.sql has run.</p>}
          </div>
          <div className="mt-4 border-t border-line/20 pt-4">
            <p className="mb-3 text-sm">
              Today: <b className="nums">{days.at(-1)?.outreach ?? 0}</b>
              {daily?.data?.daily_outreach ? <> of <b className="nums">{daily.data.daily_outreach}</b> outreach a day</> : " outreach, no daily target set"}.
              <span className="block text-xs text-muted">They see both targets on their Today page at /sales.</span>
            </p>
            {daily && !daily.error
              ? <DailyOutreachForm email={r.email} initial={daily.data?.daily_outreach ?? null} />
              : <p className="text-xs text-muted">A daily target can be set once db/migrations/0114_sales_rep_daily_outreach.sql has run.</p>}
          </div>
        </section>

        <section aria-labelledby="link" className="card p-5">
          <h2 id="link" className="display text-xl">Their link · {month}</h2>
          {r.earnings ? (
            <dl className="mt-3 grid grid-cols-3 gap-4 text-sm">
              <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">Sales</dt><dd className="display nums text-3xl">{r.earnings.sales}</dd></div>
              <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">Commission</dt><dd className="display nums text-3xl">{money(r.earnings.commission)}</dd></div>
              <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">Owed, all time</dt><dd className="display nums text-3xl">{money(r.earnings.owed)}</dd></div>
            </dl>
          ) : (
            <p className="mt-2 text-sm text-muted">No personal link yet.</p>
          )}
          <p className="mt-3 text-xs text-muted">Sales through their klymb.ai/i/ link, 20% commission. Codes and payouts are in <Link href="/admin/internship/commissions" className="font-bold underline">Internship</Link>.</p>
        </section>
      </div>

      {profile.rep.active && (
        <section aria-labelledby="coupons" className="card mt-6 p-5">
          <h2 id="coupons" className="display text-xl">Coupon codes</h2>
          {access?.error || rules?.error ? (
            <p className="mt-2 text-sm text-muted">Coupon access can be set once db/migrations/0109_sales_rep_coupon_access.sql has run.</p>
          ) : (
            <RepCouponAccess
              email={email}
              on={access?.data?.coupons_on ?? false}
              minPrice={access?.data?.coupon_min_price ?? null}
              defaultMin={rules?.data?.min_price ?? null}
              maxUses={rules?.data?.max_uses ?? null}
              full={SD_OFFER.full}
              codes={made?.data?.n ?? 0}
            />
          )}
        </section>
      )}

      <section aria-labelledby="days" className="card mt-6 p-5">
        <h2 id="days" className="display text-xl">Last 30 days</h2>
        <p className="mt-1 text-xs text-muted">Bars are outreach per day. Hover a day for conversations and sign-ups.</p>
        <div className="mt-4 flex h-32 items-end gap-1" role="list" aria-label="Outreach per day">
          {days.map((d) => (
            <div key={d.day} role="listitem" className="flex h-full flex-1 flex-col justify-end" title={`${shortDay(d.day)}: ${d.outreach} outreach, ${d.conversations} conversations, ${d.signed} signed`}>
              <div className={d.signed ? "bg-red-strong" : "bg-ink"} style={{ height: `${Math.max(d.outreach ? 4 : 1, (d.outreach / maxDay) * 100)}%`, opacity: d.outreach ? 1 : 0.15 }} />
            </div>
          ))}
        </div>
        {days.length > 0 && (
          <div className="mt-1 flex justify-between text-[11px] text-muted"><span>{shortDay(days[0].day)}</span><span>Today</span></div>
        )}
        <p className="mt-3 text-xs text-muted">
          30 days: {days.reduce((a, d) => a + d.outreach, 0)} outreach · {days.reduce((a, d) => a + d.conversations, 0)} conversations · {days.reduce((a, d) => a + d.signed, 0)} signed · active on {days.filter((d) => d.outreach > 0).length} days.
          Red bars are days with a sign-up.
        </p>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="channels" className="card p-5">
          <h2 id="channels" className="display text-xl">Outreach by channel · {range.label}</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {CHANNELS.map((c) => {
              const v = r.byChannel[c.key] ?? 0;
              return (
                <li key={c.key} className="grid grid-cols-[6rem_1fr_3rem] items-center gap-3 text-sm">
                  <span className="font-semibold">{c.label}</span>
                  <span className="h-2.5 bg-surface"><span className="block h-full bg-ink" style={{ width: `${(v / maxChannel) * 100}%` }} /></span>
                  <span className="nums text-right font-bold">{v}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="actions" className="card p-5">
          <h2 id="actions" className="display text-xl">Actions</h2>
          <div className="mt-4 flex flex-col gap-5">
            <MoveOpenLeads from={r.email} open={open} people={owners} />
            <p className="text-sm">
              To move only some, <Link href={`/admin/sales/leads?owner=${encodeURIComponent(r.email)}`} className="font-bold underline">open their leads</Link>, tick them and pick &quot;Assign to&quot;.
            </p>
            {r.active && (
              <div className="border-t border-line/20 pt-4">
                <RemoveRep email={r.email} name={name} open={open} />
                <p className="mt-1 text-xs text-muted">Removing takes away their access at once.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <section aria-labelledby="leads" className="mt-8">
        <h2 id="leads" className="display mb-3 text-2xl">Their leads · {r.assigned}</h2>
        <div className="flex flex-col gap-3">
          {STAGES.map((s) => {
            const list = leads.filter((l) => l.stage === s.key);
            if (list.length === 0) return null;
            return (
              <details key={s.key} open={s.key !== "signed" && s.key !== "rejected"} className="card">
                <summary className="flex cursor-pointer items-center gap-3 px-4 py-3">
                  <StageBadge stage={s.key} label={s.label} />
                  <span className="nums text-sm font-bold">{list.length}</span>
                </summary>
                <ul className="divide-y divide-line/20 border-t border-line/20 text-sm">
                  {list.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-2.5">
                      <span className="min-w-0">
                        <Link href={`/admin/sales/leads/${l.id}`} className="font-semibold underline decoration-line/40 underline-offset-4 hover:decoration-ink">{l.name}</Link>
                        {l.status_note && <span className="text-muted"> · {l.status_note}</span>}
                      </span>
                      <span className="nums text-xs text-muted">
                        {l.next_follow_up && s.key !== "signed" && s.key !== "rejected" && (
                          <span className={l.next_follow_up < today ? "font-bold text-error" : undefined}>
                            Follow up {l.next_follow_up === today ? "today" : shortDay(l.next_follow_up)}
                          </span>
                        )}
                        {l.last_touch_at ? ` · last touch ${ago(l.last_touch_at).toLowerCase()}` : " · not contacted"}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          {leads.length === 0 && <p className="text-sm text-muted">No leads assigned.</p>}
        </div>
      </section>

      <section aria-labelledby="activity" className="mt-8">
        <h2 id="activity" className="display mb-3 text-2xl">Recent activity</h2>
        <div className="card">
          <ul className="divide-y divide-line/20 text-sm">
            {activity.map((a, i) => (
              <li key={`${a.at}-${i}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5">
                <span className="nums w-24 shrink-0 text-xs text-muted">{ago(a.at)}</span>
                <span className="min-w-0 flex-1">
                  {a.kind === "view" ? "Opened " : `${labelOf(CHANNELS, a.channel ?? "")} to `}
                  <Link href={`/admin/sales/leads/${a.lead_id}`} className="font-semibold underline decoration-line/40 underline-offset-4 hover:decoration-ink">{a.lead_name}</Link>
                  {a.replied && <span className="ml-2 bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-800">Replied</span>}
                  {a.note && <span className="block text-xs text-muted">{a.note}</span>}
                </span>
              </li>
            ))}
            {activity.length === 0 && <li className="px-4 py-6 text-center text-muted">Nothing yet.</li>}
          </ul>
        </div>
        <p className="mt-2 text-xs text-muted">Messages, calls and leads opened, newest first. Stage changes aren&apos;t recorded one by one, so they don&apos;t show here.</p>
      </section>
    </>
  );
}
