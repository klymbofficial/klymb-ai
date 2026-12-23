import "server-only";
import { GENAI, type EngineeringCourse, isEngineeringCourse, courseInfo, GENAI_FINAL, genaiActivityName, genaiNeeds } from "@/data/genai-rag/catalog";
import { records } from "./genai-rag-data";
import { AI_ENG_DAYS } from "@/data/ai-engineering/course";
import { FINAL_NO, TRUST_OPS_COURSE, TRUST_OPS_MODULES, moduleNeeds, trustOpsLabByNo } from "@/data/trust-ops/course";
import { FINAL_PASS, FINAL_TRIES } from "@/data/trust-ops/final";
import type { CompanyMember } from "@/lib/company/access";
import { loadAiEngPeople, watchedForPeople } from "@/lib/company/ai-eng-data";
import { loadCourseView } from "@/lib/company/upskill-data";
import { attemptsForPeople, loadTrustOpsPeople, stepsForPeople } from "@/lib/company/trust-ops-data";
import { buildAiEngDetail, buildModuleDetail, buildSdDetail, type PersonDetail, type Reminder } from "@/lib/company/person-detail";
import { CLAUDE_COUNTED_DAYS } from "@/data/claude-company/course";
import { AI_ENGINEERING_COURSE, CLAUDE_COURSE, SYSTEM_DESIGN } from "@/lib/company/upskill-course";
import type { Db } from "@/lib/db/client";
import type { RuleResult } from "@/lib/github/day-rules";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * Reads the full records behind the admin's person panel and the course CSV
 * (src/lib/company/person-detail.ts builds them). Callers pass only people
 * they have already found in the viewer's scope with the course assigned:
 * nothing here checks who may see whom.
 */

const NO_TABLE = "42P01";
export interface DetailFor { email: string; assignedAt: string | null }

export interface RosterPerson { email: string; name: string | null; teamName: string | null; requirement: "required" | "recommended" | null; dueOn: string | null; assignedAt: string | null }

/**
 * Everyone this member may see who has the course assigned (scoped like every
 * company query: the company, a lead's team), for the panel and the CSV.
 * Null when it can't be read; undefined for a course that isn't tracked.
 */
export async function courseRoster(sql: Db, member: CompanyMember, course: string): Promise<RosterPerson[] | null | undefined> {
  if (course === SD_COURSE) {
    const view = await loadCourseView(sql, member);
    return view ? view.people.filter((p) => p.assigned).map((p) => ({ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt })) : null;
  }
  if (course === AI_ENGINEERING_COURSE) {
    const people = await loadAiEngPeople(sql, member);
    return people ? people.filter((p) => p.assigned).map((p) => ({ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt ? new Date(p.assignedAt).toISOString() : null })) : null;
  }
  if (course === TRUST_OPS_COURSE || isEngineeringCourse(course) || course === CLAUDE_COURSE) {
    const people = await loadTrustOpsPeople(sql, member, course);
    return people ? people.filter((p) => p.assigned).map((p) => ({ email: p.email, name: p.name, teamName: p.teamName, requirement: p.requirement, dueOn: p.dueOn, assignedAt: p.assignedAt })) : null;
  }
  return undefined;
}

/** The records for these people on this course. */
export const loadDetails = (sql: Db, companyId: string, course: string, people: readonly DetailFor[]) =>
  course === CLAUDE_COURSE ? loadClaudeDetails(sql, companyId, people) :
  isEngineeringCourse(course) ? loadGenaiDetails(sql, companyId, people, course) :
  course === AI_ENGINEERING_COURSE ? loadAiEngDetails(sql, companyId, people) : course === TRUST_OPS_COURSE ? loadLabDetails(sql, companyId, people) : loadSdDetails(sql, companyId, people);

/** "Lab 2.6 · Detect and attribute", "Module 3 check", "Module 1 assessment", "Final assessment". */
const trustName = (no: string) => {
  const l = trustOpsLabByNo(no);
  return !l ? no : l.kind === "check" || l.kind === "final" || l.kind === "assessment" ? l.title : `Lab ${l.no} · ${l.title}`;
};

/** AI Content Integrity: every scored attempt (0131, 0132), and each video watched and workbook read (0133). */
export async function loadLabDetails(sql: Db, companyId: string, people: readonly DetailFor[]): Promise<Map<string, PersonDetail> | null> {
  const emails = people.map((p) => p.email);
  const [attempts, steps] = await Promise.all([attemptsForPeople(sql, companyId, emails), stepsForPeople(sql, companyId, emails)]);
  if (!attempts || !steps) return null;
  return new Map(people.map((p) => [p.email, buildModuleDetail({ modules: TRUST_OPS_MODULES, needs: moduleNeeds, names: trustName, attempts: attempts[p.email] ?? [], steps: steps[p.email] ?? [], finalNo: FINAL_NO, finalMark: FINAL_PASS, finalTries: FINAL_TRIES, assignedAt: p.assignedAt })]));
}

export async function loadGenaiDetails(sql: Db, companyId: string, people: readonly DetailFor[], course: EngineeringCourse = GENAI) {
  const byEmail = await records(sql, companyId, people.map(p => p.email), course);
  if (!byEmail) return null;
  return new Map(people.map(p => {
    const { attempts, steps } = byEmail.get(p.email)!;
    const detail = buildModuleDetail({ modules: courseInfo[course].modules, needs: genaiNeeds, names: genaiActivityName,
      attempts, finalNo: "final", finalMark: GENAI_FINAL.mark, finalTries: GENAI_FINAL.tries, assignedAt: p.assignedAt });
    for (const { step, module, at } of steps) {
      const [kind, slug] = step.split(":");
      const label = module === 7 ? "Capstone" : "Module " + module;
      const verb = kind === "lab" ? "Submitted lab" : kind === "video" ? "Watched" : "Read";
      detail.events.push({ at, text: `${label} · ${verb} ${slug.replace("-", ".")}`, tone: "neutral" });
      detail.activity.push(at);
    }
    detail.events.sort((a, b) => b.at.localeCompare(a.at));
    return [p.email, detail] as const;
  }));
}

async function remindersFor(sql: Db, companyId: string, course: string, emails: string[]): Promise<Map<string, Reminder[]> | null> {
  const { data, error } = await sql.rows<{ email: string; sent_at: string; sent_by: string; outcome: "sent" | "failed" }>`
    select email, sent_at, sent_by, outcome from course.upskill_reminders
     where company_id = ${companyId}::uuid and course = ${course} and email = any(${emails}::text[])
  `;
  if (error && error.code !== NO_TABLE) return null;
  const out = new Map<string, Reminder[]>();
  for (const r of data ?? []) out.set(r.email, [...(out.get(r.email) ?? []), { at: r.sent_at, by: r.sent_by, outcome: r.outcome }]);
  return out;
}

/** System Design: every lesson's check, every final try, every reminder. */
export async function loadSdDetails(sql: Db, companyId: string, people: readonly DetailFor[]): Promise<Map<string, PersonDetail> | null> {
  const emails = people.map((p) => p.email);
  if (!emails.length) return new Map();
  const [checks, finals, reminders] = await Promise.all([
    sql.rows<{ email: string; lesson: string; best_score: number; attempts: number; passed_at: string | null; updated_at: string }>`
      select email, lesson, best_score, attempts, passed_at, updated_at from course.lesson_checks
       where course = ${SD_COURSE} and email = any(${emails}::text[])
    `,
    sql.rows<{ email: string; attempt: number; score: number; taken_at: string }>`
      select email, attempt, score, taken_at from course.final_attempts
       where course = ${SD_COURSE} and email = any(${emails}::text[])
    `,
    remindersFor(sql, companyId, SD_COURSE, emails),
  ]);
  if (checks.error || (finals.error && finals.error.code !== NO_TABLE) || !reminders) return null;
  const group = <T extends { email: string }>(rows: readonly T[]) => {
    const m = new Map<string, T[]>();
    for (const r of rows) m.set(r.email, [...(m.get(r.email) ?? []), r]);
    return m;
  };
  const checksOf = group(checks.data ?? []);
  const finalsOf = group(finals.data ?? []);
  return new Map(people.map((p) => [p.email, buildSdDetail({
    modules: SYSTEM_DESIGN.modules,
    checks: (checksOf.get(p.email) ?? []).map((c) => ({ lesson: c.lesson, bestScore: c.best_score, attempts: c.attempts, passedAt: c.passed_at, updatedAt: c.updated_at })),
    finals: (finalsOf.get(p.email) ?? []).map((f) => ({ attempt: f.attempt, score: f.score, takenAt: f.taken_at })),
    reminders: reminders.get(p.email) ?? [],
    assignedAt: p.assignedAt,
    finalMark: SYSTEM_DESIGN.finalMark,
    finalTries: SYSTEM_DESIGN.finalTries,
  })]));
}

/** AI Engineering: every GitHub check with the repository it ran on, video watches, the repositories connected. */
export async function loadAiEngDetails(sql: Db, companyId: string, people: readonly DetailFor[]): Promise<Map<string, PersonDetail> | null> {
  const watched = await watchedForPeople(sql, companyId, people.map((p) => p.email));
  if (!watched) return null;
  return loadGithubDayDetails(sql, companyId, people, AI_ENGINEERING_COURSE, AI_ENG_DAYS, watched);
}

/** The Claude bootcamp in the workspace (user, 21 Dec): Days 1 on, from GitHub checks, as AI Engineering; no video watches kept. */
export function loadClaudeDetails(sql: Db, companyId: string, people: readonly DetailFor[]): Promise<Map<string, PersonDetail> | null> {
  return loadGithubDayDetails(sql, companyId, people, CLAUDE_COURSE, CLAUDE_COUNTED_DAYS, null);
}

/** A course checked from GitHub: every check with the repository it ran on, and the repositories connected. */
async function loadGithubDayDetails(
  sql: Db, companyId: string, people: readonly DetailFor[], course: string,
  courseDays: readonly { day: number; title: string }[],
  /** Email → day → when its video was watched; null for a course that doesn't record it. */
  watched: Record<string, Record<number, string>> | null,
): Promise<Map<string, PersonDetail> | null> {
  const emails = people.map((p) => p.email);
  if (!emails.length) return new Map();
  const [checks, links] = await Promise.all([
    sql.rows<{ email: string; day: number; passed: boolean; results: RuleResult[]; commit_sha: string; checked_at: string; trigger: "push" | "manual"; repo: string | null }>`
      select c.email, c.day, c.passed, c.results, c.commit_sha, c.checked_at, c.trigger, l.repo_full_name as repo
        from course.course_day_checks c
        left join course.github_links l on l.id = c.link_id
       where c.company_id = ${companyId}::uuid and c.course = ${course} and c.email = any(${emails}::text[])
    `,
    sql.rows<{ email: string; repo_full_name: string; linked_at: string; unlinked_at: string | null }>`
      select email, repo_full_name, linked_at, unlinked_at from course.github_links
       where company_id = ${companyId}::uuid and course = ${course} and email = any(${emails}::text[])
    `,
  ]);
  // Before 0123 reaches a database there are no checks or links yet.
  if ((checks.error && checks.error.code !== NO_TABLE) || (links.error && links.error.code !== NO_TABLE)) return null;
  const days = courseDays.map((d) => ({ day: d.day, title: d.title }));
  return new Map(people.map((p) => [p.email, buildAiEngDetail({
    days,
    checks: (checks.data ?? []).filter((c) => c.email === p.email).map((c) => ({ day: c.day, passed: c.passed, results: Array.isArray(c.results) ? c.results : [], commitSha: c.commit_sha, checkedAt: c.checked_at, trigger: c.trigger, repo: c.repo })),
    watched: watched?.[p.email] ?? {},
    videos: watched !== null,
    links: (links.data ?? []).filter((l) => l.email === p.email).map((l) => ({ repo: l.repo_full_name, linkedAt: l.linked_at, unlinkedAt: l.unlinked_at })),
    // Reminders are System Design's only for now (0100 allows that course alone).
    reminders: [],
    assignedAt: p.assignedAt,
  })]));
}
