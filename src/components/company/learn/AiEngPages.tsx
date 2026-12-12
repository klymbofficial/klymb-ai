import clsx from "clsx";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { AI_ENG_DAYS, AI_ENG_SUMMARY, AI_ENG_TITLE, aiEngDay } from "@/data/ai-engineering/course";
import type { LibraryCourse } from "@/data/course-cards";
import { OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AssignCourseButton } from "@/components/company/UpskillPeople";
import { AiEngDayFlow } from "@/components/company/learn/AiEngDayFlow";
import { AiEngLearnerHome, DayBadge, GithubFlash, RepoPicker } from "@/components/company/learn/AiEngCourse";
import { viewOf, type CompanyMember } from "@/lib/company/access";
import { loadAiEngPeople, myAiEngAssignment, watchedDays, watchedForPeople } from "@/lib/company/ai-eng-data";
import { dayProgress, type DayProgress } from "@/lib/company/ai-eng-progress";
import type { DayStatusMap } from "@/lib/github/status";
import { assignContext } from "@/lib/company/upskill-assign";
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

/** The repos to choose from after an install with several, only for the person the state names. */
async function pickList(member: CompanyMember, sp: Search): Promise<{ repos: InstallationRepo[]; state: string; installation: number } | null> {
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

/** learning/ai-engineering-beginners: the learner's home, or the people table for whoever assigns. */
export async function AiEngCoursePage({ member, sp }: { member: CompanyMember; sp: Search }) {
  const base = `/org/${member.companySlug}/learning`;
  const sql = db();
  if (viewOf(member) === "self") {
    const crumbs = [{ href: base, label: "My Upskill" }, { label: AI_ENG_TITLE }];
    const mine = sql ? await myAiEngAssignment(sql, member) : undefined;
    if (mine === null) redirect(base);
    const [link, status, pick, watched] = await Promise.all([currentLink(member.companyId, member.email, AI_ENGINEERING_COURSE), dayStatus(member.companyId, member.email, AI_ENGINEERING_COURSE), pickList(member, sp), sql ? watchedDays(sql, member.companyId, member.email) : null]);
    if (!mine || link === undefined || !status || !watched) return <><OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} /><LoadError what="Your course" /></>;
    return (
      <>
        <OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} />
        <GithubFlash code={one(sp.github)} reason={one(sp.reason)} />
        {pick && <RepoPicker slug={member.companySlug} {...pick} />}
        <AiEngLearnerHome slug={member.companySlug} link={link} installHref={installLink(member, AI_ENGINEERING_COURSE)} progress={progressOf(status, watched)} due={mine.dueOn} />
      </>
    );
  }

  const crumbs = [{ href: base, label: "Upskill" }, { label: AI_ENG_TITLE }];
  const [people, assign] = sql ? await Promise.all([loadAiEngPeople(sql, member), assignContext(sql, member, AI_ENGINEERING_COURSE)]) : [null, undefined];
  if (!people || assign === undefined) return <><OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} /><LoadError what="This course's progress" /></>;
  const assigned = people.filter((p) => p.assigned);
  const emails = assigned.map((p) => p.email);
  const [status, watched] = await Promise.all([dayStatusForPeople(member.companyId, emails, AI_ENGINEERING_COURSE), sql ? watchedForPeople(sql, member.companyId, emails) : null]);
  const progress = Object.fromEntries(emails.map((e) => [e, progressOf(status?.[e] ?? {}, watched?.[e] ?? {})]));
  const assignBtn = (label?: string) => assign && <AssignCourseButton slug={member.companySlug} course={AI_ENG_TITLE} courseSlug={AI_ENGINEERING_COURSE} people={assign.people} teams={assign.teams} canEveryone={assign.canEveryone} label={label} />;
  const done = assigned.filter((p) => AI_ENG_DAYS.every((d) => progress[p.email][d.day].complete)).length;

  return (
    <>
      <OrgPageHead crumbs={crumbs} title={AI_ENG_TITLE} meta={<><span>{AI_ENG_DAYS.length} day out now</span><span>Each day is checked from the person&apos;s GitHub repository</span></>} actions={assignBtn()} />
      {assigned.length === 0 ? (
        <EmptyPanel title="Nobody has this course yet" action={assignBtn("Assign it to your first people") || undefined}>
          Assign it to a few people, a team or everyone. Each person connects their own GitHub repository, and a day is marked complete when they&apos;ve watched its video and the files they push pass its check.
        </EmptyPanel>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted"><strong className="text-ink tabular-nums">{assigned.length}</strong> assigned · <strong className="text-ink tabular-nums">{done}</strong> finished every day out so far</p>
          <div className={clsx(PANEL, "overflow-x-auto")}>
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="border-b border-line/25 bg-paper text-xs uppercase tracking-wide text-muted">
                <tr><th scope="col" className="px-4 py-3 font-semibold">Person</th>{AI_ENG_DAYS.map((d) => <th key={d.day} scope="col" className="px-4 py-3 font-semibold">Day {d.day}</th>)}<th scope="col" className="px-4 py-3 font-semibold">Last check</th></tr>
              </thead>
              <tbody>
                {assigned.map((p) => {
                  const days = status?.[p.email] ?? {};
                  const last = Object.values(days).map((s) => s.lastCheck.checkedAt).sort().at(-1);
                  return (
                    <tr key={p.email} className="border-b border-line/15 last:border-0">
                      <td className="px-4 py-3"><span className="block font-semibold">{p.name ?? p.email}</span><span className="block text-xs text-muted">{p.name ? p.email : ""}{p.teamName ? `${p.name ? " · " : ""}${p.teamName}` : ""}</span></td>
                      {AI_ENG_DAYS.map((d) => <td key={d.day} className="px-4 py-3"><DayBadge progress={progress[p.email][d.day]} /></td>)}
                      <td className="px-4 py-3 text-muted">{last ? when(last) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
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
  const head = <OrgPageHead crumbs={crumbs} title={`Day ${day.day} · ${day.title}`} meta={<span>About {day.minutes} minutes</span>} />;
  if (mine === undefined) return <>{head}<LoadError what="This day" /></>;
  if (preview) return <>{head}<AiEngDayFlow slug={member.companySlug} day={day} progress={dayProgress(undefined, null)} lastCheck={null} repo={null} installHref={null} courseHref={`${base}/${AI_ENGINEERING_COURSE}`} preview /></>;
  const [link, status, watched] = await Promise.all([currentLink(member.companyId, member.email, AI_ENGINEERING_COURSE), dayStatus(member.companyId, member.email, AI_ENGINEERING_COURSE), sql ? watchedDays(sql, member.companyId, member.email) : null]);
  if (link === undefined || !status || !watched) return <>{head}<LoadError what="This day" /></>;
  const all = progressOf(status, watched);
  return (
    <>
      {head}
      <GithubFlash code={one(sp.github)} reason={one(sp.reason)} />
      <AiEngDayFlow slug={member.companySlug} day={day} progress={all[day.day]} lastCheck={status[day.day]?.lastCheck ?? null} repo={link?.repoFullName ?? null} installHref={installLink(member, AI_ENGINEERING_COURSE)} courseHref={`${base}/${AI_ENGINEERING_COURSE}`} />
    </>
  );
}

/** The course as a library card. It is for companies only, so it is not in the B2C library's list. */
const CARD: LibraryCourse = {
  slug: AI_ENGINEERING_COURSE, name: AI_ENG_TITLE, kind: "Company course", summary: AI_ENG_SUMMARY,
  category: "AI", glyph: "AE", tint: "violet", roles: [], industries: ["any-industry"], open: true, free: false, href: null, card: null,
};

/** The course on the Upskill list, for whoever sees the company or a team. */
export async function AiEngAdminCard({ member }: { member: CompanyMember }) {
  const sql = db();
  const people = sql ? await loadAiEngPeople(sql, member) : null;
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
        course={CARD}
        org={{
          href,
          cta: "View progress",
          extra: (
            <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
              <p className="text-muted">{AI_ENG_DAYS.length} day out now · Video, then a GitHub check</p>
              <p>
                {people === null ? "Progress couldn't be read just now." : assigned.length === 0 ? <span className="text-muted">Not assigned to anyone yet.</span> : <><strong className="tabular-nums">{assigned.length}</strong> assigned · <strong className="tabular-nums">{started}</strong> started · <strong className="tabular-nums">{done}</strong> finished every day so far</>}
              </p>
              {/* The whole card is one link, so this one sits above its cover. */}
              <Link href={`${href}/days/1`} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Preview Day 1</Link>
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
    <li className={clsx(PANEL, "p-5 sm:p-6")}>
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold"><Link href={href} className="underline-offset-4 hover:text-red-strong hover:underline">{AI_ENG_TITLE}</Link></h2>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted"><span>{mine.requirement === "required" ? "Required" : "Recommended"}</span>{mine.dueOn && <span>Due {when(mine.dueOn)}</span>}<span>{done} of {AI_ENG_DAYS.length} {AI_ENG_DAYS.length === 1 ? "day" : "days"} complete</span></p>
          <p className="mt-3 text-sm"><span className="text-muted">Next:</span> {next ? <span className="font-semibold">Day {next.day} · {next.title}</span> : "You're up to date. New days appear here."}</p>
        </div>
        <Link href={next ? `${href}/days/${next.day}` : href} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border-2 border-red-strong bg-red-strong px-5 text-sm font-bold text-white hover:border-red-press hover:bg-red-press">{next ? `${progress[next.day].stage === "not_started" ? "Start" : "Continue"} Day ${next.day}` : "Open course"} <span aria-hidden="true">→</span></Link>
      </div>
    </li>
  );
}
