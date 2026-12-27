import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { Dashboard } from "@/components/company/learn/genai-rag/Dashboard";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AiEngCoursePage } from "@/components/company/learn/AiEngPages";
import { TrustOpsCoursePage } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { CourseOutlinePage } from "@/components/company/learn/CourseOutlinePage";
import { COMPANY_COURSES } from "@/data/company-courses";
import { outlineOf } from "@/data/company-outlines";
import { displayOf } from "@/lib/company/course-display";
import { loadCourseDisplay } from "@/lib/company/course-display-data";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { AssignmentHistory } from "@/components/company/AssignmentParts";
import { LearnerCourseHome } from "@/components/company/learn/LearnerCourse";
import { nextStep } from "@/components/company/learn/LearnerParts";
import { BTN_SECONDARY, OrgPageHead } from "@/components/company/HiringParts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AssignCourseButton, UpskillPeople } from "@/components/company/UpskillPeople";
import { isAdmin, viewOf } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { seesCatalog } from "@/lib/company/catalog";
import { assignContext } from "@/lib/company/upskill-assign";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { loadLearner } from "@/lib/company/learner-data";
import { ClaudeCoursePage } from "@/components/company/learn/ClaudePages";
import { AI_ENGINEERING_COURSE, CLAUDE_COURSE, trackedCourse } from "@/lib/company/upskill-course";
import { loadCourseView } from "@/lib/company/upskill-data";
import { PEOPLE_FILTERS, type PeopleFilter } from "@/lib/company/upskill-view";
import { CourseInsights } from "@/components/company/UpskillInsights";
import { loadSdDetails } from "@/lib/company/person-detail-data";
import type { InsightCourse, InsightPerson } from "@/lib/company/upskill-insights";
import { db } from "@/lib/db/client";

export const metadata: Metadata = { title: "Upskill course", robots: { index: false, follow: false } };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * One tracked course (user, 26 Nov): breadcrumb, title, Preview and Assign
 * on the right. For whoever assigns, one page in six sections (user, 14 Dec):
 * course overview, top performers, who needs attention, the progress table
 * (with each person's panel), recent activity and course difficulties.
 * An employee sees their own course home instead: what's next, the whole
 * course as a checklist, and the final.
 */
export default async function UpskillCoursePage({ params, searchParams }: { params: Promise<{ slug: string; course: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug, course: courseSlug } = await params;
  const sp = await searchParams;
  const member = await requireCompany(slug);
  if (isEngineeringCourse(courseSlug)) return <Dashboard courseId={courseSlug} member={member} sp={sp}/>;
  // Checked from GitHub rather than lesson quizzes, so it has its own page (user, 12 Dec).
  if (courseSlug === AI_ENGINEERING_COURSE) return <AiEngCoursePage member={member} sp={sp} />;
  // Learned on the learner app, its progress read from the days submitted (user, 21 Dec).
  if (courseSlug === CLAUDE_COURSE) return <ClaudeCoursePage member={member} sp={sp} />;
  // Ten labs, scored on submit (user, 15 Dec).
  if (courseSlug === TRUST_OPS_COURSE) return <TrustOpsCoursePage member={member} sp={sp} />;
  // A company-only course has an outline and nothing to track (user, 22 Dec); one not shown to this company is a 404.
  const own = COMPANY_COURSES.find((c) => c.slug === courseSlug);
  const outline = own && outlineOf(own.slug);
  if (own && outline) {
    const conn = db();
    const display = conn ? await loadCourseDisplay(conn, member.companyId) : {};
    if (displayOf(display, own.slug) !== "show") notFound();
    return <CourseOutlinePage course={own} outline={outline} home={{ href: `/org/${member.companySlug}/learning`, label: viewOf(member) === "self" ? "My Upskill" : "Upskill" }} />;
  }
  const course = trackedCourse(courseSlug);
  if (!course) notFound();
  const base = `/org/${member.companySlug}/learning`;
  const sql = db();
  // An employee learns the course here (user, 26 Nov); a course not assigned to them goes back to My Upskill.
  if (viewOf(member) === "self") {
    const [me, brand] = await Promise.all([sql ? loadLearner(sql, member) : Promise.resolve(undefined), getPublishedBrand(member)]);
    if (me === null) redirect(base);
    if (!me) return <><OrgPageHead crumbs={[{ href: base, label: "My Upskill" }, { label: course.title }]} title={course.title} /><LoadError what="Your course" /></>;
    return <LearnerCourseHome slug={member.companySlug} me={me} company={brand.name} home={base} />;
  }

  const [view, assign, mine] = sql ? await Promise.all([loadCourseView(sql, member), assignContext(sql, member), loadLearner(sql, member)]) : [null, undefined, undefined];
  const crumbs = [{ href: base, label: "Upskill" }, { label: course.title }];
  if (!view || assign === undefined) return <><OrgPageHead crumbs={crumbs} title={course.title} /><LoadError what="This course's progress" /></>;

  const now = new Date();
  const assigned = view.people.filter((p) => p.assigned);
  const details = sql ? await loadSdDetails(sql, member.companyId, assigned.map((p) => ({ email: p.email, assignedAt: p.assignedAt }))) : null;
  if (!details) return <><OrgPageHead crumbs={crumbs} title={course.title} /><LoadError what="This course's progress" /></>;
  const previewHref = seesCatalog(member) ? `${base}/courses/${course.slug}` : null;
  // An admin or lead who has the course too: this page is everyone's progress, so their own next step gets a button (user, 21 Dec).
  const myHref = mine ? nextStep(member.companySlug, mine).href : null;
  const assignBtn = (label?: string) => assign && <AssignCourseButton slug={member.companySlug} course={course.title} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} label={label} />;

  const head = (
    <OrgPageHead
      crumbs={crumbs}
      title={course.title}
      meta={<><span>{course.lessons.length} lessons · {course.modules.length} modules</span><span>About {Math.round(course.videoMinutes / 60 * 10) / 10} hours of video</span><span>Final: {course.finalMark}% to pass, {course.finalTries} tries</span></>}
      actions={
        <>
          {previewHref && <Link href={previewHref} className="inline-flex min-h-10 items-center gap-1.5 px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Preview course</Link>}
          {myHref && <Link href={myHref} className={BTN_SECONDARY}>Open my course <span aria-hidden="true">→</span></Link>}
          {assignBtn()}
        </>
      }
    />
  );

  if (!assigned.length) {
    return (
      <>
        {head}
        <EmptyPanel title="Nobody has this course yet" action={assignBtn("Assign it to your first people") || undefined}>
          Assign it to a few people, a team or everyone. Their progress shows here as they learn: lesson by lesson, and their final assessment.
        </EmptyPanel>
      </>
    );
  }

  const insight: InsightCourse = { unit: "lesson", total: view.totalLessons, final: { mark: course.finalMark, tries: course.finalTries } };
  const people: InsightPerson[] = assigned.flatMap((p) => {
    const detail = details.get(p.email);
    return detail ? [{ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt, detail }] : [];
  });
  const filter = PEOPLE_FILTERS.some((f) => f.key === one(sp.f)) ? (one(sp.f) as PeopleFilter) : "all";

  return (
    <>
      {head}
      <CourseInsights
        course={insight}
        people={people}
        now={now}
        showTeam={viewOf(member) === "company"}
        table={
          <UpskillPeople
            slug={member.companySlug}
            course={{ slug: course.slug, title: course.title, unit: "lesson", total: view.totalLessons, final: { mark: course.finalMark, tries: course.finalTries }, assessment: { label: "Final", attempts: "Final tries", mark: course.finalMark }, can: { remind: true, due: true } }}
            people={view.people.map((p) => ({ ...p, assessment: p.finalBest }))}
            now={now.toISOString()}
            canAssign={!!assign}
            canReset={isAdmin(member)}
            showTeam={viewOf(member) === "company"}
            assign={assign ? { people: assign.people, teams: assign.teams, canEveryone: assign.canEveryone } : null}
            initialFilter={filter}
            initialPerson={one(sp.person) ?? null}
          />
        }
      />
      {assign && assign.history.length > 0 && <div className="mt-10"><AssignmentHistory list={assign.history} /></div>}
      <p className="mt-8 border-t border-line/25 pt-4 text-sm text-muted">Only progress on courses your company assigned is shown. Personal course activity stays private.</p>
    </>
  );
}
