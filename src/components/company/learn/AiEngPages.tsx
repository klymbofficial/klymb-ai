import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { AI_ENG_DAYS, AI_ENG_SUMMARY, AI_ENG_TITLE, aiEngDay } from "@/data/ai-engineering/course";
import type { LibraryCourse } from "@/data/course-cards";
import { Badge, OrgPageHead } from "@/components/company/HiringParts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AssignCourseButton, UpskillPeople } from "@/components/company/UpskillPeople";
import { AiEngDayView } from "@/components/company/learn/AiEngDayView";
import { AiEngLearnerHome, DayOutline, GithubFlash, RepoPicker, aiEngDayHref } from "@/components/company/learn/AiEngCourse";
import { longDate } from "@/components/company/learn/LearnerParts";
import { todayIst } from "@/lib/company/learner-plan";
import { isAdmin, viewOf, type CompanyMember } from "@/lib/company/access";
import { loadAiEngPeople, myAiEngAssignment, watchedDays, watchedForPeople } from "@/lib/company/ai-eng-data";
import { dayProgress, type DayProgress } from "@/lib/company/ai-eng-progress";
import { loadAiEngDetails } from "@/lib/company/person-detail-data";
import { measure, type InsightCourse, type InsightPerson } from "@/lib/company/upskill-insights";
import { CourseInsights } from "@/components/company/UpskillInsights";
import { PEOPLE_FILTERS, type PeopleFilter, type PeopleRow } from "@/lib/company/upskill-view";
import type { DayStatusMap } from "@/lib/github/status";
import { assignContext } from "@/lib/company/upskill-assign";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";
import { githubConfigured, listInstallationRepos, type InstallationRepo } from "@/lib/github/app";
import { installLink } from "@/lib/github/connect";
import { currentLink, dayStatus, dayStatusForPeople } from "@/lib/github/links";
import { verifyInstallState } from "@/lib/github/state";

type Search = Record<string, string | string[] | undefined>;

/** Day → where it stands, from the person's GitHub checks and the videos they watched. */
function progressOf(status: DayStatusMap, watched: Record<number, string>): Record<number, DayProgress> {
  return Object.fromEntries(AI_ENG_DAYS.map((d) => [d.day, dayProgress(status[d.day], watched[d.day])]));
}
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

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

/** The repos to choose from after an install with several, only for the person the state names. */
export async function pickList(member: CompanyMember, sp: Search): Promise<{ repos: InstallationRepo[]; state: string; installation: number } | null> {
  if (one(sp.github) !== "pick" || !githubConfigured()) return null;
  const state = one(sp.state) ?? "";
  const installation = Number(one(sp.installation));
  const s = verifyInstallState(state, process.env.AUTH_SECRET);
  if (!s || s.companyId !== member.companyId || s.email !== member.email || !Number.isSafeInteger(installation)) return null;
  try {
    return { repos: await listInstallationRepos(installation), state, installation };
  } catch {
    return null;
  }
}

/** learning/ai-engineering-beginners: the learner's home, or the six-section admin view for whoever assigns (user, 14 Dec). */
export async function AiEngCoursePage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const base = `/org/${member.companySlug}/learning`;
  const sql = db();
  if (viewOf(member) === "self") {
    const crumbs = [{ href: base, label: "My Upskill" }, { label: AI_ENG_TITLE }];
    const mine = sql ? await myAiEngAssignment(sql, member) : undefined;
    if (mine === null) redirect(base);
    const [link, status, pick, watched, brand] = await Promise.all([currentLink(member.companyId, member.email, AI_ENGINEERING_COURSE), dayStatus(member.companyId, member.email, AI_ENGINEERING_COURSE), pickList(member, sp), sql ? watchedDays(sql, member.companyId, member.email) : null, getPublishedBrand(member)]);
    if (!mine || link === undefined || !status || !watched) return <><OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} /><LoadError what="Your course" /></>;
    return (
      <>
        <OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} meta={<AssignedMeta company={brand.name} required={mine.requirement === "required"} due={mine.dueOn} />} />
        <GithubFlash code={one(sp.github)} reason={one(sp.reason)} />
        {pick && <RepoPicker slug={member.companySlug} {...pick} />}
        <AiEngLearnerHome slug={member.companySlug} company={brand.name} link={link} installHref={installLink(member, AI_ENGINEERING_COURSE)} progress={progressOf(status, watched)} lastCheckAt={Object.values(status).map((s) => s.lastCheck.checkedAt).sort().at(-1) ?? null} />
      </>
    );
  }

  const crumbs = [{ href: base, label: "Upskill" }, { label: AI_ENG_TITLE }];
  const [people, assign] = sql ? await Promise.all([loadAiEngPeople(sql, member), assignContext(sql, member, AI_ENGINEERING_COURSE)]) : [null, undefined];
  if (!people || assign === undefined) return <><OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} /><LoadError what="This course's progress" /></>;
  const assigned = people.filter((p) => p.assigned);
  const details = sql ? await loadAiEngDetails(sql, member.companyId, assigned.map((p) => ({ email: p.email, assignedAt: p.assignedAt ? new Date(p.assignedAt).toISOString() : null }))) : null;
  if (!details) return <><OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} /><LoadError what="This course's progress" /></>;
  const assignBtn = (label?: string) => assign && <AssignCourseButton slug={member.companySlug} course={AI_ENG_TITLE} courseSlug={AI_ENGINEERING_COURSE} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} label={label} />;
  const now = new Date();
  const course: InsightCourse = { unit: "day", total: AI_ENG_DAYS.length, final: null };
  const insightPeople: InsightPerson[] = assigned.flatMap((p) => {
    const detail = details.get(p.email);
    return detail ? [{ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt ? new Date(p.assignedAt).toISOString() : null, detail }] : [];
  });
  const measured = new Map(insightPeople.map((p) => [p.email, measure(p, course, now)]));
  // The People table's rows, as System Design's (lessonsPassed counts days here).
  const rows: PeopleRow[] = people.map((p) => {
    const m = measured.get(p.email);
    return {
      email: p.email, name: p.name, teamName: p.teamName, assigned: p.assigned, ownAccess: false,
      requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt ? new Date(p.assignedAt).toISOString() : null,
      lessonsPassed: m?.done ?? 0, started: m?.started ?? false, finalBest: null, finalAttempts: 0,
      assessment: m?.firstTryRate ?? null, attempts: m?.failedChecks ?? 0,
      lastActive: m?.lastActive ? new Date(m.lastActive).toISOString() : null, lastReminder: null,
    };
  });

  return (
    <>
      <OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} meta={<><span>{AI_ENG_DAYS.length} {AI_ENG_DAYS.length === 1 ? "day" : "days"} out now</span><span>Self-paced · each day is checked from the person&apos;s GitHub repository</span></>} actions={
        <>
          <Link href={aiEngDayHref(member.companySlug, 1)} className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Preview course</Link>
          {assignBtn()}
        </>
      } />
      {assigned.length === 0 ? (
        <EmptyPanel title="Nobody has this course yet" action={assignBtn("Assign it to your first people") || undefined}>
          Assign it to a few people, a team or everyone. Each person connects their own GitHub repository, and a day is complete when the files they push pass its check. They go at their own pace; the videos are optional.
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
              course={{ slug: AI_ENGINEERING_COURSE, title: AI_ENG_TITLE, unit: "day", total: AI_ENG_DAYS.length, final: null, assessment: { label: "First-check passes", attempts: "Failed checks", mark: null }, can: { remind: false, due: false } }}
              people={rows}
              now={now.toISOString()}
              canAssign={!!assign}
              canReset={isAdmin(member)}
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

/** learning/ai-engineering-beginners/days/[day]: the reading, the task, and the check. */
export async function AiEngDayPage({ member, dayNo, sp }: { member: CompanyMember; dayNo: number; sp: Search }) {
  const day = aiEngDay(dayNo);
  if (!day) notFound();
  const base = `/org/${member.companySlug}/learning`;
  const sql = db();
  const mine = sql ? await myAiEngAssignment(sql, member) : undefined;
  // Anyone who assigns may read a day to preview it; the check is for people who have the course.
  const preview = mine === null && viewOf(member) !== "self";
  if (mine === null && !preview) redirect(base);
  const crumbs = [{ href: base, label: viewOf(member) === "self" ? "My Upskill" : "Upskill" }, { href: `${base}/${AI_ENGINEERING_COURSE}`, label: AI_ENG_TITLE }, { label: `Day ${day.day}` }];
  const head = <OrgPageHead crumbs={crumbs} title={day.title} meta={<><span>Day {day.day} of {AI_ENG_DAYS.length}</span><span>{day.minutes} min</span><span>Self-paced</span></>} />;
  const nextDay = AI_ENG_DAYS.find((d) => d.day > day.day);
  const nextHref = nextDay ? aiEngDayHref(member.companySlug, nextDay.day) : null;
  if (mine === undefined) return <>{head}<LoadError what="This day" /></>;
  if (preview) {
    const none = progressOf({}, {});
    return (
      <>
        {head}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <AiEngDayView slug={member.companySlug} day={day} progress={none[day.day]} lastCheck={null} repo={null} installHref={null} nextHref={nextHref} preview />
          <div className="lg:sticky lg:top-6"><DayOutline slug={member.companySlug} progress={none} current={day.day} /></div>
        </div>
      </>
    );
  }
  const [link, status, watched] = await Promise.all([currentLink(member.companyId, member.email, AI_ENGINEERING_COURSE), dayStatus(member.companyId, member.email, AI_ENGINEERING_COURSE), sql ? watchedDays(sql, member.companyId, member.email) : null]);
  if (link === undefined || !status || !watched) return <>{head}<LoadError what="This day" /></>;
  const all = progressOf(status, watched);
  return (
    <>
      {head}
      <GithubFlash code={one(sp.github)} reason={one(sp.reason)} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <AiEngDayView key={day.day} slug={member.companySlug} day={day} progress={all[day.day]} lastCheck={status[day.day]?.lastCheck ?? null} repo={link?.repoFullName ?? null} installHref={installLink(member, AI_ENGINEERING_COURSE)} nextHref={nextHref} />
        <div className="lg:sticky lg:top-6"><DayOutline slug={member.companySlug} progress={all} current={day.day} /></div>
      </div>
    </>
  );
}

/** The course as a library card. It is for companies only, so it is not in the B2C library's list. */
export const AI_ENG_CARD: LibraryCourse = {
  slug: AI_ENGINEERING_COURSE, name: AI_ENG_TITLE, kind: "Company course", summary: AI_ENG_SUMMARY,
  category: "AI", glyph: "AE", tint: "violet", roles: [], industries: ["any-industry"], open: true, free: false, href: null, card: null,
};

/** The course on the Upskill list, for whoever sees the company or a team. */
export async function AiEngAdminCard({ member, people: loaded }: { member: CompanyMember; people?: Awaited<ReturnType<typeof loadAiEngPeople>> }) {
  const sql = db();
  const people = loaded !== undefined ? loaded : sql ? await loadAiEngPeople(sql, member) : null;
  const href = `/org/${member.companySlug}/learning/${AI_ENGINEERING_COURSE}`;
  const assigned = people?.filter((p) => p.assigned) ?? [];
  const emails = assigned.map((p) => p.email);
  const [status, watched] = people && sql ? await Promise.all([dayStatusForPeople(member.companyId, emails, AI_ENGINEERING_COURSE), watchedForPeople(sql, member.companyId, emails)]) : [null, null];
  const progress = emails.map((e) => Object.values(progressOf(status?.[e] ?? {}, watched?.[e] ?? {})));
  const started = progress.filter((days) => days.some((d) => d.stage !== "not_started")).length;
  const done = progress.filter((days) => days.every((d) => d.complete)).length;
  return (
    <li>
      <LibraryCard
        course={AI_ENG_CARD}
        org={{
          href,
          cta: assigned.length ? "View progress" : "Preview course",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="text-muted">{AI_ENG_DAYS.length} {AI_ENG_DAYS.length === 1 ? "day" : "days"} out now · Self-paced, checked from GitHub</p>
              <p>
                {people === null ? "Progress couldn't be read just now." : assigned.length === 0 ? <span className="text-muted">Not assigned to anyone yet.</span> : <><strong className="tabular-nums">{assigned.length}</strong> assigned · <strong className="tabular-nums">{started}</strong> started · <strong className="tabular-nums">{done}</strong> finished every day so far</>}
              </p>
              {/* The whole card is one link, so this one sits above its cover. */}
              <Link href={`${href}/days/1`} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Preview course</Link>
            </div>
          ),
        }}
      />
    </li>
  );
}

/** The course on an employee's My Upskill, when the company gave it to them. Null when it didn't. */
export async function AiEngMyCard({ member }: { member: CompanyMember }) {
  const sql = db();
  const mine = sql ? await myAiEngAssignment(sql, member) : undefined;
  if (!mine) return null;
  const [status, watched] = await Promise.all([dayStatus(member.companyId, member.email, AI_ENGINEERING_COURSE), sql ? watchedDays(sql, member.companyId, member.email) : null]);
  const progress = progressOf(status ?? {}, watched ?? {});
  const next = AI_ENG_DAYS.find((d) => !progress[d.day].complete);
  const done = AI_ENG_DAYS.filter((d) => progress[d.day].complete).length;
  const href = `/org/${member.companySlug}/learning/${AI_ENGINEERING_COURSE}`;
  return (
    <li>
      <LibraryCard
        course={AI_ENG_CARD}
        org={{
          href: next ? `${href}/days/${next.day}` : href,
          cta: next ? `${progress[next.day].stage === "not_started" ? "Start" : "Continue"} Day ${next.day}` : "Open course",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted"><span>{mine.requirement === "required" ? "Required" : "Recommended"}</span>{mine.dueOn && <span>Due {when(mine.dueOn)}</span>}<span>{done} of {AI_ENG_DAYS.length} {AI_ENG_DAYS.length === 1 ? "day" : "days"} complete</span></p>
              <p><span className="text-muted">Next:</span> {next ? <span className="font-semibold">Day {next.day} · {next.title}</span> : "You're up to date. New days appear here."}</p>
              {/* The whole card is one link, so this one sits above its cover. */}
              {next && <Link href={href} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Course details</Link>}
            </div>
          ),
        }}
      />
    </li>
  );
}
