import type { Metadata } from "next";
import Link from "next/link";
import { BTN_PRIMARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { LoadError } from "@/components/company/OrgPanels";
import { Composer } from "@/components/custom-course/Composer";
import { ProgressBar, StatusBadge, fmtDate } from "@/components/custom-course/Parts";
import { AutoRefresh, CourseTabs } from "@/components/custom-course/Tabs";
import { requireCompany } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { editsCustomCourses } from "@/lib/custom-course/access";
import { countDocs, listRequests } from "@/lib/custom-course/data";
import { LEVEL_LABEL } from "@/lib/custom-course/rules";

export const metadata: Metadata = { title: "Custom courses", robots: { index: false, follow: false } };

const HOW = [
  { n: "1", title: "Describe it", body: "What your people should learn, who they are, and the documents to teach from." },
  { n: "2", title: "Approve the outline", body: "Klymb reads your documents and proposes the videos. Edit anything before you approve." },
  { n: "3", title: "Get the course", body: "Narrated videos in your brand, a quiz after each, a final assessment and LMS exports." },
];

/** Every course the company ordered, newest first, with where each one is. */
export default async function CustomCoursesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  const base = `/org/${member.companySlug}/learning/custom`;
  const edits = editsCustomCourses(member);
  const sql = db();
  const rows = sql ? await listRequests(sql, member.companyId) : null;
  const busy = rows?.some((r) => r.status === "outlining");
  const libraryCount = sql && edits && rows?.length === 0 ? await countDocs(sql, member.companyId, null) : 0;

  return (
    <>
      <OrgPageHead
        crumbs={[{ href: `/org/${member.companySlug}/learning`, label: "Upskill" }, { label: "Custom courses" }]}
        title="Custom courses"
        meta={<span>Video courses made from your own documents, in your brand.</span>}
        actions={edits && rows && rows.length > 0 ? <Link href={`${base}/new`} className={BTN_PRIMARY}>New course</Link> : undefined}
      />
      <CourseTabs base={base} />
      {busy && <AutoRefresh seconds={8} />}

      {!rows ? (
        <LoadError what="Your courses" />
      ) : rows.length === 0 ? (
        <section className="pb-6 pt-4 sm:pt-8">
          <h2 className="display text-center text-2xl sm:text-3xl">What should your people learn?</h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-muted">Turn a policy, a product guide or a process into a short video course, in your brand, with a quiz after each video.</p>
          {edits ? (
            <div className="mt-7"><Composer slug={member.companySlug} libraryCount={libraryCount} /></div>
          ) : (
            <p className="mt-6 text-center text-sm text-muted">Your company&apos;s admins can start one here.</p>
          )}
          <ol className="mx-auto mt-12 grid max-w-3xl gap-6 border-t border-line/25 pt-8 sm:grid-cols-3">
            {HOW.map((h) => (
              <li key={h.n}>
                <span className="grid size-6 place-items-center rounded-full bg-ink text-[0.7rem] font-bold text-paper">{h.n}</span>
                <p className="mt-2.5 text-sm font-bold">{h.title}</p>
                <p className="mt-1 text-sm text-muted">{h.body}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`${base}/${r.id}`} className={`${PANEL} group grid gap-4 p-5 transition-shadow hover:shadow-[0_2px_12px_rgba(0,0,0,0.06)] sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center sm:gap-8`}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={r.status} />
                    <span className="text-xs text-muted">{LEVEL_LABEL[r.level]} · {r.lessons_total || r.videos || "Auto"} videos · {fmtDate(r.created_at)}</span>
                  </div>
                  <h2 className="mt-2 truncate text-lg font-semibold group-hover:underline group-hover:underline-offset-4">{r.title}</h2>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted">{r.goal}</p>
                </div>
                {r.status === "producing" || r.status === "delivered" ? (
                  <ProgressBar done={r.lessons_ready} total={r.lessons_total} label="Videos ready" />
                ) : (
                  <p className="text-sm text-muted sm:text-right">
                    {r.status === "draft" && "Brief saved — design the outline next"}
                    {r.status === "outlining" && "Klymb is reading your documents…"}
                    {r.status === "outline_ready" && <span className="font-semibold text-ink">Outline waiting for your approval →</span>}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
