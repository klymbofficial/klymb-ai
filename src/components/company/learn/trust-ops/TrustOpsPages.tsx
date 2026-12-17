import clsx from "clsx";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { Badge, BTN_PRIMARY, BTN_SECONDARY, OrgPageHead, PANEL, type Crumb } from "@/components/company/HiringParts";
import { ProgressMeter } from "@/components/company/OrgCharts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AssignCourseButton, UpskillPeople } from "@/components/company/UpskillPeople";
import { CourseInsights } from "@/components/company/UpskillInsights";
import { CERTIFICATE_PRINT_CSS, CertificateCard } from "@/components/company/learn/CertificateCard";
import { PrintButton } from "@/components/company/learn/PrintButton";
import { LabRunner } from "@/components/company/learn/trust-ops/LabRunner";
import { LabWorkbench } from "@/components/company/learn/trust-ops/LabWorkbench";
import { SAMPLE_WHERE } from "@/data/trust-ops/labs-1-6";
import { ModuleVideo } from "@/components/company/learn/trust-ops/ModuleParts";
import { CourseNav, CourseShell, type NavHere } from "@/components/company/learn/trust-ops/CourseNav";
import { LessonBlocks } from "@/components/company/learn/trust-ops/LessonBlocks";
import { QuizRunner } from "@/components/company/learn/trust-ops/QuizRunner";
import { ContinueLink, LessonReading } from "@/components/company/learn/trust-ops/Reading";
import { HowThisWorks, Walkthrough } from "@/components/company/learn/trust-ops/Walkthrough";
import { HOME_WALK, LESSON_WALK, MODULE_WALK, WALK } from "@/data/trust-ops/walkthroughs";
import { courseNext, courseProgress, passCompletes } from "@/lib/trust-ops/next-step";
import { longDate } from "@/components/company/learn/LearnerParts";
import type { LibraryCourse } from "@/data/course-cards";
import { assessment17A, assessmentForm } from "@/data/trust-ops/assessment-1-7";
import {
  ASSESSMENT_NO, FINAL_NO, TRUST_OPS_COURSE, TRUST_OPS_MODULES, TRUST_OPS_SUMMARY, TRUST_OPS_TITLE,
  certificateHref, courseStanding, lessonHref, labHref, labsOfModule, moduleHref, trustOpsLab, trustOpsModule, videoHref, posterHref,
  type CourseStanding, type ModuleStanding,
} from "@/data/trust-ops/course";
import { finalAssessment, FINAL_PASS, FINAL_TRIES } from "@/data/trust-ops/final";
import { lessonBySlug, lessonSlug, minutesFrom, readMinutes, readingOrder } from "@/data/trust-ops/lessons";
import type { Lab } from "@/data/trust-ops/types";
import { isAdmin, viewOf, type CompanyMember } from "@/lib/company/access";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { certificateId } from "@/lib/company/learner-data";
import { todayIst } from "@/lib/company/learner-plan";
import { loadLabDetails } from "@/lib/company/person-detail-data";
import { attemptsForPeople, loadTrustOpsPeople, myAttempts, mySteps, myTrustOpsAssignment, standings, type LabAttempt, type LabStanding, type ModuleStep } from "@/lib/company/trust-ops-data";
import { assignContext } from "@/lib/company/upskill-assign";
import { measure, type InsightCourse, type InsightPerson } from "@/lib/company/upskill-insights";
import { PEOPLE_FILTERS, type PeopleFilter, type PeopleRow } from "@/lib/company/upskill-view";
import { publicLab } from "@/lib/trust-ops/scoring";
import { db } from "@/lib/db/client";
import { courseHome, onClientLink, whereKey, type CourseWhere } from "@/lib/trust-ops/where";

/**
 * AI Content Integrity & Trust Operations in a company workspace (user,
 * 15 + 17 Dec), shaped like System Design: eight modules, each with its
 * video, notes, workbook, practice labs and a check; Module 1 also has its
 * assessment; then the final and the certificate. An employee who has the
 * course works through it; whoever assigns sees the same progress page as
 * the other Upskill courses, module by module, and can preview everything.
 */

type Search = Record<string, string | string[] | undefined>;
/** The course in this member's workspace. */
const orgAt = (member: CompanyMember): CourseWhere => ({ company: member.companySlug });
/** The breadcrumbs before the course's own: My Upskill for a learner, Upskill for whoever assigns. */
const orgTop = (member: CompanyMember): Crumb[] => [{ href: `/org/${member.companySlug}/learning`, label: viewOf(member) === "self" ? "My Upskill" : "Upskill" }];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const TOTAL = TRUST_OPS_MODULES.length;
const LINK = "font-semibold text-[#1f4fd1] hover:underline";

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

function ModuleBadge({ m }: { m: ModuleStanding }) {
  if (m.complete) return <Badge tone="green">Complete</Badge>;
  if (!m.open) return <Badge tone="grey">Locked</Badge>;
  if (m.checkTries || m.lastAt) return <Badge tone="amber">In progress</Badge>;
  return <Badge tone="grey">Not started</Badge>;
}

/** The eight modules, with where this person stands on each (none in a preview). */
export function ModuleList({ at, st }: { at: CourseWhere; st: CourseStanding | null }) {
  return (
    <ol className={clsx(PANEL, "divide-y divide-line/20")}>
      {TRUST_OPS_MODULES.map((m, i) => {
        const s = st?.modules[i];
        const locked = !!s && !s.open;
        return (
          <li key={m.no} data-walk={i === 0 ? "home-modules" : undefined} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- a private video thumbnail */}
            <img src={posterHref(at, m.no)} alt="" loading="lazy" className={clsx("hidden aspect-video w-32 shrink-0 rounded border border-line/30 object-cover sm:block", locked && "opacity-50 grayscale")} />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Module {m.no} · {m.videoMinutes} min video · {readingOrder(m.no).length - 1} lessons{labsOfModule(m.no).length ? ` · ${labsOfModule(m.no).length} optional ${labsOfModule(m.no).length === 1 ? "lab" : "labs"}` : ""}</p>
              {locked ? <p className="font-semibold text-muted">{m.title}</p> : <Link href={moduleHref(at, m.no)} className="font-semibold hover:underline">{m.title}</Link>}
              <p className="mt-0.5 text-sm text-muted">{m.subtitle}</p>
            </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {s && <ModuleBadge m={s} />}
              {!locked && <Link href={moduleHref(at, m.no)} className={clsx(LINK, "text-sm")}>{!s ? "Preview" : s.complete ? "Review" : s.lastAt ? "Continue" : "Start"}</Link>}
            </div>
          </li>
        );
      })}
      <li data-walk="home-final" className="flex flex-col gap-2 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-muted">After all eight modules</p>
          <p className="font-semibold">Final assessment and certificate</p>
          <p className="mt-0.5 text-sm text-muted">{finalAssessment.sections[0].tasks.length} questions · {FINAL_PASS}% to pass · {FINAL_TRIES} tries</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {!st ? <Link href={labHref(at, finalAssessment)} className={clsx(LINK, "text-sm")}>Preview</Link>
            : st.final.passedAt ? <><Badge tone="green">Passed · {st.final.best}%</Badge><Link href={certificateHref(at)} className={clsx(LINK, "text-sm")}>Certificate</Link></>
            : st.final.open ? (st.final.left ? <Link href={labHref(at, finalAssessment)} className={clsx(LINK, "text-sm")}>{st.final.tries ? "Try again" : "Take the final"}</Link> : <Badge tone="red">No tries left</Badge>)
            : <Badge tone="grey">Locked</Badge>}
        </div>
      </li>
    </ol>
  );
}

function LearnerHome({ at, st, attempts, steps, locked }: { at: CourseWhere; st: CourseStanding; attempts: LabAttempt[]; steps: ModuleStep[]; locked?: string }) {
  const sl = standings(attempts);
  const next = courseNext(at, st, sl, steps, longDate);
  const progress = courseProgress(st, sl, steps);
  const lockedNote = !locked ? null
    : locked === "final" ? "The final assessment opens once all eight modules are complete."
    : locked === "certificate" ? "Your certificate appears once you pass the final assessment."
    : /^[2-8]$/.test(locked) ? `Module ${locked} opens once Module ${Number(locked) - 1} is complete.` : null;
  return (
    <div className="flex flex-col gap-6">
      {lockedNote && (
        <p role="status" className="rounded-md border border-[#f3d9bf] bg-[#fdf8f2] px-4 py-3 text-sm text-[#6b3300]">
          <strong>Not open yet.</strong> {lockedNote}{next.module ? ` Pick up where you left off: Module ${next.module}.` : ""}
        </p>
      )}
      <section aria-label="Up next" className={clsx(PANEL, "flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center")}>
        <div data-walk="home-next" className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{next.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-bold text-balance">{next.title}</h2>
          <p className="mt-1 text-sm text-muted">{next.meta}</p>
          {next.href && next.label && (next.module
            ? <ContinueLink company={whereKey(at)} module={next.module} reading={next.reading} fallback={{ label: next.label, href: next.href }} className={clsx(BTN_PRIMARY, "mt-5 min-h-11 px-5")} />
            : <Link href={next.href} className={clsx(BTN_PRIMARY, "mt-5 min-h-11 px-5")}>{next.label} <span aria-hidden="true">→</span></Link>)}
        </div>
        <div data-walk="home-progress" className="w-full shrink-0 rounded-md bg-slate-50 p-4 lg:w-72">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold">Your progress</span>
            <span className="text-sm font-bold tabular-nums">{progress.percent}%</span>
          </div>
          <div className="mt-2"><ProgressMeter value={progress.percent} total={100} label="Course complete" color={progress.percent === 100 ? "#15803d" : "#83050b"} /></div>
          <p className="mt-2 flex justify-between gap-3 text-xs text-muted"><span>{st.done} of {TOTAL} modules complete</span>{progress.left && <span>{progress.left} left</span>}</p>
          <p className="mt-3 text-xs text-muted">Each module: watch the video, read the lessons, then pass its short check to open the next one. Labs are optional practice.</p>
        </div>
      </section>
      <ModuleList at={at} st={st} />
    </div>
  );
}

/** learning/content-integrity: the learner's course, or the progress page for whoever assigns. */
export async function TrustOpsCoursePage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const base = `/org/${member.companySlug}/learning`;
  const sql = db();
  if (viewOf(member) === "self") {
    const crumbs = [{ href: base, label: "My Upskill" }, { label: TRUST_OPS_TITLE }];
    const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
    if (mine === null) redirect(base);
    const [attempts, steps, brand] = await Promise.all([sql ? myAttempts(sql, member) : null, sql ? mySteps(sql, member) : null, getPublishedBrand(member)]);
    if (!mine || !attempts || !steps) return <><OrgPageHead crumbs={crumbs} title={TRUST_OPS_TITLE} /><LoadError what="Your course" /></>;
    return (
      <>
        <OrgPageHead crumbs={crumbs} title={TRUST_OPS_TITLE} meta={<AssignedMeta company={brand.name} required={mine.requirement === "required"} due={mine.dueOn} />} actions={<HowThisWorks id={WALK.home} />} />
        <LearnerHome at={orgAt(member)} st={courseStanding(attempts)} attempts={attempts} steps={steps} locked={one(sp.locked)} />
        <Walkthrough id={WALK.home} steps={HOME_WALK} autoStart />
      </>
    );
  }

  const crumbs = [{ href: base, label: "Upskill" }, { label: TRUST_OPS_TITLE }];
  const [people, assign] = sql ? await Promise.all([loadTrustOpsPeople(sql, member), assignContext(sql, member, TRUST_OPS_COURSE)]) : [null, undefined];
  if (!people || assign === undefined) return <><OrgPageHead crumbs={crumbs} title={TRUST_OPS_TITLE} /><LoadError what="This course's progress" /></>;
  const assigned = people.filter((p) => p.assigned);
  const details = sql ? await loadLabDetails(sql, member.companyId, assigned.map((p) => ({ email: p.email, assignedAt: p.assignedAt }))) : null;
  if (!details) return <><OrgPageHead crumbs={crumbs} title={TRUST_OPS_TITLE} /><LoadError what="This course's progress" /></>;
  const assignBtn = (label?: string) => assign && <AssignCourseButton slug={member.companySlug} course={TRUST_OPS_TITLE} courseSlug={TRUST_OPS_COURSE} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} label={label} />;
  const now = new Date();
  const final = { mark: FINAL_PASS, tries: FINAL_TRIES };
  const course: InsightCourse = { unit: "module", total: TOTAL, final };
  const insightPeople: InsightPerson[] = assigned.flatMap((p) => {
    const detail = details.get(p.email);
    return detail ? [{ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt, detail }] : [];
  });
  const measured = new Map(insightPeople.map((p) => [p.email, { m: measure(p, course, now), d: p.detail }]));
  const rows: PeopleRow[] = people.map((p) => {
    const x = measured.get(p.email);
    return {
      email: p.email, name: p.name, teamName: p.teamName, assigned: p.assigned, ownAccess: false,
      requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt,
      lessonsPassed: x?.m.done ?? 0, started: x?.m.started ?? false, finalBest: x?.m.finalBest ?? null, finalAttempts: x?.m.finalTries ?? 0,
      lastActive: x?.m.lastActive ? new Date(x.m.lastActive).toISOString() : null, lastReminder: null,
    };
  });

  return (
    <>
      <OrgPageHead
        crumbs={crumbs}
        title={TRUST_OPS_TITLE}
        meta={<><span>{TOTAL} modules · {TRUST_OPS_MODULES.reduce((s, m) => s + m.videoMinutes, 0)} min of video · final and certificate</span><span>Self-paced · every check and attempt recorded</span></>}
        actions={<><Link href={moduleHref(orgAt(member), 1)} className="inline-flex min-h-10 items-center gap-1.5 px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Preview the course</Link>{assignBtn()}</>}
      />
      {assigned.length === 0 ? (
        <>
          <EmptyPanel title="Nobody has this course yet" action={assignBtn("Assign it to your first people") || undefined}>
            Assign it to a few people, a team or everyone. They work through eight modules, each closed by a short check, then take the final for their certificate. Every attempt shows here.
          </EmptyPanel>
          <h2 className="mb-4 mt-10 text-lg font-semibold">What&apos;s in it</h2>
          <ModuleList at={orgAt(member)} st={null} />
        </>
      ) : (
        <CourseInsights
          course={course}
          people={insightPeople}
          now={now}
          showTeam={viewOf(member) === "company"}
          table={
            <UpskillPeople
              slug={member.companySlug}
              course={{ slug: TRUST_OPS_COURSE, title: TRUST_OPS_TITLE, unit: "module", total: TOTAL, final, can: { remind: false, due: false } }}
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
    </>
  );
}

/** Who is looking, and what they may open: a learner's standing, or a preview for whoever assigns. Redirects anyone else. */
export type Access = { preview: true; st: null; attempts: LabAttempt[]; steps: ModuleStep[] } | { preview: false; st: CourseStanding; attempts: LabAttempt[]; steps: ModuleStep[] };
/** A preview: everything open, nothing recorded (an admin's preview, or the private preview link). */
export const PREVIEW: Access = { preview: true, st: null, attempts: [], steps: [] };
async function access(member: CompanyMember): Promise<Access | null> {
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
  if (mine === null) {
    if (viewOf(member) === "self") redirect(`/org/${member.companySlug}/learning`);
    return PREVIEW;
  }
  const [attempts, steps] = mine && sql ? await Promise.all([myAttempts(sql, member), mySteps(sql, member)]) : [null, null];
  return attempts && steps ? { preview: false, st: courseStanding(attempts), attempts, steps } : null;
}

function Tick({ done, preview }: { done: boolean; preview: boolean }) {
  if (preview) return <span aria-hidden="true" className="mt-0.5 size-5 shrink-0 rounded-full border-2 border-line/50" />;
  return done
    ? <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#15803d] text-xs font-bold text-white"><span aria-hidden="true">✓</span><span className="sr-only">Done</span></span>
    : <span className="mt-0.5 size-5 shrink-0 rounded-full border-2 border-line/60"><span className="sr-only">To do</span></span>;
}

/** The course sidebar for this person: where they stand, what they passed, which videos they watched. */
function navFor(at: CourseWhere, a: Access, here: NavHere) {
  const sl = standings(a.attempts);
  return (
    <CourseNav
      at={at}
      st={a.st}
      passed={(n) => !!sl[n]?.passedAt}
      watched={(m) => a.steps.some((x) => x.module === m && x.step === "video")}
      here={here}
    />
  );
}

/**
 * learning/content-integrity/modules/[module]: the module's video, and Next
 * to its first lesson (user, 17 Dec: nothing else below the video; Next
 * follows the course contents in order, whether or not the module is done).
 */
export async function TrustOpsModulePage({ member, no }: { member: CompanyMember; no: number }) {
  if (!trustOpsModule(no)) notFound();
  return <ModuleView at={orgAt(member)} top={orgTop(member)} a={await access(member)} no={no} />;
}

/** One module's page, wherever the course is shown: `top` is the breadcrumbs before the course's, `a` who is looking (null if that couldn't be read). */
export function ModuleView({ at, top, a, no }: { at: CourseWhere; top: Crumb[]; a: Access | null; no: number }) {
  const m = trustOpsModule(no);
  if (!m) notFound();
  const home = courseHome(at);
  const crumbs = [...top, { href: home, label: TRUST_OPS_TITLE }, { label: `Module ${m.no}` }];
  if (!a) return <><OrgPageHead crumbs={crumbs} title={m.title} /><LoadError what="This module" /></>;
  const ms = a.st?.modules[no - 1];
  if (ms && !ms.open) redirect(`${home}?locked=${no}`);
  const prevModule = trustOpsModule(no - 1);
  const nextModule = trustOpsModule(no + 1);
  const watched = a.steps.some((x) => x.module === no && x.step === "video");
  const firstLesson = readingOrder(no)[0];
  const next = firstLesson ? { label: `Next: ${firstLesson.no} ${firstLesson.title}`, href: lessonHref(at, no, lessonSlug(firstLesson)) } : null;

  return (
    <>
      <OrgPageHead
        crumbs={crumbs}
        title={`Module ${m.no} · ${m.title}`}
        meta={<><span>{m.subtitle}</span><span>{m.duration}</span>{ms && <ModuleBadge m={ms} />}</>}
        actions={<HowThisWorks id={WALK.module} />}
      />
      <Walkthrough id={WALK.module} steps={MODULE_WALK} autoStart />
      <CourseShell nav={navFor(at, a, { module: no, page: "overview" })}>
        {a.preview && <p className="mb-5 rounded-md bg-[#e3ecfb] p-3 text-sm text-[#163d7a]">Preview: you see the module as your people will. Checks and labs are scored for you, {onClientLink(at) ? "and nothing goes on anyone's learner record." : "but nothing is recorded."}</p>}
        {ms?.complete && <p className="mb-5 rounded-md bg-[#e7f6ec] p-3 text-sm text-[#14532d]">Module complete. {nextModule ? `Module ${nextModule.no} is open.` : "The final assessment is open."}</p>}
        <div className="flex min-w-0 flex-col gap-6">
          <section id="video" data-walk="module-video" aria-labelledby="video-h" className={clsx(PANEL, "scroll-mt-4 overflow-hidden")}>
            <h2 id="video-h" className="flex items-center gap-2 border-b border-line/25 px-5 py-3 text-sm font-bold"><Tick done={watched} preview={a.preview} />Watch the video <span className="font-normal text-muted">· {m.videoMinutes} min</span></h2>
            <ModuleVideo at={at} module={no} src={videoHref(at, no)} poster={posterHref(at, no)} title={`Module ${m.no} video: ${m.title}`} done={watched} record={!a.preview} next={next} />
          </section>

          <nav aria-label="Module" className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {prevModule
              ? <Link href={moduleHref(at, prevModule.no)} className={clsx(BTN_SECONDARY, "justify-start")}><span aria-hidden="true">←</span> Module {prevModule.no}</Link>
              : <Link href={home} className={clsx(BTN_SECONDARY, "justify-start")}><span aria-hidden="true">←</span> Course home</Link>}
            {next && <Link data-walk="module-next" href={next.href} className={clsx(BTN_PRIMARY, "min-h-11")}>{next.label} <span aria-hidden="true">→</span></Link>}
          </nav>
        </div>
      </CourseShell>
    </>
  );
}

/** What a lesson leads to: its lab (1.6 → Lab 1.6), or the module's required test for the "assessment" lessons. */
function lessonActivity(at: CourseWhere, module: number, lesson: { no: string; title: string }): { title: string; href: string; required: boolean } | null {
  const lab = trustOpsLab(lesson.no.replace(".", "-"));
  if (lab && lab.no === lesson.no && (lab.kind ?? "lab") === "lab") return { title: `Lab ${lab.no} · ${lab.title}`, href: labHref(at, lab), required: false };
  if (lesson.no === ASSESSMENT_NO) return { title: "Module 1 assessment", href: labHref(at, assessment17A), required: true };
  if (/assessment/i.test(lesson.title)) { const m = trustOpsModule(module)!; return { title: m.check.title, href: labHref(at, m.check), required: true }; }
  return null;
}

/** learning/content-integrity/modules/[module]/lessons/[lesson]: one lesson of the workbook, read in the page. */
export async function TrustOpsLessonPage({ member, no, lessonSlugParam }: { member: CompanyMember; no: number; lessonSlugParam: string }) {
  if (!trustOpsModule(no) || !lessonBySlug(no, lessonSlugParam)) notFound();
  return <LessonView at={orgAt(member)} top={orgTop(member)} a={await access(member)} no={no} lessonSlugParam={lessonSlugParam} />;
}

/** One lesson's page, wherever the course is shown (see ModuleView). */
export function LessonView({ at, top, a, no, lessonSlugParam }: { at: CourseWhere; top: Crumb[]; a: Access | null; no: number; lessonSlugParam: string }) {
  const m = trustOpsModule(no);
  const lesson = m ? lessonBySlug(no, lessonSlugParam) : null;
  if (!m || !lesson) notFound();
  const home = courseHome(at);
  const isSummary = lesson.no.endsWith(".S");
  const crumbs = [...top, { href: home, label: TRUST_OPS_TITLE }, { href: moduleHref(at, no), label: `Module ${no}` }, { label: isSummary ? "Summary" : lesson.no }];
  if (!a) return <><OrgPageHead crumbs={crumbs} title={lesson.title} /><LoadError what="This lesson" /></>;
  const ms = a.st?.modules[no - 1];
  if (ms && !ms.open) redirect(`${home}?locked=${no}`);

  const order = readingOrder(no);
  const pos = order.findIndex((l) => l.no === lesson.no);
  const prev = order[pos - 1];
  const nextLesson = order[pos + 1];
  const activity = lessonActivity(at, no, lesson);
  const sl = standings(a.attempts);
  const firstRequired = no === 1 && !sl[ASSESSMENT_NO]?.passedAt ? { title: "Module 1 assessment", href: labHref(at, assessment17A) } : { title: m.check.title, href: labHref(at, m.check) };
  const next = nextLesson
    ? { label: `Next: ${nextLesson.no.endsWith(".S") ? nextLesson.title : `${nextLesson.no} ${nextLesson.title}`}`, href: lessonHref(at, no, lessonSlug(nextLesson)) }
    : { label: ms?.complete ? (trustOpsModule(no + 1) ? `Start Module ${no + 1}` : "On to the final") : `Take the ${firstRequired.title}`, href: ms?.complete ? (trustOpsModule(no + 1) ? moduleHref(at, no + 1) : labHref(at, finalAssessment)) : firstRequired.href };

  return (
    <>
      <OrgPageHead
        crumbs={crumbs}
        title={isSummary ? `Module ${no} · Summary and quick reference` : `${lesson.no} · ${lesson.title}`}
        meta={
          <span data-walk="lesson-progress" className="flex flex-wrap gap-x-4 gap-y-1">
            <span>Module {no} · {m.title}</span>
            {!isSummary && <span>Lesson {pos + 1} of {order.length - (order.at(-1)?.no.endsWith(".S") ? 1 : 0)}</span>}
            <span>{readMinutes(lesson)} min read</span>
            {nextLesson && <span>Then {minutesFrom(no, nextLesson.no)} min more in this module</span>}
          </span>
        }
        actions={<HowThisWorks id={WALK.lesson} />}
      />
      <LessonReading company={whereKey(at)} last={{ module: no, slug: lessonSlug(lesson), no: lesson.no, title: lesson.title, href: lessonHref(at, no, lessonSlug(lesson)) }} />
      <Walkthrough id={WALK.lesson} steps={LESSON_WALK} autoStart />
      <CourseShell nav={navFor(at, a, { module: no, page: "lesson", key: lessonSlug(lesson) })}>
        <article data-lesson-body="" className={clsx(PANEL, "mx-auto max-w-3xl p-5 sm:p-8")}>
          <LessonBlocks blocks={lesson.blocks} />
          {!nextLesson && !ms?.complete && (
            <div role="status" className="mt-8 rounded-lg border-2 border-[#bfe5cc] bg-[#e7f6ec] p-4 text-[#14532d]">
              <p className="font-bold">That&rsquo;s all the reading for Module {no} ✓</p>
              <p className="mt-1 text-sm">{no === 1 ? "To finish Module 1, pass the Module 1 assessment (timed, 25 min) and the Module 1 check (6 of 8 right). You can try both as often as you need." : `To finish the module, pass the ${m.check.title}: 6 of 8 right, and you can try as often as you need.`}</p>
            </div>
          )}
          {activity && (
            <div data-walk="lesson-activity" className="mt-8 flex flex-col gap-3 rounded-lg border-2 border-red-strong/20 bg-red-tint/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{activity.required ? "Required" : "Optional practice"}</p>
                <p className="font-semibold">{activity.title}</p>
                <p className="text-sm text-muted">{activity.required ? "Passing it completes this module." : "Practise what this lesson covers, on real samples. Not needed to finish the module."}</p>
              </div>
              <Link href={activity.href} className={clsx(activity.required ? BTN_PRIMARY : BTN_SECONDARY, "shrink-0")}>{activity.required ? "Start" : "Open the lab"} <span aria-hidden="true">→</span></Link>
            </div>
          )}
        </article>
        <nav aria-label="Lessons" className="mx-auto mt-6 flex max-w-3xl flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {prev
            ? <Link href={lessonHref(at, no, lessonSlug(prev))} className={clsx(BTN_SECONDARY, "justify-start")}><span aria-hidden="true">←</span> {prev.no.endsWith(".S") ? "Summary" : prev.no}</Link>
            : <Link href={moduleHref(at, no)} className={clsx(BTN_SECONDARY, "justify-start")}><span aria-hidden="true">←</span> Module {no} overview</Link>}
          {!a.preview || nextLesson ? <Link data-walk="lesson-next" href={next.href} className={clsx(BTN_PRIMARY, "min-h-11")}>{next.label} <span aria-hidden="true">→</span></Link> : <Link href={labHref(at, m.check)} className={clsx(BTN_PRIMARY, "min-h-11")}>Preview the {m.check.title} <span aria-hidden="true">→</span></Link>}
        </nav>
      </CourseShell>
    </>
  );
}

/**
 * Where to go after passing. A required test sends on to whatever the module
 * still needs (Module 1 needs its check and its assessment), then the next
 * module; the final, to the certificate; a practice lab, back to its module.
 */
function nextAfter(at: CourseWhere, lab: Lab, passed: (no: string) => boolean): { href: string; label: string } {
  if (lab.kind === "final") return { href: certificateHref(at), label: "View your certificate" };
  if (lab.kind === "check" || lab.kind === "assessment") {
    const other = lab.kind === "check" && lab.module === 1 ? { no: ASSESSMENT_NO, lab: assessment17A as Lab } : lab.kind === "assessment" ? { no: `check-1`, lab: trustOpsModule(1)!.check } : null;
    if (other && !passed(other.no)) return { href: labHref(at, other.lab), label: `Now the ${other.lab.title}` };
    if (trustOpsModule(lab.module + 1)) return { href: moduleHref(at, lab.module + 1), label: `Start Module ${lab.module + 1}` };
    return { href: labHref(at, finalAssessment), label: "On to the final" };
  }
  return { href: moduleHref(at, lab.module), label: `Back to Module ${lab.module}` };
}

/** learning/content-integrity/labs/[lab]: a lab, a module check, the assessment or the final. */
export async function TrustOpsLabPage({ member, labSlug }: { member: CompanyMember; labSlug: string }) {
  if (!trustOpsLab(labSlug)) notFound();
  return <LabView at={orgAt(member)} top={orgTop(member)} a={await access(member)} labSlug={labSlug} />;
}

/** A lab, check, assessment or the final, wherever the course is shown (see ModuleView). */
export function LabView({ at, top, a, labSlug }: { at: CourseWhere; top: Crumb[]; a: Access | null; labSlug: string }) {
  const listed = trustOpsLab(labSlug);
  if (!listed) notFound();
  const home = courseHome(at);
  const isFinal = listed.no === FINAL_NO;
  const name = listed.kind === "lab" || !listed.kind ? `Lab ${listed.no}` : listed.title;
  const crumbs = [
    ...top,
    { href: home, label: TRUST_OPS_TITLE },
    ...(isFinal ? [] : [{ href: moduleHref(at, listed.module), label: `Module ${listed.module}` }]),
    { label: name },
  ];
  if (!a) return <><OrgPageHead crumbs={crumbs} title={listed.title} /><LoadError what="This page" /></>;

  let lab = listed;
  let standing: LabStanding | undefined;
  if (a.st) {
    if (isFinal ? !a.st.final.open : !a.st.modules[listed.module - 1]?.open) redirect(`${home}?locked=${isFinal ? "final" : listed.module}`);
    standing = standings(a.attempts)[listed.no];
    if (listed.no === ASSESSMENT_NO) lab = assessmentForm(a.attempts.filter((x) => x.lab === ASSESSMENT_NO).length);
    if (isFinal && (a.st.final.passedAt || !a.st.final.left)) {
      return (
        <>
          <OrgPageHead crumbs={crumbs} title="Final assessment" />
          <section className={clsx(PANEL, "p-6")}>
            <p className="text-lg font-bold">{a.st.final.passedAt ? `You passed on ${longDate(a.st.final.passedAt)} with ${a.st.final.best}%.` : `You've used all ${FINAL_TRIES} tries. Your best was ${a.st.final.best}%.`}</p>
            <p className="mt-1 text-sm text-muted">{a.st.final.passedAt ? "Your certificate is ready." : "Ask your company admin if you need another try."}</p>
            <div className="mt-5 flex gap-3">{a.st.final.passedAt && <Link href={certificateHref(at)} className={BTN_PRIMARY}>View your certificate</Link>}<Link href={home} className={BTN_SECONDARY}>Back to the course</Link></div>
          </section>
        </>
      );
    }
  }
  const sl = standings(a.attempts);
  const next = nextAfter(at, lab, (n) => !!sl[n]?.passedAt);
  const completes = a.preview || !a.st ? null : passCompletes(lab, a.st, sl, isFinal);
  const meta = isFinal
    ? <><span>{FINAL_PASS}% to pass</span><span>{a.st ? `${a.st.final.left} of ${FINAL_TRIES} tries left` : `${FINAL_TRIES} tries`}</span>{standing?.tries ? <span>Best so far {standing.best}%</span> : null}</>
    : <><span>Module {lab.module} · {lab.moduleTitle}</span><span>{lab.minutes} min{lab.timed ? " · timed" : ""}{lab.kind === "lab" || !lab.kind ? " · practice" : ""}</span>{standing?.tries ? <span>{standing.passedAt ? `Passed ${when(standing.passedAt)}` : "Not passed yet"} · best {standing.best}% · {standing.tries} {standing.tries === 1 ? "try" : "tries"}</span> : null}</>;
  return (
    <>
      <OrgPageHead crumbs={crumbs} title={lab.kind === "lab" || !lab.kind ? `Lab ${lab.no} · ${lab.title}` : lab.title} meta={meta} />
      <CourseShell rail={false} nav={navFor(at, a, isFinal ? { page: "final" } : { module: lab.module, page: "lab", key: lab.no })}>
      {lab.kind && lab.kind !== "lab" ? (
        <QuizRunner
          key={lab.no}
          at={at}
          lab={publicLab(lab)}
          preview={a.preview}
          intro={[
            isFinal ? `To pass|${FINAL_PASS}% or more` : lab.kind === "assessment" ? "To pass|Part A 15 of 20 and Part B 7 of 10" : `To pass|6 of ${lab.sections[0].tasks.length} right`,
            isFinal ? `Tries|${a.st ? `${a.st.final.left} of ${FINAL_TRIES} left` : `${FINAL_TRIES} in all`}` : lab.kind === "assessment" ? "Tries|As many as you need; each retake has a different set" : "Tries|As many as you need",
            ...(standing?.tries ? [`Best so far|${standing.best}%${standing.passedAt ? " · passed" : ""}`] : []),
          ]}
          nextHref={a.preview && isFinal ? null : next.href}
          nextLabel={next.label}
          homeHref={isFinal ? home : moduleHref(at, lab.module)}
          homeLabel={isFinal ? "Back to the course" : `Back to Module ${lab.module}`}
          completes={completes}
        />
      ) : lab.no === "1.6" ? (
        <LabWorkbench
          at={at}
          lab={publicLab(lab)}
          preview={a.preview}
          where={SAMPLE_WHERE}
          nextHref={next.href}
          nextLabel={next.label}
          homeHref={moduleHref(at, lab.module)}
          homeLabel={`Back to Module ${lab.module}`}
        />
      ) : (
      <LabRunner
        key={lab.no}
        at={at}
        lab={publicLab(lab)}
        preview={a.preview}
        nextHref={a.preview && isFinal ? null : next.href}
        nextLabel={next.label}
        homeHref={isFinal ? home : moduleHref(at, lab.module)}
        homeLabel={isFinal ? "Back to the course" : `Module ${lab.module}`}
      />
      )}
      </CourseShell>
    </>
  );
}

/** learning/content-integrity/certificate: once the final passes. */
export async function TrustOpsCertificate({ member }: { member: CompanyMember }) {
  const base = `/org/${member.companySlug}/learning`;
  const home = `${base}/${TRUST_OPS_COURSE}`;
  const crumbs = [{ href: base, label: "My Upskill" }, { href: home, label: TRUST_OPS_TITLE }, { label: "Certificate" }];
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
  if (mine === null) redirect(base);
  const [attempts, people, brand] = await Promise.all([mine && sql ? myAttempts(sql, member) : null, sql ? loadTrustOpsPeople(sql, member) : null, getPublishedBrand(member)]);
  if (!attempts) return <><OrgPageHead crumbs={crumbs} title="Certificate" /><LoadError what="Your certificate" /></>;
  const st = courseStanding(attempts);
  if (!st.final.passedAt) redirect(`${home}?locked=certificate`);
  const name = people?.find((p) => p.email === member.email)?.name ?? member.email;
  const best = st.final.best;
  return (
    <>
      <style>{CERTIFICATE_PRINT_CSS}</style>
      <OrgPageHead
        crumbs={crumbs}
        title="Your certificate"
        meta={<span>Passed on {longDate(st.final.passedAt)} with {best}%</span>}
        actions={<><PrintButton className={BTN_PRIMARY}>Download PDF</PrintButton><Link href={home} className={BTN_SECONDARY}>Back to the course</Link></>}
      />
      <CertificateCard
        brand={brand}
        name={name}
        course={TRUST_OPS_TITLE}
        detail={`${TOTAL} modules, each with a passed check, and the final assessment with a score of ${best}%.`}
        date={st.final.passedAt}
        id={certificateId(member.email, TRUST_OPS_COURSE, member.companyId)}
      />
      <p className="mx-auto mt-4 max-w-4xl text-sm text-muted">Tip: in the print window choose &quot;Save as PDF&quot;. Share it on LinkedIn or keep it for your records.</p>
    </>
  );
}

/** The course as a library card: for companies only, so not in the B2C library's list. */
export const TRUST_OPS_CARD: LibraryCourse = {
  slug: TRUST_OPS_COURSE, name: TRUST_OPS_TITLE, kind: "Company course", summary: TRUST_OPS_SUMMARY,
  category: "Trust & Safety", glyph: "TS", tint: "clay", roles: [], industries: ["any-industry"], open: true, free: false, href: null, card: null,
};

/** The course on the Upskill list, for whoever sees the company or a team. */
export async function TrustOpsAdminCard({ member, people: loaded }: { member: CompanyMember; people?: Awaited<ReturnType<typeof loadTrustOpsPeople>> }) {
  const sql = db();
  const people = loaded !== undefined ? loaded : sql ? await loadTrustOpsPeople(sql, member) : null;
  const href = `/org/${member.companySlug}/learning/${TRUST_OPS_COURSE}`;
  const assigned = people?.filter((p) => p.assigned) ?? [];
  const attempts = people && sql ? await attemptsForPeople(sql, member.companyId, assigned.map((p) => p.email)) : null;
  const s = assigned.map((p) => courseStanding(attempts?.[p.email] ?? []));
  const started = s.filter((x) => x.modules.some((m) => m.lastAt) || x.final.tries > 0).length;
  const certified = s.filter((x) => x.final.passedAt).length;
  return (
    <li>
      <LibraryCard
        course={TRUST_OPS_CARD}
        org={{
          href,
          cta: "View progress",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="text-muted">{TOTAL} modules · Videos, lessons, labs · Final and certificate</p>
              <p>
                {people === null ? "Progress couldn't be read just now." : assigned.length === 0 ? <span className="text-muted">Not assigned to anyone yet.</span> : <><strong className="tabular-nums">{assigned.length}</strong> assigned · <strong className="tabular-nums">{started}</strong> started · <strong className="tabular-nums">{certified}</strong> certified</>}
              </p>
              {/* The whole card is one link, so this one sits above its cover. */}
              <Link href={moduleHref(orgAt(member), 1)} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Preview Module 1</Link>
            </div>
          ),
        }}
      />
    </li>
  );
}

/** The course on an employee's My Upskill, when the company gave it to them. Null when it didn't. */
export async function TrustOpsMyCard({ member }: { member: CompanyMember }) {
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
  if (!mine || !sql) return null;
  const st = courseStanding((await myAttempts(sql, member)) ?? []);
  const next = st.modules.find((m) => !m.complete);
  const href = `/org/${member.companySlug}/learning/${TRUST_OPS_COURSE}`;
  return (
    <li>
      <LibraryCard
        course={TRUST_OPS_CARD}
        org={{
          href: next ? moduleHref(orgAt(member), next.no) : st.final.passedAt ? certificateHref(orgAt(member)) : href,
          cta: next ? `${next.lastAt ? "Continue" : "Start"} Module ${next.no}` : st.final.passedAt ? "View certificate" : "Open course",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted"><span>{mine.requirement === "required" ? "Required" : "Recommended"}</span>{mine.dueOn && <span>Due {when(mine.dueOn)}</span>}<span>{st.done} of {TOTAL} modules</span></p>
              <p><span className="text-muted">Next:</span> {next ? <span className="font-semibold">Module {next.no} · {trustOpsModule(next.no)!.title}</span> : st.final.passedAt ? "Certified." : "The final assessment."}</p>
              {next && <Link href={href} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Course details</Link>}
            </div>
          ),
        }}
      />
    </li>
  );
}
