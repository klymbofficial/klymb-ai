import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityFeed, CompanyAdminsPanel, CompanyPeopleTable } from "@/components/admin/b2b/ClientActivity";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { BarChart, CHART_COLOR, ChartPanel } from "@/components/company/OrgCharts";
import { WeekBars } from "@/components/company/InsightsView";
import { requireAdmin } from "@/lib/admin/auth";
import { loadCompanyDetail, loadRecentActivity } from "@/lib/admin/b2b-activity-data";
import { headline, journeyFunnel } from "@/lib/company/journey";

export const metadata = { title: "Client activity" };

const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : "—");

/** One B2B client: each person's status, the funnel, weekly activity and what happened lately. Klymb admins only. */
export default async function ClientCompanyPage({ params }: { params: Promise<{ company: string }> }) {
  await requireAdmin();
  const { company } = await params;
  const now = new Date();
  const detail = await loadCompanyDetail(company, now);
  if (detail === undefined) notFound();
  const feed = detail ? await loadRecentActivity(now, 14, 60, detail.id) : null;

  if (!detail) {
    return <p role="alert" className="border-2 border-error bg-error-tint p-4 text-sm font-semibold text-error">This company&apos;s activity can&apos;t be loaded right now. Reload in a minute.</p>;
  }
  const people = detail.data.people;
  const h = headline(people);

  return (
    <>
      <p className="mb-3 text-sm"><Link href="/admin/b2b-activity" className="font-semibold underline underline-offset-4">← Client activity</Link></p>
      <PageTitle
        eyebrow="B2B · Client activity"
        title={detail.name}
        intro={`/org/${detail.slug} · ${h.people} of ${detail.data.seatCount} seats used`}
        actions={h.people > 0 ? <a href={`/admin/b2b-activity/${detail.slug}/export`} download className="border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper">Export CSV</a> : undefined}
      />
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Signed in" value={pct(h.joined, h.people)} hint={`${h.joined} of ${h.people}`} />
          <StatTile label="Active this week" value={h.activeThisWeek} hint="last 7 days" />
          <StatTile label="Completed" value={h.completed} hint="every lesson passed" />
          <StatTile label="Need attention" value={h.needsAttention} tone={h.needsAttention ? "red" : "ink"} />
        </div>
        <CompanyAdminsPanel admins={detail.admins} firstIn={detail.adminFirstIn} onboarding={detail.onboarding} actions={detail.actions} nowIso={now.toISOString()} />
        {h.people > 0 && (
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartPanel title="From invite to finished" note="How many people reached each step.">
              <BarChart
                label="People at each step"
                total={h.people}
                items={journeyFunnel(people).map((s, i) => ({ label: s.label, value: s.count, color: [CHART_COLOR.slate, CHART_COLOR.slate, CHART_COLOR.blue, CHART_COLOR.blue, CHART_COLOR.green][i] }))}
              />
            </ChartPanel>
            <ChartPanel title="Active each week" note="Signed in or worked on an assigned course, Monday to Sunday.">
              {detail.weekly ? <WeekBars weeks={detail.weekly} of={h.people} /> : <p className="text-sm text-muted">This chart can&apos;t be loaded right now.</p>}
            </ChartPanel>
          </div>
        )}
        <CompanyPeopleTable companyId={detail.id} people={people} nowIso={now.toISOString()} />
        {feed ? <ActivityFeed items={feed} showCompany={false} /> : <p className="text-sm text-muted">Recent activity can&apos;t be loaded right now.</p>}
      </div>
    </>
  );
}
