import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { requireAdmin } from "@/lib/admin/auth";
import { ANALYST_COURSE } from "@/lib/analyst-course";
import { db } from "@/lib/db/client";

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "");

interface Row {
  name: string; email: string; phone: string; city: string; experience: string; linkedin: string | null; created_at: string;
  paid: boolean; modules_done: number; quizzes: number; interview_requested_at: string | null;
}

/** Everyone who joined the Data Analyst course, whether they paid, how far they are, and who has asked for the interview. Interview requests come first. */
export default async function AdminAnalystCoursePage() {
  await requireAdmin();
  const sql = db();
  const { data, error } = sql
    ? await sql.rows<Row>`
        select r.name, r.email, r.phone, r.city, r.experience, r.linkedin, r.created_at, r.interview_requested_at,
               exists (select 1 from course.enrollments e where e.email = r.email and e.course = r.course and e.status = 'active') as paid,
               (select count(*)::int from course.course_progress p where p.email = r.email and p.course = r.course and p.done_at is not null) as modules_done,
               (select count(*)::int from course.course_progress p where p.email = r.email and p.course = r.course and p.quiz_total > 0 and 100 * p.quiz_score >= 70 * p.quiz_total) as quizzes
          from course.course_registrations r
         where r.course = ${ANALYST_COURSE}
         order by r.interview_requested_at desc nulls last, r.created_at desc
         limit 500`
    : { data: null, error: null };
  const rows = data ?? [];
  const requested = rows.filter((r) => r.interview_requested_at).length;

  return (
    <>
      <PageTitle
        eyebrow="Courses"
        title="Data Analyst course"
        intro="Who joined, whether they paid, how far they are, and who has asked for the interview the course promises. Ask for an interview only counts once every module is done and every quiz is passed."
      />
      {error ? (
        <EmptyState title="Could not load" body="The database could not be read. If the 0104 migration has not run here, run it first." />
      ) : rows.length === 0 ? (
        <EmptyState title="Nobody yet" body="People appear here when they fill in the join form." />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">{rows.length} joined · {rows.filter((r) => r.paid).length} paid · {requested} asked for the interview</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="border-b border-line/40 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-2 pr-4">Name</th><th className="pr-4">Contact</th><th className="pr-4">City · experience</th>
                  <th className="pr-4">Paid</th><th className="pr-4">Modules</th><th className="pr-4">Quizzes ≥70%</th><th>Interview asked</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.email} className="border-b border-line/20 align-top">
                    <td className="py-2 pr-4 font-bold">{r.name}</td>
                    <td className="pr-4">{r.email}<br /><span className="text-muted">{r.phone}</span></td>
                    <td className="pr-4">{r.city}<br /><span className="text-muted">{r.experience}</span>{r.linkedin && <><br /><span className="text-muted">{r.linkedin}</span></>}</td>
                    <td className="pr-4">{r.paid ? "Yes" : "Not yet"}</td>
                    <td className="pr-4">{r.modules_done} / 16</td>
                    <td className="pr-4">{r.quizzes} / 16</td>
                    <td className={r.interview_requested_at ? "font-bold text-red-deep" : "text-muted"}>{r.interview_requested_at ? when(r.interview_requested_at) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
