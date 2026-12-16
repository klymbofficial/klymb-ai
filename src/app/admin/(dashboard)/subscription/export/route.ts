import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { stageLabelOf, statusOf, subscriptionRows } from "@/lib/admin/subscription";

// A leading = + - @ would make Excel run the cell as a formula: prefix it so it stays text.
// A phone number such as +91 98765 43210 is left alone.
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=@\t\r]|^[+-](?![\d\s]+$)/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : "");

/** Everyone on Admin › All-Access subscription as a CSV that opens in Excel. Admins only; recorded with a count, not the list. */
export async function GET() {
  const admin = await getAdmin();
  if (!admin) return new Response("Not found", { status: 404 });
  const rows = await subscriptionRows();
  if (!rows) return new Response("This can't be loaded right now. Please try again in a few minutes.", { status: 503 });
  await logAdmin(admin, "subscription.export", null, { rows: rows.length });

  const headers = ["Name", "Email", "Phone", "City", "Stage", "Where they are", "College", "Branch", "Year", "Company", "Role", "LinkedIn", "Status", "Form filled", "Paid on"];
  const lines = rows.map((r) => [
    r.name, r.email, r.phone, r.city, stageLabelOf(r), r.experience, r.college, r.branch, r.study_year, r.company, r.job_role, r.linkedin,
    statusOf(r), day(r.created_at), r.seat ? day(r.paid_at) : "",
  ].map(cell).join(","));
  const csv = [headers.map(cell).join(","), ...lines].join("\r\n");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  // The byte-order mark makes Excel read ₹ and names in Indian scripts correctly.
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="klymb-subscription-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
