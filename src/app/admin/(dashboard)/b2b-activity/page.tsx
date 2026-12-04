import { ActivityFeed, CompaniesActivityTable } from "@/components/admin/b2b/ClientActivity";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { requireAdmin } from "@/lib/admin/auth";
import { loadB2bOverview, loadRecentActivity } from "@/lib/admin/b2b-activity-data";

export const metadata = { title: "Client activity" };

const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : "—");

/**
 * Every B2B client at a glance (user, 4 Dec 2026): who signed in after their
 * welcome email, who is active, and what happened lately. Klymb admins only.
 */
export default async function ClientActivityPage() {
  await requireAdmin();
  const now = new Date();
  const [overview, feed] = await Promise.all([loadB2bOverview(now), loadRecentActivity(now)]);

  return (
    <>
      <PageTitle
        eyebrow="B2B"
        title="Client activity"
        intro="Did each company admin sign in after their onboarding email, how far they've got setting up, and what their people did after. Sign-ins are recorded from 4 Dec 2026; earlier ones show only through a password, a used setup link or course progress."
      />
      {!overview ? (
        <p role="alert" className="border-2 border-error bg-error-tint p-4 text-sm font-semibold text-error">Client activity can&apos;t be loaded right now. Reload in a minute.</p>
      ) : overview.companies.length === 0 ? (
        <EmptyState title="No companies yet" body="Add a company on the Companies page. Its people show here once they're invited." />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatTile label="Companies" value={overview.companies.length} />
            <StatTile label="People invited" value={overview.totals.people} />
            <StatTile label="Signed in" value={pct(overview.totals.joined, overview.totals.people)} hint={`${overview.totals.joined} of ${overview.totals.people}`} />
            <StatTile label="Active this week" value={overview.totals.activeThisWeek} hint="last 7 days" />
            <StatTile label="Need attention" value={overview.totals.needsAttention} tone={overview.totals.needsAttention ? "red" : "ink"} hint="bounced, not signed in, or inactive" />
          </div>
          <CompaniesActivityTable data={overview} />
          {feed ? <ActivityFeed items={feed} /> : <p className="text-sm text-muted">Recent activity can&apos;t be loaded right now.</p>}
        </div>
      )}
    </>
  );
}
