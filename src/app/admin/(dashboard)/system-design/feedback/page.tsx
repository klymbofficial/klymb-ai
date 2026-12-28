import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { BarList } from "@/components/charts/BarList";
import { site } from "@/data/config";
import { requireAdmin } from "@/lib/admin/auth";
import { courseFeedbackRows } from "@/lib/admin/sd-course-feedback";
import { personHref } from "@/lib/person-href";
import { ADVANCED, FEEDBACK_PATH, HELPED, IMPROVE, LEVELS, labelsOf, summariseFeedback } from "@/lib/sd-course-feedback";

const LINK = "font-bold text-red-strong underline underline-offset-2";
const one = (n: number | null) => (n === null ? "–" : n.toFixed(1));
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

/** What System Design learners say about the whole course, and who wants the Advanced one. */
export default async function SdCourseFeedbackPage({ searchParams }: { searchParams: Promise<{ advanced?: string }> }) {
  await requireAdmin();
  const [{ advanced }, all] = await Promise.all([searchParams, courseFeedbackRows()]);
  const want = ADVANCED.find((o) => o.id === advanced)?.id ?? null;
  const url = `${site.url}${FEEDBACK_PATH}`;
  const title = (
    <PageTitle
      eyebrow="System Design"
      title="Course feedback"
      intro="Answers from the private feedback page. Only enrolled learners can open it, and each learner counts once: sending again replaces their answers."
      actions={!!all?.length && <a href="/admin/system-design/feedback/export" className="rounded-lg border border-line/50 px-3 py-2 text-sm font-bold hover:bg-ink hover:text-paper">Download CSV</a>}
    />
  );
  const link = <p className="mb-6 text-sm">Link to send to learners: <a href={FEEDBACK_PATH} className={`${LINK} select-all [overflow-wrap:anywhere]`}>{url}</a></p>;
  if (!all) return <>{title}{link}<EmptyState title="Couldn't read the feedback" body="The database didn't answer. Reload to try again." /></>;
  if (!all.length) return <>{title}{link}<EmptyState title="No feedback yet" body="Send the link above to learners. Their answers appear here." /></>;

  const s = summariseFeedback(all);
  const rows = want ? all.filter((r) => r.advanced === want) : all;
  const tabs = [{ id: null, label: `All · ${s.count}` }, ...ADVANCED.map((o) => ({ id: o.id, label: `${o.label} · ${s.advanced[o.id]}` }))];
  return (
    <>
      {title}
      {link}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Learners who answered" value={s.count} />
        <StatTile label="Average rating" value={one(s.rating)} hint="Out of 5" />
        <StatTile label="Confidence" value={`${one(s.before)} → ${one(s.now)}`} hint="Before the course → now, out of 5" />
        <StatTile label="Want Advanced" value={s.advanced.yes} hint={`${s.advanced.later} maybe later · ${s.advanced.no} no`} tone="red" />
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        {([["What helped most", s.helped], ["What to improve", s.improve], ["Level of the lessons", s.levels]] as const).map(([name, bars]) => (
          <section key={name} className="card p-5"><h2 className="text-lg font-bold">{name}</h2><p className="mb-4 text-xs text-muted">Number of learners</p><BarList rows={bars} unit="" emptyLabel="Nobody answered this yet." /></section>
        ))}
      </div>
      <h2 className="mt-10 mb-3 text-lg font-bold">Every answer</h2>
      <nav aria-label="Filter by interest in Advanced" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => <Link key={t.label} href={t.id ? `?advanced=${t.id}` : "?"} scroll={false} aria-current={want === t.id ? "page" : undefined} className={`rounded-lg border border-line/50 px-3 py-1.5 text-sm font-bold ${want === t.id ? "bg-ink text-paper" : ""}`}>{t.label}</Link>)}
      </nav>
      {!rows.length && <p className="text-sm text-muted">Nobody chose this.</p>}
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.email} className="card flex flex-col gap-2 p-5 text-sm">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><Link href={personHref(r.email)} className={`${LINK} text-base`}>{r.name ?? r.email}</Link>{r.name && <span className="text-muted [overflow-wrap:anywhere]">{r.email}</span>}<span className="text-muted">{r.days_done} of 21 days · {day(r.updated_at)}</span></p>
            <p><b>{r.rating}/5</b>{r.level && ` · Level: ${labelsOf(LEVELS, [r.level])[0]}`}{(r.skill_before || r.skill_now) && ` · Confidence: ${r.skill_before ?? "–"} → ${r.skill_now ?? "–"}`} · Advanced: <b>{labelsOf(ADVANCED, [r.advanced])[0]}</b></p>
            {r.helped.length > 0 && <p><span className="text-muted">Helped:</span> {labelsOf(HELPED, r.helped).join(", ")}</p>}
            {(r.improve.length > 0 || r.improve_note) && <p className="whitespace-pre-line [overflow-wrap:anywhere]"><span className="text-muted">Improve:</span> {[labelsOf(IMPROVE, r.improve).join(", "), r.improve_note].filter(Boolean).join(". ")}</p>}
            {r.words && <p className="whitespace-pre-line [overflow-wrap:anywhere]"><span className="text-muted">In their words ({r.may_share ? "may be shown publicly" : "private, do not publish"}):</span> {r.words}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
