import type { Metadata } from "next";
import { InsightsView } from "@/components/company/InsightsView";
import { LoadError, OrgPageTitle, RoleOnly } from "@/components/company/OrgPanels";
import { isAdmin } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { loadJourneys, loadWeeklyActive } from "@/lib/company/insights-data";
import { db } from "@/lib/db/client";

export const metadata: Metadata = { title: "Insights", robots: { index: false, follow: false } };

/**
 * Who has signed in since their welcome email, who is learning and who needs
 * a nudge (user, 4 Dec 2026). For company admins; anyone else is told the
 * page is for admins and nothing is loaded.
 */
export default async function InsightsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hr = await requireCompany(slug);
  if (!isAdmin(hr)) return <RoleOnly role="company admins" home={`/org/${hr.companySlug}`} />;
  const sql = db();
  const now = new Date();
  const [data, weekly] = sql ? await Promise.all([loadJourneys(sql, hr, now), loadWeeklyActive(sql, hr.companyId, now)]) : [null, null];
  if (!data) return <><OrgPageTitle title="Insights" /><LoadError what="Your insights" /></>;
  return <InsightsView slug={hr.companySlug} data={data} weekly={weekly} now={now.toISOString()} />;
}
