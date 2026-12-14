import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { AutoSelect, LeadSearch } from "@/components/admin/sales/LeadSearch";
import { LearnerRows } from "@/components/admin/LearnerRows";
import { getLearnerRows } from "@/lib/admin/people";
import { SORTS, STANDINGS, coursesPerEmail, filterLearners } from "@/lib/learner-standing";

const SHOWN = 500;
const input = "border border-line/60 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none";

export default async function AdminLearnersPage({ searchParams }: { searchParams: Promise<{ q?: string; course?: string; standing?: string; sort?: string; multi?: string }> }) {
  const sp = await searchParams;
  const all = await getLearnerRows();
  const rows = filterLearners(all, { q: sp.q, course: sp.course, standing: sp.standing, sort: sp.sort, multi: sp.multi === "1" });
  const counts = coursesPerEmail(all);
  const courses = [...new Map(all.map((r) => [r.course, r.courseName])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const people = new Set(all.map((r) => r.email)).size;
  const multi = [...counts.values()].filter((n) => n > 1).length;
  const filtered = !!(sp.q || sp.course || sp.standing || sp.multi);

  return (
    <>
      <PageTitle
        eyebrow="Learners"
        title="Learners & progress"
        intro="Everyone enrolled in any course (Claude bootcamp, System Design, Data Analyst and the 30-day tracks), one row per course. Click a name to see all their courses, payments and activity."
      />
      {all.length === 0 ? (
        <EmptyState title="No learners enrolled yet" body="People show up here once they have a seat in any course." />
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">{people} people · {all.length} course seats · {multi} in 2 or more courses</p>
          <LeadSearch placeholder="Search by name, email, phone or course" label="Search learners" />
          <form className="mb-4 flex flex-wrap items-center gap-2" method="get">
            {sp.q && <input type="hidden" name="q" value={sp.q} />}
            <AutoSelect name="course" defaultValue={sp.course ?? ""} aria-label="Course" className={input}>
              <option value="">All courses</option>
              {courses.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </AutoSelect>
            <AutoSelect name="standing" defaultValue={sp.standing ?? ""} aria-label="Standing" className={input}>
              <option value="">Any standing</option>
              {STANDINGS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </AutoSelect>
            <AutoSelect name="multi" defaultValue={sp.multi ?? ""} aria-label="Number of courses" className={input}>
              <option value="">Any number of courses</option>
              <option value="1">In 2+ courses</option>
            </AutoSelect>
            <AutoSelect name="sort" defaultValue={sp.sort ?? "new"} aria-label="Sort" className={input}>
              {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </AutoSelect>
            {filtered && <Link href="/admin/learners" className="text-xs font-bold text-muted underline underline-offset-4">Clear</Link>}
          </form>
          <p className="mb-2 text-xs text-muted">
            {filtered ? `${rows.length} ${rows.length === 1 ? "seat matches" : "seats match"}.` : `${rows.length} seats.`}
            {rows.length > SHOWN && ` Showing the first ${SHOWN}; narrow it down with search or filters.`}
            {" "}Standing: System Design follows its daily pace rule (a missed day = behind); other courses go by last activity (within 2 days = on track, 3–7 = behind, longer = stopped).
          </p>
          {rows.length ? (
            <LearnerRows rows={rows.slice(0, SHOWN)} counts={Object.fromEntries(counts)} />
          ) : (
            <p className="card p-6 text-center text-sm text-muted">Nobody matches. Try another search or clear the filters.</p>
          )}
        </>
      )}
    </>
  );
}
