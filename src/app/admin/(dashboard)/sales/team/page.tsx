import Link from "next/link";
import { PageTitle } from "@/components/admin/PageTitle";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatTile } from "@/components/admin/StatTile";
import { AddRep } from "@/components/admin/sales/TeamForms";
import { requireSalesAdmin } from "@/lib/admin/auth";
import { getReps } from "@/lib/admin/sales";
import { getTeamPerformance, type RepPerformance } from "@/lib/admin/sales-team";
import { formatINR } from "@/lib/format";
import { monthLabel } from "@/lib/internship";
import { isTeamRange, percent, TEAM_RANGES, targetPace } from "@/lib/sales-team";
import { ago } from "./format";

const money = (paise: number) => formatINR(paise / 100);
const hot = (r: RepPerformance) => (r.stages.interested ?? 0) + (r.stages.follow_up ?? 0);

/**
 * Sales team: every active intern's work and results side by side, and where
 * interns are added. Each name opens their own page. Interns sign in at
 * /sales and never see admin.
 */
export default async function SalesTeamPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await requireSalesAdmin();
  const raw = (await searchParams).range;
  const key = isTeamRange(raw) ? raw : "month";
  const [team, everyone] = await Promise.all([getTeamPerformance(key), getReps()]);
  if (!team) return null;
  const reps = team.reps;
  const past = everyone.filter((r) => !r.active);
  const total = (f: (r: RepPerformance) => number) => reps.reduce((a, r) => a + f(r), 0);
  const targetMonth = monthLabel(team.range.month.slice(0, 7));
  const th = "px-3 py-2 text-right";
  const td = "px-3 py-3 text-right";

  return (
    <>
      <PageTitle
        eyebrow="Sales"
        title="Sales team"
        intro="How each intern is doing. Activity is what they did in the period; pipeline is the leads they own now. Click a name for their page, targets and actions."
        actions={<RangeTabs param="range" current={key} options={TEAM_RANGES.map((r) => ({ key: r.key, label: r.label }))} />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatTile label="Outreach" value={total((r) => r.outreach)} hint={`${team.range.label}, whole team`} />
        <StatTile label="Conversations" value={total((r) => r.conversations)} hint={`${percent(total((r) => r.conversations), total((r) => r.outreach))} of outreach`} />
        <StatTile label="Signed" value={total((r) => r.signed)} hint={`Leads owned by interns, ${team.range.label.toLowerCase()}`} />
        <StatTile label="Revenue" value={money(total((r) => r.revenue))} hint="Paid by their leads" />
        <StatTile label="Overdue follow-ups" value={total((r) => r.overdue)} hint="Right now" tone={total((r) => r.overdue) ? "red" : "muted"} />
      </div>

      <section aria-labelledby="interns" className="mt-8">
        <h2 id="interns" className="display mb-3 text-2xl">Interns · {team.range.label}</h2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[1180px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-muted">
              <tr className="border-b border-line/20">
                <th className="px-4 pt-3" />
                <th colSpan={4} className="border-l border-line/20 px-3 pt-3 text-center">Activity</th>
                <th colSpan={6} className="border-l border-line/20 px-3 pt-3 text-center">Pipeline and results</th>
                <th className="border-l border-line/20 px-3 pt-3 text-center">Target · {targetMonth}</th>
                <th colSpan={2} className="border-l border-line/20 px-3 pt-3 text-center">Their link · {targetMonth}</th>
              </tr>
              <tr className="border-b border-line/30">
                <th className="px-4 py-2">Intern</th>
                <th className={`${th} border-l border-line/20`}>Outreach</th>
                <th className={th}>Convos</th>
                <th className={th}>Opened</th>
                <th className={th}>Last active</th>
                <th className={`${th} border-l border-line/20`}>Assigned</th>
                <th className={th}>Contacted</th>
                <th className={th} title="Shown interest or need follow-up">Hot</th>
                <th className={th}>Signed</th>
                <th className={th} title="Signed of everything they own">Conv.</th>
                <th className={th}>Revenue</th>
                <th className={`${th} border-l border-line/20`}>Signed / target</th>
                <th className={`${th} border-l border-line/20`}>Sales</th>
                <th className={th}>Commission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/20 nums">
              {reps.map((r) => {
                const p = targetPace(r.signedInMonth, r.target, team.range.dayOfMonth, team.range.daysInMonth);
                return (
                  <tr key={r.email}>
                    <td className="px-4 py-3">
                      <Link href={`/admin/sales/team/${encodeURIComponent(r.email)}`} className="font-bold underline decoration-line/40 underline-offset-4 hover:decoration-ink">
                        {r.name ?? r.email.split("@")[0]}
                      </Link>
                      <span className="block text-xs text-muted">{r.email}</span>
                      {r.overdue > 0 && <span className="mt-1 inline-block bg-error-tint px-1.5 py-0.5 text-[11px] font-bold text-error">{r.overdue} overdue</span>}
                    </td>
                    <td className={`${td} border-l border-line/20 font-bold`}>{r.outreach}</td>
                    <td className={td}>{r.conversations}</td>
                    <td className={td}>{r.opened}</td>
                    <td className={`${td} text-xs`}>{r.lastActive ? ago(r.lastActive) : "Never"}</td>
                    <td className={`${td} border-l border-line/20`}>
                      <Link href={`/admin/sales/leads?owner=${encodeURIComponent(r.email)}`} className="underline underline-offset-4">{r.assigned}</Link>
                    </td>
                    <td className={td}>{r.contacted}</td>
                    <td className={td}>{hot(r)}</td>
                    <td className={`${td} font-bold`}>{r.signed}</td>
                    <td className={td}>{percent(r.signedEver, r.assigned)}</td>
                    <td className={td}>{money(r.revenue)}</td>
                    <td className={`${td} border-l border-line/20`}>
                      {p ? (
                        <>
                          <b>{r.signedInMonth}</b> / {p.target}
                          <span className={`block text-xs font-semibold ${p.done || p.onPace ? "text-emerald-800" : "text-red-deep"}`}>
                            {p.done ? "Target met" : p.onPace ? "On pace" : `Behind · ${p.expected} by now`}
                          </span>
                        </>
                      ) : <span className="text-xs text-muted">Not set</span>}
                    </td>
                    <td className={`${td} border-l border-line/20`}>{r.earnings ? r.earnings.sales : <span className="text-xs text-muted">No link</span>}</td>
                    <td className={td}>{r.earnings ? money(r.earnings.commission) : "—"}</td>
                  </tr>
                );
              })}
              {reps.length === 0 && <tr><td colSpan={14} className="px-4 py-6 text-center text-muted">No interns yet. Add one below.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Convos: leads that replied. Opened: leads they opened in Sales. Conv.: signed out of every lead they own.
          Revenue counts payments since sales started from leads they own. Commission is 20% of sales through their personal link; payouts are in <Link href="/admin/internship/commissions" className="font-bold underline">Internship</Link>.
          {!team.targetsReady && " Targets can be set once db/migrations/0107_sales_rep_targets.sql has run."}
        </p>
      </section>

      <section aria-labelledby="add" className="mt-10">
        <h2 id="add" className="display mb-3 text-2xl">Add an intern</h2>
        <p className="mb-3 text-sm text-muted">They sign in at klymb.ai/sales/login with the Google email you add here, and see only the leads you assign them. To give leads, open <Link href="/admin/sales/leads?owner=none" className="font-bold underline">unassigned leads</Link>, tick them and pick &quot;Assign to&quot;.</p>
        <AddRep />
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past" className="mt-8">
          <h2 id="past" className="display mb-3 text-xl">Removed</h2>
          <ul className="flex flex-col gap-1 text-sm text-muted">
            {past.map((r) => (
              <li key={r.email}>
                <Link href={`/admin/sales/team/${encodeURIComponent(r.email)}`} className="underline underline-offset-4">{r.name ?? r.email}</Link> · {r.email}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Adding the same email again gives them access back.</p>
        </section>
      )}
    </>
  );
}
