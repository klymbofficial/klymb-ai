import Link from "next/link";
import { redirect } from "next/navigation";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { BTN_PRIMARY, BTN_SECONDARY, OrgPageHead } from "@/components/company/HiringParts";
import { EmptyPanel, LoadError } from "@/components/company/OrgPanels";
import { AssignCourseButton, UpskillPeople } from "@/components/company/UpskillPeople";
import { CourseInsights } from "@/components/company/UpskillInsights";
import type { LibraryCourse } from "@/data/course-cards";
import { AGENTIC, AGENTIC_TITLE, GENAI, GENAI_TITLE, GENAI_FINAL, genaiHome, genaiModules, type EngineeringCourse, courseInfo } from "@/data/genai-rag/catalog";
import { isAdmin, viewOf, type CompanyMember } from "@/lib/company/access";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { genaiAccess } from "@/lib/company/genai-rag-access";
import { learner, records } from "@/lib/company/genai-rag-data";
import { certificateId } from "@/lib/company/learner-data";
import { loadGenaiDetails } from "@/lib/company/person-detail-data";
import { loadTrustOpsPeople, type TrustOpsPerson } from "@/lib/company/trust-ops-data";
import { assignContext } from "@/lib/company/upskill-assign";
import { measure, type InsightCourse, type InsightPerson } from "@/lib/company/upskill-insights";
import { PEOPLE_FILTERS, type PeopleFilter, type PeopleRow } from "@/lib/company/upskill-view";
import { db } from "@/lib/db/client";
import { CERTIFICATE_PRINT_CSS, CertificateCard } from "../CertificateCard";
import { PrintButton } from "../PrintButton";
import { AssignmentMeta, longDate } from "../LearnerParts";
import { CourseHome } from "./CourseHome";

type Search = Record<string, string | string[] | undefined>;
const one = (v: Search[string]) => Array.isArray(v) ? v[0] : v;
const total = genaiModules.length;
const due = (person: TrustOpsPerson) => (person.requirement === "required" ? "Required" : "Recommended") +
  (person.dueOn ? " · Due " + longDate(person.dueOn) : "");

export const GENAI_CARD: LibraryCourse = {
  slug: GENAI, name: GENAI_TITLE, kind: "Company course",
  summary: "Build a document assistant using hybrid retrieval, cited answers, evaluation and safety checks.",
  category: "AI engineering", glyph: "AI", tint: "teal", roles: [], industries: ["any-industry"],
  open: true, free: false, href: null, card: null,
};

export const AGENTIC_CARD: LibraryCourse = {
  ...GENAI_CARD, slug: AGENTIC, name: AGENTIC_TITLE, glyph: "AA",
  summary: "Build a Python helpdesk agent with MCP tools, human approvals, memory and repeatable tests.",
};

export async function GenaiAdminCard({ courseId, member, people }: { courseId: EngineeringCourse; member: CompanyMember; people: TrustOpsPerson[] | null }) {
  const sql = db();
  const assigned = people?.filter(p => p.assigned) ?? [];
  const results = sql && people ? await records(sql, member.companyId, assigned.map(p => p.email), courseId) : null;
  const all = Array.from(results?.values() ?? []);
  const home = genaiHome(member.companySlug, courseId);
  return <li><LibraryCard course={(courseId === AGENTIC ? AGENTIC_CARD : GENAI_CARD)} org={{
    href: home, cta: "View progress",
    extra: <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
      <p className="text-muted">6 modules · 28 labs · Final and certificate</p>
      <p>{!results ? "Progress unavailable" : !assigned.length ? "Nobody assigned yet" :
        `${all.length} assigned · ${all.filter(p => p.steps.length || p.attempts.length).length} started · ${all.filter(p => p.certified).length} certified`}</p>
      <Link href={home + "/modules/1"} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Preview course</Link>
    </div>,
  }} /></li>;
}

export async function GenaiMyCard({ courseId, member }: { courseId: EngineeringCourse; member: CompanyMember }) {
  const sql = db();
  const mine = sql ? await learner(sql, member, courseId) : undefined;
  if (!mine) return null;
  const { progress: p, assignment } = mine;
  const home = genaiHome(member.companySlug, courseId);
  const next = p.checks.findIndex(check => !check.passedAt) + 1;
  const active = p.steps.length || p.attempts.length;
  const missing = next ? p.missing(next) : [];
  const target = !next || !active ? home : missing.length
    ? home + "/modules/" + next + "/lessons/" + missing[0].replace(".", "-") : home + "/labs/check-" + next;
  return <li><LibraryCard course={(courseId === AGENTIC ? AGENTIC_CARD : GENAI_CARD)} org={{
    href: p.certified ? home + "/certificate" : target,
    cta: p.certified ? "View certificate" : !active ? "Start course" : "Continue course",
    extra: <div className="mt-3 flex flex-col gap-2 border-t border-line/20 pt-3 text-sm">
      <p>{due(assignment)} · {p.done} of {total} modules</p>
      <progress aria-label="Modules completed" value={p.done} max={total} className="h-2 w-full accent-green-700" />
      <p>{next ? `Module ${next} · ${courseInfo[courseId].modules[next - 1].title}` : p.certified ? "Certified" : "Final assessment"}</p>
      <Link href={home} className="relative z-10 self-start font-semibold text-[#1f4fd1] hover:underline">Course details</Link>
    </div>,
  }} /></li>;
}

export async function Dashboard({ courseId, member, sp }: { courseId: EngineeringCourse; member: CompanyMember; sp: Search }) {
  const slug = member.companySlug;
  const base = `/org/${slug}/learning`;
  const home = genaiHome(slug, courseId);
  const access = await genaiAccess(member, courseId);
  if (access === undefined) return <LoadError what="Course progress" />;
  if (!access) redirect(base);
  const { sql, assignment, progress } = access;
  if (assignment && (viewOf(member) === "self" || sp.learn)) {
    const { name } = await getPublishedBrand(member);
    const { dueOn, assignedAt, requirement } = assignment;
    return <CourseHome course={courseId} home={home} progress={progress} learner={{
      back: { href: base, label: "My Upskill" }, company: name, dueOn, assignedAt,
      meta: <AssignmentMeta company={name} me={{ requirement: requirement ?? "recommended", dueOn, certifiedAt: progress?.certified ? progress.final.passedAt : null }} />,
    }} />;
  }
  const [people, assign] = await Promise.all([loadTrustOpsPeople(sql, member, courseId), assignContext(sql, member, courseId)]);
  if (!people || assign === undefined) return <LoadError what="Course progress" />;
  const assigned = people.filter(p => p.assigned);
  const details = await loadGenaiDetails(sql, member.companyId, assigned, courseId);
  if (!details) return <LoadError what="Course progress" />;
  const course: InsightCourse = { unit: "module", total, final: GENAI_FINAL };
  const now = new Date();
  const insightPeople: InsightPerson[] = assigned.map(p => ({ ...p, detail: details.get(p.email)! }));
  const progressByEmail = new Map(insightPeople.map(p => [p.email, measure(p, course, now)]));
  const rows: PeopleRow[] = people.map(p => {
    const stats = progressByEmail.get(p.email);
    return { ...p, ownAccess: false, lessonsPassed: stats?.done ?? 0, started: stats?.started ?? false,
      finalBest: stats?.finalBest ?? null, finalAttempts: stats?.finalTries ?? 0,
      lastActive: stats?.lastActive ? new Date(stats.lastActive).toISOString() : null, lastReminder: null };
  });
  const options = assign && { people: assign.people, teams: assign.teams, canEveryone: assign.canEveryone };
  return (
    <>
      <OrgPageHead title={courseInfo[courseId].title} crumbs={[{ href: base, label: "Upskill" }, { label: courseInfo[courseId].title }]}
        meta="6 modules · 28 required labs · 6 assignments · Final and certificate"
        actions={<>
          <Link href={home + "/modules/1"} className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">Preview course</Link>
          {assignment && <Link href={home + "?learn=1"} className={BTN_SECONDARY}>Open my course <span aria-hidden="true">→</span></Link>}
          {options && <AssignCourseButton slug={slug} course={courseInfo[courseId].title} courseSlug={courseId} {...options} />}
        </>} />
      {!assigned.length ? <EmptyPanel title="Nobody has this course yet">Assign it to individuals or a team to track lab completion and assessment results.</EmptyPanel> :
        <CourseInsights course={course} people={insightPeople} now={now} showTeam={viewOf(member) === "company"} table={
          <UpskillPeople slug={slug} course={{ slug: courseId, title: courseInfo[courseId].title, ...course, can: { remind: false, due: false } }}
            people={rows} now={now.toISOString()} canAssign={!!assign} canReset={isAdmin(member)}
            showTeam={viewOf(member) === "company"} assign={options}
            initialFilter={PEOPLE_FILTERS.some(f => f.key === one(sp.f)) ? one(sp.f) as PeopleFilter : "all"}
            initialPerson={one(sp.person) ?? null} />
        } />}
    </>
  );
}

export async function GenaiCertificate({ courseId, member }: { courseId: EngineeringCourse; member: CompanyMember }) {
  const home = genaiHome(member.companySlug, courseId);
  const access = await genaiAccess(member, courseId);
  if (!access?.progress?.certified || !access.progress.final.passedAt) redirect(home);
  const { passedAt, best } = access.progress.final;
  const people = await loadTrustOpsPeople(access.sql, member, courseId);
  const name = people?.find(p => p.email === member.email)?.name ?? member.email;
  return (
    <>
      <style>{CERTIFICATE_PRINT_CSS}</style>
      <OrgPageHead title="Your certificate" crumbs={[{ href: `/org/${member.companySlug}/learning`, label: "My Upskill" }, { href: home + "?learn=1", label: courseInfo[courseId].title }, { label: "Certificate" }]}
        meta={`Passed on ${longDate(passedAt)} with ${best}%`} actions={<PrintButton className={BTN_PRIMARY}>Download PDF</PrintButton>} />
      <CertificateCard brand={await getPublishedBrand(member)} name={name} course={courseInfo[courseId].title}
        detail={`Passed all six module assignments and the final assessment with a score of ${best}%.`}
        date={passedAt} id={certificateId(member.email, courseId, member.companyId)} />
    </>
  );
}
