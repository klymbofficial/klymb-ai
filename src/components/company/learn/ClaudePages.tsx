import clsx from "clsx";
import Link from "next/link";
import { redirect } from "next/navigation";
import { openClaude } from "@/app/org/[slug]/(workspace)/learning/claude-actions";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { Badge, BTN_PRIMARY, BTN_SECONDARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { longDate } from "@/components/company/learn/LearnerParts";
import { ProgressMeter } from "@/components/company/OrgCharts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AttentionSection, OverviewSection } from "@/components/company/UpskillInsights";
import { AssignCourseButton, UpskillPeople } from "@/components/company/UpskillPeople";
import { libraryCourses } from "@/data/course-cards";
import { viewOf, type CompanyMember } from "@/lib/company/access";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { claudeSubmissions, OPEN_CLAUDE_DAYS } from "@/lib/company/claude-data";
import { todayIst } from "@/lib/company/learner-plan";
import { loadClaudeDetails } from "@/lib/company/person-detail-data";
import { loadTrustOpsPeople, myTrustOpsAssignment, type TrustOpsPerson } from "@/lib/company/trust-ops-data";
import { assignContext } from "@/lib/company/upskill-assign";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { measure, needsAttention, overview, type InsightCourse, type InsightPerson } from "@/lib/company/upskill-insights";
import { PEOPLE_FILTERS, type PeopleFilter, type PeopleRow } from "@/lib/company/upskill-view";
import { db } from "@/lib/db/client";

/**
 * The Claude AI Bootcamp in a company's workspace (user, 21 Dec). A company
 * assigns it and sees which days each person has submitted; the days
 * themselves are the bootcamp's own, at /learn/tracks/claude.
 */

const CARD = libraryCourses.find((c) => c.slug === CLAUDE_COURSE)!;
/** The library's card without its public ratings and learner counts. */
const ORG_CARD = { ...CARD, card: null };
const TITLE = CARD.name;
const TOTAL = OPEN_CLAUDE_DAYS.length;
const PUBLIC_PAGE = CARD.href!;

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const courseHref = (member: CompanyMember) => `/org/${member.companySlug}/learning/${CLAUDE_COURSE}`;

function OpenButton({ member, label, secondary }: { member: CompanyMember; label: string; secondary?: boolean }) {
  return (
    <form action={openClaude.bind(null, member.companySlug)}>
      <button type="submit" className={secondary ? BTN_SECONDARY : clsx(BTN_PRIMARY, "min-h-11 px-5")}>{label} <span aria-hidden="true">→</span></button>
    </form>
  );
}

/** learning/claude: the learner's own page, or everyone's progress for whoever sees the company or a team. */
export async function ClaudeCoursePage({ member, sp }: { member: CompanyMember; sp: Search }) {
  return viewOf(member) === "self" ? <LearnerPage member={member} sp={sp} /> : <AdminPage member={member} sp={sp} />;
}

const StartFailed = () => (
  <p role="alert" className="mb-4 rounded-md bg-error-tint px-4 py-3 text-sm font-semibold text-error">The bootcamp couldn&apos;t be opened just now. Try again in a minute.</p>
);

async function LearnerPage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const base = `/org/${member.companySlug}/learning`;
  const crumbs = [{ href: base, label: "My Upskill" }, { label: TITLE }];
  const sql = db();
  const [mine, days, brand] = await Promise.all([
    sql ? myTrustOpsAssignment(sql, member, CLAUDE_COURSE) : undefined,
    sql ? claudeSubmissions(sql, [member.email]) : null,
    getPublishedBrand(member),
  ]);
  if (mine === null) redirect(base);
  if (!mine || !days) return <><OrgPageHead crumbs={crumbs} title={TITLE} /><LoadError what="Your course" /></>;
  const done = new Map((days.get(member.email) ?? []).map((d) => [d.day, d.at]));
  const count = OPEN_CLAUDE_DAYS.filter((d) => done.has(d.day)).length;
  const next = OPEN_CLAUDE_DAYS.find((d) => !done.has(d.day));
  const overdue = !!next && !!mine.dueOn && mine.dueOn < todayIst(new Date());
  return (
    <>
      <OrgPageHead
        crumbs={crumbs}
        title={TITLE}
        meta={
          <>
            <span>Assigned by {brand.name}</span>
            <span className="inline-flex items-center gap-2">
              <Badge tone={mine.requirement === "required" ? "red" : "grey"}>{mine.requirement === "required" ? "Required" : "Recommended"}</Badge>
              {mine.dueOn ? <span>Due {longDate(mine.dueOn)}</span> : <span>No due date</span>}
              {overdue && <Badge tone="amber">Overdue</Badge>}
            </span>
          </>
        }
      />
      {one(sp.start) === "failed" && <StartFailed />}
      <section aria-label="Up next" className={clsx(PANEL, "flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center")}>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{next ? `Up next · Day ${next.day} of ${TOTAL}` : "You're up to date"}</p>
          <h2 className="mt-2 text-2xl font-bold text-balance">{next ? next.title : "Every day out so far is complete."}</h2>
          <p className="mt-1 mb-5 text-sm text-muted">{next ? "A short lesson, then one task you push to GitHub and share on LinkedIn." : "New days appear here as they come out."}</p>
          <OpenButton member={member} label={!next ? "Open the bootcamp" : count ? `Continue with day ${next.day}` : "Start the bootcamp"} />
        </div>
        <div className="w-full shrink-0 rounded-md bg-slate-50 p-4 lg:w-72">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold">Your progress</span>
            <span className="text-sm tabular-nums text-muted">{count} of {TOTAL} days</span>
          </div>
          <div className="mt-2"><ProgressMeter value={count} total={TOTAL} label="Days submitted" color={next ? "#83050b" : "#15803d"} /></div>
        </div>
      </section>
      <section aria-labelledby="days-title" className={clsx(PANEL, "mt-6 overflow-hidden")}>
        <h2 id="days-title" className="border-b border-line/25 px-4 py-3 font-bold">Days out now</h2>
        <ol>
          {OPEN_CLAUDE_DAYS.map((d) => (
            <li key={d.day} className="flex min-h-12 items-center gap-3 border-t border-line/20 px-4 py-2 text-sm first:border-t-0">
              <span className="mr-auto font-semibold">Day {d.day}. {d.title}</span>
              {done.has(d.day) ? <Badge tone="green">Complete</Badge> : <span className="text-muted">{d.day === next?.day ? "Up next" : "Opens in order"}</span>}
            </li>
          ))}
        </ol>
      </section>
      <p className="mt-8 border-t border-line/25 pt-4 text-sm text-muted">{brand.name} sees which days you&apos;ve submitted and when, including any you did before it was assigned. Your answers, links and notes aren&apos;t shown to them.</p>
    </>
  );
}

async function AdminPage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const crumbs = [{ href: `/org/${member.companySlug}/learning`, label: "Upskill" }, { label: TITLE }];
  const sql = db();
  const [people, assign] = sql ? await Promise.all([loadTrustOpsPeople(sql, member, CLAUDE_COURSE), assignContext(sql, member, CLAUDE_COURSE)]) : [null, undefined];
  const assigned = people?.filter((p) => p.assigned) ?? [];
  const details = sql && people ? await loadClaudeDetails(sql, assigned) : null;
  if (!people || !details || assign === undefined) return <><OrgPageHead crumbs={crumbs} title={TITLE} /><LoadError what="This course's progress" /></>;

  const now = new Date();
  const course: InsightCourse = { unit: "day", total: TOTAL, final: null };
  const insight: InsightPerson[] = assigned.map((p) => ({ ...p, detail: details.get(p.email)! }));
  const ms = insight.map((p) => measure(p, course, now));
  const measured = new Map(ms.map((m) => [m.person.email, m]));
  const attention = needsAttention(ms, course, now);
  const rows: PeopleRow[] = people.map((p) => {
    const m = measured.get(p.email);
    return { ...p, ownAccess: false, lessonsPassed: m?.done ?? 0, started: m?.started ?? false, finalBest: null, finalAttempts: 0, lastActive: m?.lastActive ?? null, lastReminder: null };
  });
  const assignBtn = (label?: string) => assign && <AssignCourseButton slug={member.companySlug} course={TITLE} courseSlug={CLAUDE_COURSE} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} label={label} />;

  return (
    <>
      <OrgPageHead
        crumbs={crumbs}
        title={TITLE}
        meta={<><span>{TOTAL} days out now</span><span>One task a day, submitted from GitHub and shared on LinkedIn</span></>}
        actions={
          <>
            <Link href={PUBLIC_PAGE} target="_blank" className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Preview course</Link>
            {assigned.some((p) => p.email === member.email) && <OpenButton member={member} label="Open my course" secondary />}
            {assignBtn()}
          </>
        }
      />
      {one(sp.start) === "failed" && <StartFailed />}
      {assigned.length === 0 ? (
        <EmptyPanel title="Nobody has this course yet" action={assignBtn("Assign it to your first people") || undefined}>
          Assign it to a few people, a team or everyone. They open it from My Upskill, and the days they submit show here.
        </EmptyPanel>
      ) : (
        <div className="flex flex-col gap-12">
          <OverviewSection course={course} o={overview(ms, course)} final={null} checks={null} />
          <AttentionSection course={course} items={attention.items} counts={attention.counts} />
          <section id="people" aria-labelledby="people-h" className="scroll-mt-6">
            <h2 id="people-h" className="mb-4 text-xl font-bold">Progress</h2>
            <UpskillPeople
              slug={member.companySlug}
              course={{ slug: CLAUDE_COURSE, title: TITLE, unit: "day", total: TOTAL, final: null, can: { remind: false, due: false }, removeNote: "You no longer see their progress. What they did is kept, and because the bootcamp is free they can still take it on their own." }}
              people={rows}
              now={now.toISOString()}
              canAssign={!!assign}
              canReset={false}
              showTeam={viewOf(member) === "company"}
              assign={assign ? { people: assign.people, teams: assign.teams, canEveryone: assign.canEveryone } : null}
              initialFilter={PEOPLE_FILTERS.some((f) => f.key === one(sp.f)) ? (one(sp.f) as PeopleFilter) : "all"}
              initialPerson={one(sp.person) ?? null}
            />
          </section>
        </div>
      )}
      <p className="mt-8 border-t border-line/25 pt-4 text-sm text-muted">You see which days each person has submitted and when, for people your company assigned. Their answers, links and notes stay private.</p>
    </>
  );
}

/** The bootcamp on the Upskill list, for whoever sees the company or a team. */
export async function ClaudeAdminCard({ member, people }: { member: CompanyMember; people: TrustOpsPerson[] | null }) {
  const sql = db();
  const emails = people?.filter((p) => p.assigned).map((p) => p.email) ?? [];
  const days = people && sql ? await claudeSubmissions(sql, emails) : null;
  const counts = emails.map((e) => (days?.get(e) ?? []).filter((d) => d.day <= TOTAL).length);
  return (
    <li>
      <LibraryCard
        course={ORG_CARD}
        org={{
          href: courseHref(member),
          cta: emails.length ? "View progress" : "View and assign",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="text-muted">{TOTAL} days out now</p>
              <p>{!days ? "Progress couldn't be read just now." : !emails.length ? <span className="text-muted">Not assigned to anyone yet.</span> : <><strong className="tabular-nums">{emails.length}</strong> assigned · <strong className="tabular-nums">{counts.filter((n) => n > 0).length}</strong> started · <strong className="tabular-nums">{counts.filter((n) => n >= TOTAL).length}</strong> finished every day so far</>}</p>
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
  if (!mine || !sql) return null;
  const done = new Set(((await claudeSubmissions(sql, [member.email]))?.get(member.email) ?? []).map((d) => d.day));
  const next = OPEN_CLAUDE_DAYS.find((d) => !done.has(d.day));
  return (
    <li>
      <LibraryCard
        course={ORG_CARD}
        org={{
          href: courseHref(member),
          cta: !next ? "Open course" : done.size ? `Continue Day ${next.day}` : "Start",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted"><span>{mine.requirement === "required" ? "Required" : "Recommended"}</span>{mine.dueOn && <span>Due {longDate(mine.dueOn)}</span>}<span>{OPEN_CLAUDE_DAYS.filter((d) => done.has(d.day)).length} of {TOTAL} days complete</span></p>
              <p><span className="text-muted">Next:</span> {next ? <span className="font-semibold">Day {next.day} · {next.title}</span> : "You're up to date. New days appear here."}</p>
            </div>
          ),
        }}
      />
    </li>
  );
}
