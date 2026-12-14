import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LastActive, Progress, StandingChip } from "@/components/admin/LearnerRows";
import { PageTitle } from "@/components/admin/PageTitle";
import { SeatActions } from "@/components/admin/SeatActions";
import { COURSE_NAMES, getPerson } from "@/lib/admin/people";
import { requireAdmin } from "@/lib/admin/auth";
import { SD_COURSE } from "@/lib/sd-offer";
import { formatMinor } from "@/lib/pricing";

const PAGE_LINK = "rounded-lg border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-paper";
const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

/** One person across every course: what they're enrolled in, how far they've got, what they paid. */
export default async function AdminPersonPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  await requireAdmin();
  const { email } = await searchParams;
  const person = email ? await getPerson(email) : null;
  if (!person) notFound();
  const { rows, payments, anon } = person;
  const name = rows.find((r) => r.name)?.name ?? null;
  const phone = rows.find((r) => r.phone)?.phone ?? null;

  return (
    <>
      <PageTitle
        eyebrow="Learner"
        title={name ?? person.email}
        intro={[name ? person.email : null, phone].filter(Boolean).join(" · ") || undefined}
        actions={<Link href="/admin/learners" className={PAGE_LINK}>Back to all learners</Link>}
      />

      <section className="mb-8">
        <h2 className="mb-3 text-base font-extrabold">Courses <span className="text-xs font-normal text-muted">({rows.length})</span></h2>
        {rows.length === 0 ? (
          <p className="card p-5 text-sm text-muted">Not enrolled in any course. Any payments are listed below.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {rows.map((r) => (
              <div key={r.key} className="card flex flex-col gap-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-lg font-extrabold">{r.courseName}</h3>
                  <StandingChip s={r.standing} />
                </div>
                <Progress r={r} />
                <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div><dt className="text-muted">Last active</dt><dd className="m-0"><LastActive at={r.lastActive} /></dd></div>
                  <div><dt className="text-muted">Enrolled</dt><dd className="m-0">{date(r.enrolledAt)}<span className="block text-muted">{r.source}{r.coupon ? ` · coupon ${r.coupon}` : ""}</span></dd></div>
                  {r.note && <div className="col-span-2"><dt className="text-muted">Note</dt><dd className="m-0">{r.note}</dd></div>}
                </dl>
                <div className="flex flex-wrap items-start gap-3 border-t border-line/30 pt-3 text-xs">
                  {r.course === SD_COURSE && anon && <Link href={`/admin/system-design?learner=${anon}`} className="font-bold underline underline-offset-4">Full activity trail →</Link>}
                  {r.course === "data-analyst" && <Link href="/admin/analyst-course" className="font-bold underline underline-offset-4">Data Analyst course page →</Link>}
                  {r.learnerId && <Link href={`/admin/learners/${r.learnerId}`} className="font-bold underline underline-offset-4">Submissions & evidence →</Link>}
                </div>
                {r.learnerId && (
                  <div className="border-t border-line/30 pt-3">
                    <p className="m-0 mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">Seat status</p>
                    <SeatActions learner={{ id: r.learnerId, name: r.name ?? r.email, email: r.email, status: r.status }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card flex flex-col gap-2 p-5">
        <h2 className="m-0 text-base font-extrabold">Payments <span className="text-xs font-normal text-muted">({payments.length})</span></h2>
        {payments.length === 0 ? <p className="m-0 text-xs text-muted">No payments.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.1em] text-muted"><tr><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Course</th><th className="py-2 pr-3">Amount</th><th className="py-2 pr-3">Status</th><th className="py-2">Coupon</th></tr></thead>
              <tbody className="divide-y divide-line/25">
                {payments.map((p) => (
                  <tr key={p.id} className={clsx(p.hidden && "text-muted")}>
                    <td className="py-2 pr-3 whitespace-nowrap">{date(p.created_at)}</td>
                    <td className="py-2 pr-3">{COURSE_NAMES[p.track] ?? p.track}</td>
                    <td className="nums py-2 pr-3">{formatMinor(p.amount, p.currency)}</td>
                    <td className="py-2 pr-3">{p.status}{p.method === "manual" ? " · added by hand" : ""}{p.hidden ? " · hidden" : ""}</td>
                    <td className="py-2 font-mono text-xs">{p.coupon ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
