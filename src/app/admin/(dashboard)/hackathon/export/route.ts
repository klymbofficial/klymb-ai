import { HACKATHON, hackathonBySlug } from "@/data/hackathon";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { adminRegistrationRows } from "@/lib/admin/hackathon";
import { canManageCollegeLinks } from "@/lib/hackathon-validate";

const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** Every registered person of one hackathon as a CSV, with contact details: the Klymb company account only. Recorded with a count, not the list. */
export async function GET(req: Request) {
  const admin = await getAdmin();
  if (!admin || !canManageCollegeLinks(admin.email)) return new Response("Not found", { status: 404 });
  const h = hackathonBySlug(new URL(req.url).searchParams.get("event") ?? "") ?? HACKATHON;
  const rows = await adminRegistrationRows(h);
  if (!rows) return new Response("This can't be loaded right now. Please try again in a few minutes.", { status: 503 });
  await logAdmin(admin, "hackathon.export", null, { event: h.eventId, rows: rows.length });
  const headers = rows.length ? Object.keys(rows[0]) : ["Team code", "Name", "Email"];
  const csv = [headers.map(cell).join(","), ...rows.map((r) => headers.map((k) => cell((r as Record<string, unknown>)[k])).join(","))].join("\n");
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${h.slug}-registrations-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
