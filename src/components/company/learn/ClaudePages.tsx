import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { pickClaudeRepo } from "@/app/org/[slug]/(workspace)/learning/claude-actions";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { Badge, BTN_SECONDARY, OrgPageHead } from "@/components/company/HiringParts";
import { GithubFlash, RepoPicker } from "@/components/company/learn/AiEngCourse";
import { pickList } from "@/components/company/learn/AiEngPages";
import { ClaudeLearnerHome, ClaudeOutline, claudeDayHref, claudeHome, dayName } from "@/components/company/learn/ClaudeCourse";
import { ClaudeDayView, type ClaudeDayInfo } from "@/components/company/learn/ClaudeDayView";
import { longDate } from "@/components/company/learn/LearnerParts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { CourseInsights } from "@/components/company/UpskillInsights";
import { AssignCourseButton, UpskillPeople } from "@/components/company/UpskillPeople";
import { Markdown } from "@/components/ui/Markdown";
import { libraryCourses } from "@/data/course-cards";
import { CLAUDE_COMPANY_DAYS, CLAUDE_COUNTED_DAYS, CLAUDE_KIT, CLAUDE_UPCOMING, claudeCompanyDay, type ClaudeCompanyDay } from "@/data/claude-company/course";
import { viewOf, type CompanyMember } from "@/lib/company/access";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { claudeDone, claudeNext, claudeProgress } from "@/lib/company/claude-data";
import { todayIst } from "@/lib/company/learner-plan";
import { loadClaudeDetails } from "@/lib/company/person-detail-data";
import { loadTrustOpsPeople, myTrustOpsAssignment, type TrustOpsPerson } from "@/lib/company/trust-ops-data";
import { assignContext } from "@/lib/company/upskill-assign";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { measure, type InsightCourse, type InsightPerson } from "@/lib/company/upskill-insights";
import { PEOPLE_FILTERS, type PeopleFilter, type PeopleRow } from "@/lib/company/upskill-view";
import { db } from "@/lib/db/client";
import { installLink } from "@/lib/github/connect";
import { currentLink, dayStatus, dayStatusForPeople } from "@/lib/github/links";

/**
 * The Claude AI Bootcamp in a company's workspace (user, 21 Dec): learned
 * here, like System Design and AI Engineering, not on the learner app. Each
 * person connects a GitHub repository for their course folder; a day is
 * complete once a push passes its check. Day 0 is set-up and doesn't count.
 */

const CARD = libraryCourses.find((c) => c.slug === CLAUDE_COURSE)!;
/** The library's card without its public ratings and learner counts. */
const ORG_CARD = { ...CARD, card: null };
const TITLE = CARD.name;
const TOTAL = CLAUDE_COUNTED_DAYS.length;
const COURSE = { days: CLAUDE_COMPANY_DAYS, counted: TOTAL, upcoming: CLAUDE_UPCOMING };

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** "Assigned by Acme · Required · Due 20 Dec 2026", as on System Design. */
function AssignedMeta({ company, required, due }: { company: string; required: boolean; due: string | null }) {
  const overdue = !!due && due < todayIst(new Date());
  return (
    <>
      <span>Assigned by {company}</span>
      <span className="inline-flex items-center gap-2">
        <Badge tone={required ? "red" : "grey"}>{required ? "Required" : "Recommended"}</Badge>
        {due ? <span>Due {longDate(due)}</span> : <span>No due date</span>}
        {overdue && <Badge tone="amber">Overdue</Badge>}
      </span>
      <span>Self-paced</span>
    </>
  );
}

/** learning/claude: the learner's own course, or everyone's progress for whoever sees the company or a team. */
export async function ClaudeCoursePage({ member, sp }: { member: CompanyMember; sp: Search }) {
  return viewOf(member) === "self" ? <LearnerPage member={member} sp={sp} /> : <AdminPage member={member} sp={sp} />;
}

async function LearnerPage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const base = `/org/${member.companySlug}/learning`;
  const crumbs = [{ href: base, label: "My Upskill" }, { label: TITLE }];
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member, CLAUDE_COURSE) : undefined;
  if (mine === null) redirect(base);
  const [link, status, pick, brand] = await Promise.all([currentLink(member.companyId, member.email, CLAUDE_COURSE), dayStatus(member.companyId, member.email, CLAUDE_COURSE), pickList(member, sp), getPublishedBrand(member)]);
  if (!mine || link === undefined || !status) return <><OrgPageHead crumbs={crumbs} title={TITLE} /><LoadError what="Your course" /></>;
  return (
    <>
      <OrgPageHead crumbs={crumbs} title={TITLE} meta={<AssignedMeta company={brand.name} required={mine.requirement === "required"} due={mine.dueOn} />} />
      <GithubFlash code={one(sp.github)} reason={one(sp.reason)} />
      {pick && <RepoPicker slug={member.companySlug} {...pick} pick={pickClaudeRepo} />}
      <ClaudeLearnerHome slug={member.companySlug} company={brand.name} course={COURSE} link={link} installHref={installLink(member, CLAUDE_COURSE)} progress={claudeProgress(status)} lastCheckAt={Object.values(status).map((s) => s.lastCheck.checkedAt).sort().at(-1) ?? null} />
    </>
  );
}

async function AdminPage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const base = `/org/${member.companySlug}/learning`;
  const crumbs = [{ href: base, label: "Upskill" }, { label: TITLE }];
  const sql = db();
  const [people, assign] = sql ? await Promise.all([loadTrustOpsPeople(sql, member, CLAUDE_COURSE), assignContext(sql, member, CLAUDE_COURSE)]) : [null, undefined];
  const assigned = people?.filter((p) => p.assigned) ?? [];
  const details = sql && people ? await loadClaudeDetails(sql, member.companyId, assigned) : null;
  if (!people || !details || assign === undefined) return <><OrgPageHead crumbs={crumbs} title={TITLE} /><LoadError what="This course's progress" /></>;

  const now = new Date();
  const course: InsightCourse = { unit: "day", total: TOTAL, final: null };
  const insightPeople: InsightPerson[] = assigned.flatMap((p) => {
    const detail = details.get(p.email);
    return detail ? [{ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt, detail }] : [];
  });
  const measured = new Map(insightPeople.map((p) => [p.email, measure(p, course, now)]));
  // The People table's rows, as AI Engineering's (lessonsPassed counts days here).
  const rows: PeopleRow[] = people.map((p) => {
    const m = measured.get(p.email);
    return {
      email: p.email, name: p.name, teamName: p.teamName, assigned: p.assigned, ownAccess: false,
      requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt,
      lessonsPassed: m?.done ?? 0, started: m?.started ?? false, finalBest: null, finalAttempts: 0,
      assessment: m?.firstTryRate ?? null, attempts: m?.failedChecks ?? 0,
      lastActive: m?.lastActive ? new Date(m.lastActive).toISOString() : null, lastReminder: null,
    };
  });
  const assignBtn = (label?: string) => assign && <AssignCourseButton slug={member.companySlug} course={TITLE} courseSlug={CLAUDE_COURSE} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} label={label} />;
  // An admin or lead who has the course too gets their own next day (as on System Design).
  const mine = assigned.some((p) => p.email === member.email);
  const myNext = mine ? claudeNext(claudeProgress((await dayStatus(member.companyId, member.email, CLAUDE_COURSE)) ?? {})) : null;

  return (
    <>
      <OrgPageHead
        crumbs={crumbs}
        title={TITLE}
        meta={<><span>{TOTAL} days out now, plus set-up</span><span>Self-paced · each day is checked from the person&apos;s GitHub repository</span></>}
        actions={
          <>
            <Link href={claudeDayHref(member.companySlug, 0)} className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Preview course</Link>
            {mine && <Link href={claudeDayHref(member.companySlug, myNext?.day ?? 0)} className={BTN_SECONDARY}>Open my course <span aria-hidden="true">→</span></Link>}
            {assignBtn()}
          </>
        }
      />
      {assigned.length === 0 ? (
        <EmptyPanel title="Nobody has this course yet" action={assignBtn("Assign it to your first people") || undefined}>
          Assign it to a few people, a team or everyone. Each person sets up the starter kit and connects their own GitHub repository; a day is complete when the files they push pass its check. The videos are optional.
        </EmptyPanel>
      ) : (
        <CourseInsights
          course={course}
          people={insightPeople}
          now={now}
          showTeam={viewOf(member) === "company"}
          table={
            <UpskillPeople
              slug={member.companySlug}
              course={{ slug: CLAUDE_COURSE, title: TITLE, unit: "day", total: TOTAL, final: null, assessment: { label: "First-check passes", attempts: "Failed checks", mark: null }, can: { remind: false, due: false }, removeNote: "You no longer see their progress. What they did is kept, and because the bootcamp is free they can still take it on their own." }}
              people={rows}
              now={now.toISOString()}
              canAssign={!!assign}
              canReset={false}
              showTeam={viewOf(member) === "company"}
              assign={assign ? { people: assign.people, teams: assign.teams, canEveryone: assign.canEveryone } : null}
              initialFilter={PEOPLE_FILTERS.some((f) => f.key === one(sp.f)) ? (one(sp.f) as PeopleFilter) : "all"}
              initialPerson={one(sp.person) ?? null}
            />
          }
        />
      )}
      <p className="mt-8 border-t border-line/25 pt-4 text-sm text-muted">Klymb reads only the repository each person connects for this course, and only to check the day&apos;s files.</p>
    </>
  );
}

/** A day as the page needs it: no quiz, nothing else of the content. */
function dayInfo(d: ClaudeCompanyDay): ClaudeDayInfo {
  return {
    day: d.day,
    title: d.title,
    video: d.video,
    checks: d.rules.files.map((f) => ({ path: f.path, items: [...(f.contains ?? []), ...(f.lacks ?? [])].map((r) => r.label) })),
    downloads: d.day === 0 ? CLAUDE_KIT.map((k) => ({ label: k.label, href: `/api/claude-kit/${k.file}`, note: k.note, primary: k.primary })) : [],
  };
}

/** learning/claude/days/[day]: the video, the guide, and the GitHub check. */
export async function ClaudeDayPage({ member, dayNo, sp }: { member: CompanyMember; dayNo: number; sp: Search }) {
  const day = claudeCompanyDay(dayNo);
  if (!day) notFound();
  const base = `/org/${member.companySlug}/learning`;
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member, CLAUDE_COURSE) : undefined;
  // Anyone who assigns may read a day to preview it; the check is for people who have the course.
  const preview = mine === null && viewOf(member) !== "self";
  if (mine === null && !preview) redirect(base);
  const crumbs = [{ href: base, label: viewOf(member) === "self" ? "My Upskill" : "Upskill" }, { href: claudeHome(member.companySlug), label: TITLE }, { label: dayName(day.day) }];
  const head = <OrgPageHead crumbs={crumbs} title={day.title} meta={<><span>{day.day === 0 ? "Set-up · doesn't count towards progress" : `Day ${day.day} of ${TOTAL}`}</span><span>{day.minutes} min</span><span>Self-paced</span></>} />;
  if (mine === undefined) return <>{head}<LoadError what="This day" /></>;
  const nextDay = CLAUDE_COMPANY_DAYS.find((d) => d.day > day.day);
  const nextHref = nextDay ? claudeDayHref(member.companySlug, nextDay.day) : null;
  const guide = <Markdown text={day.brief} className="text-[15px] leading-relaxed text-ink/85" />;

  if (preview) {
    const none = claudeProgress({});
    return (
      <>
        {head}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <ClaudeDayView slug={member.companySlug} day={dayInfo(day)} guide={guide} progress={none[day.day]} lastCheck={null} repo={null} installHref={null} nextHref={nextHref} preview />
          <div className="lg:sticky lg:top-6"><ClaudeOutline slug={member.companySlug} course={COURSE} progress={none} current={day.day} /></div>
        </div>
      </>
    );
  }
  const [link, status] = await Promise.all([currentLink(member.companyId, member.email, CLAUDE_COURSE), dayStatus(member.companyId, member.email, CLAUDE_COURSE)]);
  if (link === undefined || !status) return <>{head}<LoadError what="This day" /></>;
  const all = claudeProgress(status);
  return (
    <>
      {head}
      <GithubFlash code={one(sp.github)} reason={one(sp.reason)} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <ClaudeDayView key={day.day} slug={member.companySlug} day={dayInfo(day)} guide={guide} progress={all[day.day]} lastCheck={status[day.day]?.lastCheck ?? null} repo={link?.repoFullName ?? null} installHref={installLink(member, CLAUDE_COURSE)} nextHref={nextHref} />
        <div className="lg:sticky lg:top-6"><ClaudeOutline slug={member.companySlug} course={COURSE} progress={all} current={day.day} /></div>
      </div>
    </>
  );
}

/** The bootcamp on the Upskill list, for whoever sees the company or a team. */
export async function ClaudeAdminCard({ member, people }: { member: CompanyMember; people: TrustOpsPerson[] | null }) {
  const emails = people?.filter((p) => p.assigned).map((p) => p.email) ?? [];
  const status = people ? await dayStatusForPeople(member.companyId, emails, CLAUDE_COURSE) : null;
  const progress = emails.map((e) => claudeProgress(status?.[e] ?? {}));
  const started = progress.filter((p) => Object.values(p).some((d) => d.stage !== "not_started")).length;
  const done = progress.filter((p) => claudeDone(p) >= TOTAL).length;
  const href = claudeHome(member.companySlug);
  return (
    <li>
      <LibraryCard
        course={ORG_CARD}
        org={{
          href,
          cta: emails.length ? "View progress" : "View and assign",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="text-muted">{TOTAL} days out now · Self-paced, checked from GitHub</p>
              <p>{!status ? "Progress couldn't be read just now." : !emails.length ? <span className="text-muted">Not assigned to anyone yet.</span> : <><strong className="tabular-nums">{emails.length}</strong> assigned · <strong className="tabular-nums">{started}</strong> started · <strong className="tabular-nums">{done}</strong> finished every day so far</>}</p>
              {/* The whole card is one link, so this one sits above its cover. */}
              <Link href={claudeDayHref(member.companySlug, 1)} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Preview course</Link>
            </div>
          ),
        }}
      />
    </li>
  );
}

/** The bootcamp on an employee's My Upskill, when the company gave it to them. Null when it didn't. */
export async function ClaudeMyCard({ member }: { member: CompanyMember }) {
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member, CLAUDE_COURSE) : undefined;
  if (!mine) return null;
  const progress = claudeProgress((await dayStatus(member.companyId, member.email, CLAUDE_COURSE)) ?? {});
  const next = claudeNext(progress);
  const done = claudeDone(progress);
  const href = claudeHome(member.companySlug);
  return (
    <li>
      <LibraryCard
        course={ORG_CARD}
        org={{
          href: next ? claudeDayHref(member.companySlug, next.day) : href,
          cta: !next ? "Open course" : next.day === 0 ? "Start set-up" : `${progress[next.day].stage === "not_started" ? "Start" : "Continue"} Day ${next.day}`,
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted"><span>{mine.requirement === "required" ? "Required" : "Recommended"}</span>{mine.dueOn && <span>Due {longDate(mine.dueOn)}</span>}<span>{done} of {TOTAL} days complete</span></p>
              <p><span className="text-muted">Next:</span> {next ? <span className="font-semibold">{dayName(next.day)} · {next.title}</span> : "You're up to date. New days appear here."}</p>
              {/* The whole card is one link, so this one sits above its cover. */}
              {next && <Link href={href} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Course details</Link>}
            </div>
          ),
        }}
      />
    </li>
  );
}
