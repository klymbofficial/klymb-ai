import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { loadCompanyDetail } from "@/lib/admin/b2b-activity-data";
import { istDay, journeyCsv } from "@/lib/company/journey";

/** One company's people and where each stands, as a CSV, for Klymb admins. Recorded with a count, not the list. */
export async function GET(_req: Request, { params }: { params: Promise<{ company: string }> }) {
  const admin = await getAdmin();
  if (!admin) return new Response("Not found", { status: 404 });
  const { company } = await params;
  const detail = await loadCompanyDetail(company);
  if (detail === undefined) return new Response("Not found", { status: 404 });
  if (!detail) return new Response("This can't be loaded right now. Please try again in a few minutes.", { status: 503 });
  await logAdmin(admin, "company.people_export", detail.id, { company: detail.slug, rows: detail.data.people.length, by: "klymb" });
  return new Response(`﻿${journeyCsv(detail.data.people)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${detail.slug}-people-${istDay(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
