import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { requireAdmin } from "@/lib/admin/auth";
import { STAGE_LABEL, statusOf, subscriptionRows } from "@/lib/admin/subscription";
import { personHref } from "@/lib/person-href";
import { SUBSCRIPTION_NAME, stageOf } from "@/lib/subscription";

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

/** Everyone who filled in the All-Access form: who they are, where they study or work, and whether they paid. Subscribers first. */
export default async function AdminSubscriptionPage() {
  await requireAdmin();
  const data = await subscriptionRows();
  const error = data === null;
  const rows = data ?? [];
  const active = rows.filter((r) => r.seat === "active").length;
  const refunded = rows.filter((r) => r.seat === "refunded").length;
  const count = (s: keyof typeof STAGE_LABEL) => rows.filter((r) => r.seat === "active" && stageOf(r.experience) === s).length;

  return (
    <>
      <PageTitle
        eyebrow="Courses"
        title={`${SUBSCRIPTION_NAME} subscription`}
        intro="Everyone who filled in the form at klymb.ai/subscription. Subscribers come first. Someone who filled the form but has not paid is shown as Not paid, so sales can follow up."
        actions={rows.length > 0 && (
          <a href="/admin/subscription/export" download className="rounded-lg border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-paper">Export to Excel</a>
        )}
      />
      {error ? (
        <EmptyState title="Could not load" body="The database could not be read. If the 0129 and 0130 migrations have not run here, run them first." />
      ) : rows.length === 0 ? (
        <EmptyState title="Nobody yet" body="People appear here when they fill in the subscription form." />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            <strong className="text-ink">{active} subscribed</strong> ({count("student")} students · {count("fresher")} freshers · {count("working")} working)
            {" · "}{rows.length - active - refunded} filled the form but not paid{refunded ? ` · ${refunded} refunded` : ""}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[60rem] text-left text-sm">
              <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-2 pr-4">Name</th><th className="pr-4">Contact</th><th className="pr-4">Stage</th>
                  <th className="pr-4">College / company</th><th className="pr-4">City</th><th className="pr-4">Status</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const stage = stageOf(r.experience);
                  const where = stage === "working"
                    ? [r.company, r.job_role].filter(Boolean).join(" · ")
                    : [r.college, [r.branch, r.study_year].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
                  return (
                    <tr key={r.email} className="border-b border-line/20 align-top">
                      <td className="py-2 pr-4 font-bold"><Link href={personHref(r.email)} className="underline underline-offset-4">{r.name}</Link></td>
                      <td className="pr-4">{r.email}<br /><span className="text-muted">{r.phone}</span></td>
                      <td className="pr-4">{stage ? STAGE_LABEL[stage] : "—"}<br /><span className="text-muted">{r.experience}</span></td>
                      <td className="pr-4">{where || <span className="text-muted">Not given</span>}{r.linkedin && <><br /><span className="text-muted">{r.linkedin}</span></>}</td>
                      <td className="pr-4">{r.city}</td>
                      <td className={r.seat === "active" ? "pr-4 font-bold text-red-deep" : "pr-4 text-muted"}>
                        {statusOf(r)}
                      </td>
                      <td className="text-muted">{when(r.paid_at ?? r.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
