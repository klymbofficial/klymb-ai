import clsx from "clsx";
import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProgressBar, StatusBadge, fmtDate } from "@/components/custom-course/Parts";
import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { listRequests, type RequestRow } from "@/lib/custom-course/data";

const VIEWS = [
  { key: "production", label: "In production", match: (r: RequestRow) => r.status === "producing" },
  { key: "waiting", label: "With the company", match: (r: RequestRow) => r.status === "draft" || r.status === "outlining" || r.status === "outline_ready" },
  { key: "delivered", label: "Delivered", match: (r: RequestRow) => r.status === "delivered" },
  { key: "all", label: "All", match: () => true },
] as const;

/**
 * Custom courses across every company. Approved ones wait here for the Klymb
 * team to script, record and upload each video; the quizzes follow by themselves.
 */
export default async function AdminCustomCoursesPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdmin();
  const { view: v } = await searchParams;
  const view = VIEWS.find((x) => x.key === v) ?? VIEWS[0];
  const sql = db();
  const rows = sql ? await listRequests(sql, null) : null;
  const shown = rows?.filter(view.match) ?? [];

  return (
    <>
      <PageTitle eyebrow="B2B" title="Custom courses" intro="Courses companies ordered from their own documents. Script each approved video, check its company facts against the EDITOR: source notes, then upload the video and subtitles." />
      {!rows ? (
        <EmptyState title="Unavailable" body="The database isn't reachable from here right now." />
      ) : (
        <>
          <nav aria-label="Filter" className="mb-5 flex flex-wrap gap-1">
            {VIEWS.map((x) => (
              <Link
                key={x.key}
                href={`/admin/custom-courses?view=${x.key}`}
                aria-current={x.key === view.key ? "page" : undefined}
                className={clsx("px-3 py-2 text-sm font-bold", x.key === view.key ? "bg-ink text-paper" : "border border-line/50 hover:border-ink")}
              >
                {x.label} <span className="ml-1 tabular-nums opacity-70">{rows.filter(x.match).length}</span>
              </Link>
            ))}
          </nav>
          {shown.length === 0 ? (
            <EmptyState title="Nothing here" body={view.key === "production" ? "No company has an approved course waiting." : "No courses in this view."} />
          ) : (
            <div className="overflow-x-auto border border-line/30 bg-white">
              <table className="w-full min-w-[44rem] text-sm">
                <thead className="border-b border-line/30 text-left text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-bold">Course</th>
                    <th className="px-4 py-3 font-bold">Company</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="w-48 px-4 py-3 font-bold">Videos</th>
                    <th className="px-4 py-3 font-bold">Approved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/20">
                  {shown.map((r) => (
                    <tr key={r.id} className="hover:bg-paper/60">
                      <td className="px-4 py-3"><Link href={`/admin/custom-courses/${r.id}`} className="font-semibold underline-offset-4 hover:underline">{r.title}</Link></td>
                      <td className="px-4 py-3">{r.company_name}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3">{r.lessons_total ? <ProgressBar done={r.lessons_ready} total={r.lessons_total} label="Ready" /> : <span className="text-muted">—</span>}</td>
                      <td className="px-4 py-3 text-muted">{fmtDate(r.approved_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
