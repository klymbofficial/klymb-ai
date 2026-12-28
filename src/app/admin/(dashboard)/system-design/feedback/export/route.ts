import { logAdmin } from "@/lib/admin/audit";
import { getAdmin } from "@/lib/admin/auth";
import { courseFeedbackRows } from "@/lib/admin/sd-course-feedback";
import { ADVANCED, HELPED, IMPROVE, LEVELS, labelsOf } from "@/lib/sd-course-feedback";

// A leading = + - @ would make Excel run the cell as a formula: prefix it so it stays text.
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^\s*[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
const istDay = (d: string | Date) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** Every answer as a CSV that opens in Excel. Admins only; recorded with a count, not the list. */
export async function GET() {
  const admin = await getAdmin();
  if (!admin) return new Response("Not found", { status: 404 });
  const rows = await courseFeedbackRows();
  if (!rows) return new Response("This can't be loaded right now. Please try again in a few minutes.", { status: 503 });
  await logAdmin(admin, "sd.feedback_export", null, { rows: rows.length });

  const headers = ["Name", "Email", "Days passed", "Rating", "Level", "Confidence before", "Confidence now", "What helped", "What to improve", "More on that", "In their words", "May be shown publicly", "Wants Advanced", "Date"];
  const lines = rows.map((r) => [
    r.name, r.email, r.days_done, r.rating, r.level && labelsOf(LEVELS, [r.level])[0], r.skill_before, r.skill_now,
    labelsOf(HELPED, r.helped).join(", "), labelsOf(IMPROVE, r.improve).join(", "), r.improve_note, r.words, r.may_share ? "Yes" : "No",
    labelsOf(ADVANCED, [r.advanced])[0], istDay(r.updated_at),
  ].map(cell).join(","));
  // The byte-order mark makes Excel read names in Indian scripts correctly.
  return new Response(`\uFEFF${[headers.map(cell).join(","), ...lines].join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="klymb-system-design-feedback-${istDay(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
