import { allowCompany, viewOf } from "@/lib/company/access";
import { getWorkspaceMember } from "@/lib/company/auth";
import { logCompany } from "@/lib/company/audit";
import { csvCell, istDay } from "@/lib/company/journey";
import { detailCsvRows, paceVsDue, type CsvPerson } from "@/lib/company/person-detail";
import { courseRoster, loadDetails } from "@/lib/company/person-detail-data";
import { AI_ENGINEERING_COURSE, CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { db } from "@/lib/db/client";

/**
 * A course's progress as a CSV (user, 13 Dec): one row per person per lesson
 * or day, for whoever sees the course's people page, scoped like it (a lead
 * gets their team). Anyone else gets a 404. Recorded in the audit log with a
 * count, not the list.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; course: string }> }) {
  const { slug, course } = await params;
  const member = await getWorkspaceMember(slug);
  if (!allowCompany(member, slug) || viewOf(member) === "self") return new Response("Not found", { status: 404 });
  const sql = db();
  const roster = sql ? await courseRoster(sql, member, course) : null;
  if (roster === undefined) return new Response("Not found", { status: 404 });
  const details = sql && roster ? await loadDetails(sql, member.companyId, course, roster) : null;
  if (!roster || !details) return new Response("Progress can't be loaded right now. Please try again in a few minutes.", { status: 503 });
  const now = new Date();
  const people: CsvPerson[] = roster.flatMap((p) => {
    const detail = details.get(p.email);
    if (!detail) return [];
    const done = detail.units.filter((u) => u.state === "done").length;
    const pace = paceVsDue({ assignedAt: p.assignedAt, dueOn: p.requirement === "required" ? p.dueOn : null, done, total: detail.units.length, unit: detail.unit }, now);
    return [{ name: p.name, email: p.email, team: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt, pace, detail }];
  });
  await logCompany(member, "company.upskill_export", { course, people: people.length });
  const csv = detailCsvRows(people, course === AI_ENGINEERING_COURSE || course === CLAUDE_COURSE ? "day" : course === TRUST_OPS_COURSE || isEngineeringCourse(course) ? "module" : "lesson").map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
  // A byte-order mark, so Excel reads names in any script correctly.
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${member.companySlug}-${course}-progress-${istDay(now)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
