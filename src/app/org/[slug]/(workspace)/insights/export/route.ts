import { allowCompany, isAdmin } from "@/lib/company/access";
import { getWorkspaceMember } from "@/lib/company/auth";
import { logCompany } from "@/lib/company/audit";
import { loadJourneys } from "@/lib/company/insights-data";
import { istDay, journeyCsv } from "@/lib/company/journey";
import { db } from "@/lib/db/client";

/**
 * Everyone's journey as a CSV, for company admins (user, 4 Dec). Anyone else
 * gets a 404, like every company page, so the link says nothing about who
 * exists. Recorded in the audit log with a count, not the list.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hr = await getWorkspaceMember(slug);
  if (!allowCompany(hr, slug) || !isAdmin(hr)) return new Response("Not found", { status: 404 });
  const sql = db();
  const data = sql ? await loadJourneys(sql, hr) : null;
  if (!data) return new Response("Your people can't be loaded right now. Please try again in a few minutes.", { status: 503 });
  await logCompany(hr, "company.people_export", { rows: data.people.length });
  // A byte-order mark, so Excel reads names in any script correctly.
  return new Response(`﻿${journeyCsv(data.people)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${hr.companySlug}-people-${istDay(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
