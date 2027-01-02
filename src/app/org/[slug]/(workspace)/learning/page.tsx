import type { Metadata } from "next";
import Link from "next/link";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { AI_ENG_CARD, AiEngAdminCard, AiEngMyCard } from "@/components/company/learn/AiEngPages";
import { AGENTIC, GENAI } from "@/data/genai-rag/catalog";
import { AGENTIC_CARD, GENAI_CARD, GenaiAdminCard, GenaiMyCard } from "@/components/company/learn/genai-rag/Dashboard";
import { TRUST_OPS_CARD, TrustOpsAdminCard, TrustOpsMyCard } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { loadTrustOpsPeople } from "@/lib/company/trust-ops-data";
import { ClaudeAdminCard, ClaudeMyCard } from "@/components/company/learn/ClaudePages";
import { MyCourseCard } from "@/components/company/learn/LearnerCourse";
import { MyPath, cardFor } from "@/components/company/learn/LearningPaths";
import { OrgPageHead } from "@/components/company/HiringParts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AssignCourseButton } from "@/components/company/UpskillPeople";
import type { LibraryCourse } from "@/data/course-cards";
import { GRANT_ONLY_COURSES } from "@/data/company-courses";
import { isAdmin, viewOf } from "@/lib/company/access";
import { seesCatalog } from "@/lib/company/catalog";
import { seesCustomCourses } from "@/lib/custom-course/access";
import { requireCompany } from "@/lib/company/auth";
import { loadProgress } from "@/lib/company/progress-data";
import { assignContext } from "@/lib/company/upskill-assign";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { loadLearner } from "@/lib/company/learner-data";
import { loadAiEngPeople } from "@/lib/company/ai-eng-data";
import { TRACKED, UNTRACKED, displayOf } from "@/lib/company/course-display";
import { loadCourseDisplay } from "@/lib/company/course-display-data";
import { loadPathTeams, teamPaths } from "@/lib/company/learning-paths-data";
import { AI_ENGINEERING_COURSE, CLAUDE_COURSE, SYSTEM_DESIGN, trackedCourse, type TrackedCourse } from "@/lib/company/upskill-course";
import { loadCourseView, type CoursePerson } from "@/lib/company/upskill-data";
import { attentionReason, isOverdue, learnerStatus } from "@/lib/company/upskill-view";
import { db } from "@/lib/db/client";

export const metadata: Metadata = { title: "Upskill", robots: { index: false, follow: false } };

const TITLES = { company: "Upskill", team: "Team Upskill", self: "My Upskill" } as const;

/** The B2C library's grid. Every row is as tall as the tallest card, so all cards match. */
const GRID = "grid auto-rows-fr gap-6 [grid-template-columns:repeat(auto-fill,minmax(max(280px,calc((100%-48px)/3)),1fr))]";

/**
 * Upskill (user, 26 Nov): for admins, company heads and team leads, the
 * courses Klymb tracks as cards, like the Assessments list, each with how
 * everyone is doing and who needs a nudge; a card opens the course's own page
 * (learning/[course]). Each sees their widest slice (company or team). The
 * cards are the B2C library's (user, 12 Dec), for every live course; only a
 * tracked one has progress, the others a preview, since nothing records it. An
 * employee sees the courses assigned to them on the same cards, and learns
 * them right here.
 *
 * A Klymb admin chooses, per company, which courses show here and which read
 * "Coming soon" (user, 14 Dec; lib/company/course-display). A course someone
 * is assigned always shows in Assigned, whatever the setting.
 *
 * An employee sees their department's learning path (user, 16 Dec;
 * lib/company/learning-paths) under their courses. Admins and leads don't:
 * the same courses are already in More courses (user, 16 Dec).
 */
export default async function LearningPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  const sql = db();
  const view = viewOf(member);

  // Everyone but an employee sees the course list (user, 26 Nov); an employee sees their own course.
  if (view !== "self") {
    const [course, assign, aiEngPeople, trustPeople, genaiPeople, agenticPeople, claudePeople, display] = sql
      ? await Promise.all([loadCourseView(sql, member), assignContext(sql, member), loadAiEngPeople(sql, member), loadTrustOpsPeople(sql, member), loadTrustOpsPeople(sql, member, GENAI), loadTrustOpsPeople(sql, member, AGENTIC), loadTrustOpsPeople(sql, member, CLAUDE_COURSE), loadCourseDisplay(sql, member.companyId)])
      : [null, undefined, null, null, null, null, null, {}];
    const shows = (slug: string) => displayOf(display, slug);
    const sdAssigned = !!course?.people.some((p) => p.assigned);
    const head = (
      <OrgPageHead
        title={TITLES[view]}
        meta={view === "team" ? "Klymb's courses, and how your team is doing on the ones assigned to them." : "Klymb's courses, and how your people are doing on the ones you've assigned."}
        actions={
          <>
            {seesCustomCourses(member) && <Link href={`/org/${member.companySlug}/learning/custom`} className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Custom courses</Link>}
            {seesCatalog(member) && <Link href={`/org/${member.companySlug}/learning/courses`} className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Browse catalog</Link>}
            {assign && (sdAssigned || shows(SYSTEM_DESIGN.slug) === "show") && <AssignCourseButton slug={member.companySlug} course={SYSTEM_DESIGN.title} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} tour="assign-course" />}
          </>
        }
      />
    );
    if (!course || assign === undefined) return <>{head}<LoadError what="Upskill activity" /></>;
    // Courses someone here is assigned get their own section above the rest (user, 14 Dec).
    const assigned = sdAssigned ? TRACKED : [];
    const unassigned = sdAssigned ? [] : TRACKED;
    const aiEngAssigned = !!aiEngPeople?.some((p) => p.assigned);
    // The rest, as the admin set them: shown ones first, then the ones coming soon; hidden ones not at all.
    const showTracked = unassigned.filter((c) => shows(c.slug) === "show");
    const showAiEng = !aiEngAssigned && shows(AI_ENGINEERING_COURSE) === "show";
    const trustAssigned = !!trustPeople?.some((p) => p.assigned);
    const agenticAssigned = !!agenticPeople?.some(p => p.assigned);
    const showAgentic = !agenticAssigned && shows(AGENTIC) === "show";
    const genaiAssigned = !!genaiPeople?.some(p => p.assigned);
    const claudeAssigned = !!claudePeople?.some((p) => p.assigned);
    const showClaude = !claudeAssigned && shows(CLAUDE_COURSE) === "show";
    const showGenai = !genaiAssigned && shows(GENAI) === "show";
    const showTrust = !trustAssigned && shows(TRUST_OPS_COURSE) === "show";
    // The courses Klymb gave this company in particular (the healthcare ones) lead the list (user, 16 Dec).
    // Claude has its own card, with Assign behind it.
    const others = UNTRACKED.filter((c) => c.slug !== CLAUDE_COURSE);
    const showRest = others.filter((c) => shows(c.slug) === "show");
    const showGranted = showRest.filter((c) => GRANT_ONLY_COURSES.includes(c.slug));
    const showOthers = showRest.filter((c) => !GRANT_ONLY_COURSES.includes(c.slug));
    const previewCard = (c: LibraryCourse) => (
      <li key={c.slug}>
        <LibraryCard course={c} org={cardFor(c, "show", member.companySlug)} />
      </li>
    );
    const soon: LibraryCourse[] = [...unassigned, ...(aiEngAssigned ? [] : [AI_ENG_CARD]), ...(trustAssigned ? [] : [TRUST_OPS_CARD]), ...(genaiAssigned ? [] : [GENAI_CARD]), ...(agenticAssigned ? [] : [AGENTIC_CARD]), ...UNTRACKED.filter((c) => c.slug !== CLAUDE_COURSE || !claudeAssigned)].filter((c) => shows(c.slug) === "soon");
    const anyCourse = showTracked.length + showRest.length + soon.length > 0 || showAiEng || showTrust || showGenai || showAgentic || showClaude;
    const trackedCard = (c: LibraryCourse) => {
      const tracked = trackedCourse(c.slug)!;
      return (
        <li key={c.slug}>
          <LibraryCard
            course={c}
            org={{
              href: `/org/${member.companySlug}/learning/${tracked.slug}`,
              cta: "View progress",
              extra: <CourseProgress slug={member.companySlug} course={tracked} people={course.people} total={course.totalLessons} now={new Date()} />,
            }}
          />
        </li>
      );
    };
    return (
      <>
        {head}
        {!course.people.length && (
          <div className="mb-4">
            <EmptyPanel title="Nobody here yet">
              {isAdmin(member) ? <>Add people first. <Link href={`/org/${member.companySlug}/teams`} className="font-semibold text-ink underline underline-offset-2">Go to Team</Link></> : "Your company's admin adds people and chooses who is on a team."}
            </EmptyPanel>
          </div>
        )}
        {assigned.length > 0 || aiEngAssigned || trustAssigned || genaiAssigned || agenticAssigned || claudeAssigned ? (
          <section aria-labelledby="assigned-title" className="mb-10">
            <h2 id="assigned-title" className="mb-4 text-lg font-semibold">Assigned</h2>
            <ul className={GRID}>
              {assigned.map(trackedCard)}
              {aiEngAssigned && <AiEngAdminCard member={member} people={aiEngPeople} />}
              {claudeAssigned && <ClaudeAdminCard member={member} people={claudePeople} />}
              {agenticAssigned && <GenaiAdminCard courseId={AGENTIC} member={member} people={agenticPeople} />}
              {genaiAssigned && <GenaiAdminCard courseId={GENAI} member={member} people={genaiPeople} />}
              {trustAssigned && <TrustOpsAdminCard member={member} people={trustPeople} />}
            </ul>
          </section>
        ) : anyCourse ? (
          <p className="mb-8 text-sm text-muted">Nothing assigned yet. Pick a course below and assign it.</p>
        ) : null}
        {anyCourse ? (
          <section aria-labelledby="more-title">
            <h2 id="more-title" className="mb-4 text-lg font-semibold">{assigned.length > 0 || aiEngAssigned || trustAssigned || genaiAssigned || agenticAssigned || claudeAssigned ? "More courses" : "Courses"}</h2>
            <ul className={GRID}>
              {showAgentic && <GenaiAdminCard courseId={AGENTIC} member={member} people={agenticPeople} />}
              {showGenai && <GenaiAdminCard courseId={GENAI} member={member} people={genaiPeople} />}
              {showTrust && <TrustOpsAdminCard member={member} people={trustPeople} />}
              {showGranted.map(previewCard)}
              {showTracked.map(trackedCard)}
              {showAiEng && <AiEngAdminCard member={member} people={aiEngPeople} />}
              {showClaude && <ClaudeAdminCard member={member} people={claudePeople} />}
              {showOthers.map(previewCard)}
              {soon.map((c) => (
                <li key={c.slug}>
                  <LibraryCard course={c} org={{ cta: "Coming soon" }} />
                </li>
              ))}
            </ul>
          </section>
        ) : assigned.length === 0 && !aiEngAssigned && !trustAssigned && !genaiAssigned && !agenticAssigned && !claudeAssigned ? (
          <EmptyPanel title="No courses yet">Klymb adds your company&apos;s courses here as they become ready.</EmptyPanel>
        ) : null}
        <p className="mt-8 border-t border-line/25 pt-4 text-sm text-muted">Only progress on courses your company assigned is shown; personal course activity stays private.</p>
      </>
    );
  }

  // An employee (user, 26 Nov): the courses assigned to them, each one tap from its next lesson, learned here in the workspace.
  const [me, brand, aiCard, trustCard, genaiCard, agenticCard, claudeCard, myTeam, display] = await Promise.all([
    sql ? loadLearner(sql, member) : Promise.resolve(undefined),
    getPublishedBrand(member),
    AiEngMyCard({ member }),
    TrustOpsMyCard({ member }),
    GenaiMyCard({ member, courseId: GENAI }),
    GenaiMyCard({ member, courseId: AGENTIC }),
    ClaudeMyCard({ member }),
    sql && member.teamId ? loadPathTeams(sql, member.companyId, member.teamId) : Promise.resolve(null),
    sql ? loadCourseDisplay(sql, member.companyId) : Promise.resolve({}),
  ]);
  const myPath = myTeam ? teamPaths(myTeam, display)[0] ?? null : null;
  const own = me === null && sql ? (await loadProgress(sql, member)) : null;
  const ownSeat = own?.status === "ok" && !!own.rows[0]?.ownAccess;
  return (
    <>
      <OrgPageHead title={TITLES[view]} meta="Courses your company has given you. Go at your own pace; your next lesson is always one click away." />
      {me === undefined && !aiCard && !trustCard && !genaiCard && !agenticCard && !claudeCard ? (
        <LoadError what="Your courses" />
      ) : me || aiCard || trustCard || genaiCard || agenticCard || claudeCard ? (
        <ul className={GRID}>{me && <MyCourseCard slug={member.companySlug} me={me} company={brand.name} />}{aiCard}{trustCard}{genaiCard}{agenticCard}{claudeCard}</ul>
      ) : (
        <EmptyPanel title="Nothing assigned yet">
          When {brand.name} gives you a course, it appears here with its due date, and you can start straight away.
          {ownSeat && <> You also have your own System Design seat: <Link href="/learn/system-design" className="font-semibold text-ink underline underline-offset-2">open it on Klymb.ai</Link>. What you do there stays private.</>}
        </EmptyPanel>
      )}
      {myPath && <MyPath path={myPath} slug={member.companySlug} />}
      <p className="mt-8 border-t border-line/25 pt-4 text-sm text-muted">Progress on courses your company assigned is shared with {brand.name}. Anything you learn on your own stays private.</p>
    </>
  );
}

/** How everyone is doing on a tracked course, inside its card: one bar, two averages, who needs a nudge. */
function CourseProgress({ slug, course, people, total, now }: { slug: string; course: TrackedCourse; people: CoursePerson[]; total: number; now: Date }) {
  const href = `/org/${slug}/learning/${course.slug}`;
  const assigned = people.filter((p) => p.assigned);
  const by = (s: string) => assigned.filter((p) => learnerStatus(p, total) === s).length;
  const done = by("completed");
  const going = by("in_progress");
  const share = (n: number) => (assigned.length ? (n / assigned.length) * 100 : 0);
  const avg = assigned.length ? Math.round(assigned.reduce((s, p) => s + (total ? p.lessonsPassed / total : 0), 0) / assigned.length * 100) : 0;
  const finals = assigned.filter((p) => p.finalBest !== null);
  const finalAvg = finals.length ? Math.round(finals.reduce((s, p) => s + p.finalBest!, 0) / finals.length) : null;
  const overdue = assigned.filter((p) => isOverdue(p, total, now)).length;
  const nudge = assigned.filter((p) => attentionReason(p, total, now)).length;
  // The whole card is one link, so the links in here sit above its cover.
  const above = "relative z-10";
  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
      {assigned.length === 0 ? (
        <p className="text-muted">Not assigned to anyone yet.</p>
      ) : (
        <>
          <p><strong className="tabular-nums">{assigned.length}</strong> assigned · <strong className="tabular-nums">{going}</strong> in progress · <strong className="tabular-nums">{done}</strong> completed</p>
          <div aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-[#e8e6e5]">
            <span className="h-full bg-[#15803d]" style={{ width: `${share(done)}%` }} />
            <span className="h-full bg-[#1f4fd1]" style={{ width: `${share(going)}%` }} />
          </div>
          <p className="text-muted">Average progress <strong className="text-ink tabular-nums">{avg}%</strong> · Final average <strong className="text-ink tabular-nums">{finalAvg === null ? "—" : `${finalAvg}%`}</strong></p>
        </>
      )}
      {nudge > 0 && (
        <Link href={`${href}#attention`} className={`${above} self-start rounded-full bg-[#fdf1e7] px-3 py-1 text-xs font-bold text-[#6b3300] hover:underline`}>
          {nudge} {nudge === 1 ? "person needs" : "people need"} a nudge{overdue ? ` · ${overdue} overdue` : ""}
        </Link>
      )}
      <p className="flex gap-x-5 font-semibold">
        <Link href={`${href}#people`} className={`${above} text-[#1f4fd1] hover:underline`}>People</Link>
        <Link href={`/org/${slug}/learning/courses/${course.slug}`} className={`${above} text-[#1f4fd1] hover:underline`}>Preview course</Link>
      </p>
    </div>
  );
}
