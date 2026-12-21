/**
 * What a company admin sees for one Upskill course (user, 14 Dec): the course
 * overview, top performers, who needs attention, recent activity and where
 * people struggle. Built from each assigned person's full record
 * (person-detail.ts), the same for System Design (lessons with a quiz, a
 * final) and AI Engineering (days checked from GitHub). Pure, so the page and
 * tests agree (tests/upskill-insights.test.ts).
 *
 * The rules (user, 14 Dec):
 * - Stopped progressing: started, not finished, nothing for STOPPED_DAYS.
 * - Approaching a deadline: required, due within DEADLINE_DAYS, not finished,
 *   and behind a straight-line pace (paceVsDue).
 * - Repeated unsuccessful attempts: REPEAT_TRIES or more tries on a lesson or
 *   day not passed yet, or two or more final tries without a pass.
 * - No activity: assigned SLOW_START_DAYS or more ago and nothing done.
 * - AI Engineering has no quiz: its "assessment" is the share of completed
 *   days that passed on the first GitHub check, and its "attempts" are the
 *   failed checks.
 */

import { istDate, lastActivity, paceVsDue, triesToPass, unitWord, type DetailUnit, type Pace, type PersonDetail, type UnitWord } from "@/lib/company/person-detail";

export const STOPPED_DAYS = 7;
export const DEADLINE_DAYS = 7;
export const REPEAT_TRIES = 3;
export const SLOW_START_DAYS = 3;
/** Weeks of history in the activity chart. */
export const ACTIVITY_WEEKS = 8;

const DAY = 86400000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const avg = (xs: readonly number[]) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : null);
const avg1 = (xs: readonly number[]) => (xs.length ? Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10 : null);

export interface InsightCourse {
  unit: UnitWord;
  /** Lessons in the course, or days out so far. */
  total: number;
  final: { mark: number; tries: number } | null;
}

export interface InsightPerson {
  email: string;
  name: string | null;
  teamName: string | null;
  requirement: "required" | "recommended" | null;
  dueOn: string | null;
  assignedAt: string | null;
  detail: PersonDetail;
}

// ── One person, measured ─────────────────────────────────────

export type Stage = "not_started" | "progressing" | "finished" | "overdue";

export interface PersonMeasure {
  person: InsightPerson;
  done: number;
  started: boolean;
  finished: boolean;
  lastActive: string | null;
  stage: Stage;
  pace: Pace;
  /** System Design: best final score and its tries. */
  finalBest: number | null;
  finalTries: number;
  finalPassed: boolean;
  /** System Design: average best quiz score over the lessons tried. */
  quizAvg: number | null;
  /** Tries it took to pass, on average, over what's passed. */
  triesToPass: number | null;
  /** AI Engineering: share of completed days passed on the first check; null before any. */
  firstTryRate: number | null;
  /** AI Engineering: every failed check. */
  failedChecks: number;
  /** The one number the table shows as "assessment": the final (SD) or the first-try rate (AI). */
  assessment: number | null;
  /** The table's "attempts": final tries (SD) or failed checks (AI). */
  attempts: number;
}

/** Checks up to and including the first pass (checks are newest first). */
function checksToPass(u: DetailUnit): number {
  let i = u.checks.length - 1;
  while (i >= 0 && !u.checks[i].passed) i--;
  return i < 0 ? 0 : u.checks.length - i;
}

/** Failed tries on a unit that isn't passed yet: quiz tries (SD) or failed checks (AI). */
const failedTries = (u: DetailUnit) => (u.state === "done" ? 0 : u.checks.length ? u.checks.filter((c) => !c.passed).length : u.tries);

export function measure(p: InsightPerson, course: InsightCourse, now: Date): PersonMeasure {
  const d = p.detail;
  const done = d.units.filter((u) => u.state === "done").length;
  const finalAttempts = d.final?.attempts ?? [];
  const finalBest = finalAttempts.length ? Math.max(...finalAttempts.map((a) => a.score)) : null;
  const finalPassed = !!course.final && finalBest !== null && finalBest >= course.final.mark;
  const started = d.activity.length > 0;
  const finished = course.total > 0 && done >= course.total;
  const today = istDate(now);
  const overdue = !finished && p.requirement === "required" && !!p.dueOn && p.dueOn < today;
  const stage: Stage = finished ? "finished" : overdue ? "overdue" : started ? "progressing" : "not_started";
  const doneUnits = d.units.filter((u) => u.state === "done");
  const firstTry = doneUnits.filter((u) => checksToPass(u) === 1).length;
  const firstTryRate = d.unit === "day" && !d.submitted && doneUnits.length ? pct(firstTry, doneUnits.length) : null;
  const failedChecks = d.units.reduce((s, u) => s + u.checks.filter((c) => !c.passed).length, 0);
  return {
    person: p, done, started, finished, stage,
    lastActive: lastActivity(d),
    pace: paceVsDue({ assignedAt: p.assignedAt, dueOn: p.requirement === "required" ? p.dueOn : null, done, total: course.total, unit: course.unit }, now),
    finalBest, finalTries: finalAttempts.length, finalPassed,
    quizAvg: d.unit !== "day" ? avg(d.units.filter((u) => u.score !== null).map((u) => u.score!)) : null,
    triesToPass: triesToPass(d.units),
    firstTryRate, failedChecks,
    assessment: d.unit === "day" ? firstTryRate : finalBest,
    attempts: d.unit === "day" ? failedChecks : finalAttempts.length,
  };
}

// ── 1. Course overview ───────────────────────────────────────

export interface Overview {
  assigned: number;
  /** Started and not finished (overdue ones included). */
  progressing: number;
  finished: number;
  overdue: number;
  /** One whole, split so every person is in exactly one part. */
  stages: Record<Stage, number>;
  /** Average share of the course done, across everyone assigned. */
  avgProgress: number;
}

export function overview(ms: readonly PersonMeasure[], course: InsightCourse): Overview {
  const stages: Record<Stage, number> = { not_started: 0, progressing: 0, finished: 0, overdue: 0 };
  for (const m of ms) stages[m.stage]++;
  return {
    assigned: ms.length,
    progressing: ms.filter((m) => m.started && !m.finished).length,
    finished: stages.finished,
    overdue: stages.overdue,
    stages,
    avgProgress: ms.length ? Math.round(ms.reduce((s, m) => s + pct(m.done, course.total), 0) / ms.length) : 0,
  };
}

/** System Design's final assessment, apart from lesson progress. */
export interface FinalResults {
  mark: number;
  tries: number;
  taken: number;
  passed: number;
  /** Used every try without passing. */
  outOfTries: number;
  /** Took it, not passed yet, tries left. */
  retrying: number;
  avgBest: number | null;
  /** Best scores in ten bands: 0–9, 10–19, … 90–100. */
  bands: number[];
  /** Passed on the first try. */
  firstTry: number;
}

export function finalResults(ms: readonly PersonMeasure[], final: { mark: number; tries: number }): FinalResults {
  const took = ms.filter((m) => m.finalBest !== null);
  const bands = Array.from({ length: 10 }, () => 0);
  for (const m of took) bands[Math.min(9, Math.floor(m.finalBest! / 10))]++;
  const firstTry = took.filter((m) => {
    const a = [...(m.person.detail.final?.attempts ?? [])].sort((x, y) => x.no - y.no)[0];
    return a && a.score >= final.mark;
  }).length;
  return {
    mark: final.mark, tries: final.tries,
    taken: took.length,
    passed: took.filter((m) => m.finalPassed).length,
    outOfTries: took.filter((m) => !m.finalPassed && m.finalTries >= final.tries).length,
    retrying: took.filter((m) => !m.finalPassed && m.finalTries < final.tries).length,
    avgBest: avg(took.map((m) => m.finalBest!)),
    bands,
    firstTry,
  };
}

/** AI Engineering's stand-in for an assessment: how its days were passed. */
export interface CheckResults {
  /** Days passed on the first check. */
  firstTry: number;
  /** Days passed after one or more failed checks. */
  afterFixes: number;
  /** Days with a failed check and no pass yet. */
  stillFailing: number;
  /** firstTry over every completed day, as a percentage; null before any. */
  firstTryRate: number | null;
  checks: number;
  failed: number;
}

export function checkResults(ms: readonly PersonMeasure[]): CheckResults {
  let firstTry = 0, afterFixes = 0, stillFailing = 0, checks = 0, failed = 0;
  for (const m of ms) {
    for (const u of m.person.detail.units) {
      checks += u.checks.length;
      failed += u.checks.filter((c) => !c.passed).length;
      if (u.state === "done") {
        if (checksToPass(u) <= 1) firstTry++;
        else afterFixes++;
      } else if (u.checks.length) stillFailing++;
    }
  }
  return { firstTry, afterFixes, stillFailing, firstTryRate: firstTry + afterFixes ? pct(firstTry, firstTry + afterFixes) : null, checks, failed };
}

// ── 2. Top performers ────────────────────────────────────────

export interface Performer { m: PersonMeasure; evidence: string[] }

/**
 * Who is doing best, with the evidence. System Design: a passed final first,
 * then the best final score, lessons passed, average quiz score, fewest tries.
 * AI Engineering: days complete, then first-try rate, fewest failed checks,
 * and who got there first. Only people who have passed something.
 */
export function topPerformers(ms: readonly PersonMeasure[], course: InsightCourse, n = 5): Performer[] {
  const w = (k: number) => `${k} ${unitWord(course.unit, k)}`;
  const firstDone = (m: PersonMeasure) => m.person.detail.units.reduce<string | null>((a, u) => (u.doneAt && (!a || u.doneAt > a) ? u.doneAt : a), null) ?? "9999";
  const ranked = ms
    .filter((m) => m.done > 0 || m.finalPassed)
    .sort((a, b) =>
      course.unit !== "day"
        ? Number(b.finalPassed) - Number(a.finalPassed) || (b.finalBest ?? -1) - (a.finalBest ?? -1) || b.done - a.done || (b.quizAvg ?? 0) - (a.quizAvg ?? 0) || (a.triesToPass ?? 99) - (b.triesToPass ?? 99)
        : b.done - a.done || (b.firstTryRate ?? 0) - (a.firstTryRate ?? 0) || a.failedChecks - b.failedChecks || firstDone(a).localeCompare(firstDone(b)),
    );
  return ranked.slice(0, n).map((m) => {
    const ev: string[] = [];
    if (course.unit !== "day") {
      if (m.finalBest !== null && course.final) {
        const first = [...(m.person.detail.final?.attempts ?? [])].sort((x, y) => x.no - y.no).findIndex((a) => a.score >= course.final!.mark);
        ev.push(m.finalPassed ? `Final ${m.finalBest}%${first === 0 ? " on the first try" : `, passed on try ${first + 1}`}` : `Final ${m.finalBest}%, not passed yet`);
      }
      ev.push(`${m.done} of ${w(course.total)} passed`);
      if (m.quizAvg !== null) ev.push(`${course.unit === "module" ? "Check average" : "Quiz average"} ${m.quizAvg}%`);
      if (m.triesToPass !== null) ev.push(`${m.triesToPass} ${m.triesToPass === 1 ? "try" : "tries"} a ${course.unit}`);
    } else {
      ev.push(`${m.done} of ${w(course.total)} complete`);
      if (m.firstTryRate !== null) ev.push(`${m.firstTryRate}% passed on the first check`);
      ev.push(m.failedChecks ? `${m.failedChecks} failed ${m.failedChecks === 1 ? "check" : "checks"}` : "No failed checks");
      const last = m.person.detail.units.flatMap((u) => u.checks.filter((c) => c.passed)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
      if (last) ev.push(`Latest passing commit ${last.commit.slice(0, 7)}`);
    }
    return { m, evidence: ev };
  });
}

// ── 3. Needs attention ───────────────────────────────────────

export type AttentionKind = "overdue" | "deadline" | "repeated" | "stopped" | "no_activity";
export const ATTENTION_LABEL: Record<AttentionKind, string> = {
  overdue: "Overdue",
  deadline: "Deadline close",
  repeated: "Repeated tries",
  stopped: "Stopped progressing",
  no_activity: "No activity",
};
const URGENCY: Record<AttentionKind, number> = { overdue: 5, deadline: 4, repeated: 3, stopped: 2, no_activity: 1 };

export interface AttentionReason { kind: AttentionKind; text: string }
export interface AttentionItem { m: PersonMeasure; reasons: AttentionReason[] }

export function attentionFor(m: PersonMeasure, course: InsightCourse, now: Date): AttentionReason[] {
  const out: AttentionReason[] = [];
  const p = m.person;
  const today = istDate(now);
  if (m.stage === "overdue") {
    const late = daysBetween(p.dueOn!, today);
    out.push({ kind: "overdue", text: `Overdue by ${late} ${late === 1 ? "day" : "days"}, ${course.total - m.done} ${unitWord(course.unit, course.total - m.done)} left` });
  } else if (!m.finished && p.requirement === "required" && p.dueOn && daysBetween(today, p.dueOn) <= DEADLINE_DAYS && m.pace.key === "behind") {
    const left = daysBetween(today, p.dueOn);
    out.push({ kind: "deadline", text: `Due ${left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`}, ${course.total - m.done} ${unitWord(course.unit, course.total - m.done)} left` });
  }
  const stuck = p.detail.units.filter((u) => failedTries(u) >= REPEAT_TRIES).sort((a, b) => failedTries(b) - failedTries(a))[0];
  if (stuck) {
    const name = course.unit !== "day" ? `${course.unit} ${stuck.no}: ${stuck.title}` : `Day ${stuck.no}`;
    const n = failedTries(stuck);
    out.push({ kind: "repeated", text: course.unit !== "day" ? `${n} tries on ${name}, best ${stuck.score ?? 0}%` : `${n} failed checks on ${name}` });
  } else if (course.final && !m.finalPassed && m.finalTries >= 2) {
    out.push({ kind: "repeated", text: `${m.finalTries} final tries without a pass, best ${m.finalBest}%` });
  }
  // Whole days since, as the progress table counts them.
  const since = (iso: string) => Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / DAY));
  if (m.started && !m.finished && m.lastActive && since(m.lastActive) >= STOPPED_DAYS) {
    out.push({ kind: "stopped", text: `Nothing for ${since(m.lastActive)} days, at ${m.done} of ${course.total}` });
  }
  if (!m.started && p.assignedAt && since(p.assignedAt) >= SLOW_START_DAYS) {
    out.push({ kind: "no_activity", text: `Nothing yet, assigned ${since(p.assignedAt)} days ago` });
  }
  return out.sort((a, b) => URGENCY[b.kind] - URGENCY[a.kind]);
}

export function needsAttention(ms: readonly PersonMeasure[], course: InsightCourse, now: Date): { items: AttentionItem[]; counts: Record<AttentionKind, number> } {
  const counts: Record<AttentionKind, number> = { overdue: 0, deadline: 0, repeated: 0, stopped: 0, no_activity: 0 };
  const items = ms
    .map((m) => ({ m, reasons: attentionFor(m, course, now) }))
    .filter((x) => x.reasons.length > 0);
  for (const x of items) for (const r of x.reasons) counts[r.kind]++;
  items.sort((a, b) => URGENCY[b.reasons[0].kind] - URGENCY[a.reasons[0].kind] || b.reasons.length - a.reasons.length);
  return { items, counts };
}

// ── 5. Recent activity ───────────────────────────────────────

export type ActivityTone = "good" | "bad" | "neutral";
export interface ActivityItem { at: string; email: string; who: string; text: string; sub?: string; tone: ActivityTone }

/** What people did, newest first, each to follow the person's name: lessons or days completed, final scores, failed checks, videos, repositories. */
export function recentActivity(people: readonly InsightPerson[], course: InsightCourse): ActivityItem[] {
  const out: ActivityItem[] = [];
  for (const p of people) {
    const who = p.name ?? p.email.split("@")[0];
    const add = (at: string, text: string, tone: ActivityTone, sub?: string) => out.push({ at, email: p.email, who, text, sub, tone });
    const d = p.detail;
    for (const u of d.units) {
      if (d.unit !== "day") {
        const tries = u.tries > 1 ? `, ${u.tries} tries` : "";
        if (u.doneAt) add(u.doneAt, `completed ${d.unit} ${u.no}: ${u.title}`, "good", `${d.unit === "module" ? "Check" : "Quiz"} ${u.score}%${tries}`);
        else if (u.lastAt) add(u.lastAt, `hasn't passed ${d.unit} ${u.no}: ${u.title} yet`, "bad", `Best ${u.score ?? 0}%${tries}`);
      } else {
        if (d.submitted && u.doneAt) add(u.doneAt, `submitted Day ${u.no}: ${u.title}`, "good");
        if (u.watchedAt) add(u.watchedAt, `watched the Day ${u.no} video`, "neutral");
        for (const c of u.checks) {
          const missing = c.items.filter((i) => !i.passed).map((i) => i.label);
          if (c.passed) add(c.at, c.at === u.doneAt ? `completed Day ${u.no}: ${u.title}` : `pushed Day ${u.no} again, still passing`, c.at === u.doneAt ? "good" : "neutral", `Commit ${c.commit.slice(0, 7)}`);
          else add(c.at, `failed the Day ${u.no} check`, "bad", missing.length ? `Missing: ${missing.join("; ")}` : `Commit ${c.commit.slice(0, 7)}`);
        }
      }
    }
    if (d.final && course.final) {
      for (const a of d.final.attempts) {
        const ok = a.score >= course.final.mark;
        add(a.at, `scored ${a.score}% on the final assessment`, ok ? "good" : "bad", ok ? `Passed, try ${a.no} of ${d.final.tries}` : `Not passed (${course.final.mark}% needed), try ${a.no} of ${d.final.tries}`);
      }
    }
    if (d.repo) add(d.repo.linkedAt, `connected ${d.repo.name}`, "neutral");
  }
  return out.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export interface ActivityDay { date: string; people: number; events: number }

/** The last ACTIVITY_WEEKS weeks, a day each: how many people did something, and how much. */
export function activityByDay(people: readonly InsightPerson[], now: Date, weeks = ACTIVITY_WEEKS): ActivityDay[] {
  const today = istDate(now);
  const first = addDays(today, -(weeks * 7 - 1));
  const who = new Map<string, Set<string>>();
  const count = new Map<string, number>();
  for (const p of people) {
    for (const t of p.detail.activity) {
      const d = istDate(t);
      if (d < first || d > today) continue;
      count.set(d, (count.get(d) ?? 0) + 1);
      who.set(d, (who.get(d) ?? new Set()).add(p.email));
    }
  }
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const date = addDays(first, i);
    return { date, people: who.get(date)?.size ?? 0, events: count.get(date) ?? 0 };
  });
}

// ── 6. Course difficulties ───────────────────────────────────

export interface UnitDifficulty {
  id: string;
  no: number;
  title: string;
  group: string | null;
  /** People with any record on it. */
  tried: number;
  passed: number;
  /** Tried and not passed. */
  stuck: number;
  stuckPeople: { email: string; who: string; tries: number }[];
  /** Average tries to pass, over those who passed. */
  avgTries: number | null;
  /** System Design: average best quiz score over those who tried. */
  avgScore: number | null;
  /** AI Engineering: what the latest failed checks of people stuck on it lacked, most common first. */
  missing: { label: string; people: number }[];
  /** Several people struggle here. */
  hard: boolean;
}

export function difficulties(people: readonly InsightPerson[]): UnitDifficulty[] {
  const units = people[0]?.detail.units ?? [];
  return units.map((base, i) => {
    const rows = people.map((p) => ({ p, u: p.detail.units[i] })).filter((r) => r.u && r.u.state !== "todo" && (r.u.tries > 0 || r.u.state === "done" || r.u.checks.length > 0));
    const passed = rows.filter((r) => r.u.state === "done");
    const stuck = rows.filter((r) => r.u.state !== "done" && (r.u.tries > 0 || r.u.checks.length > 0));
    const missing = new Map<string, number>();
    for (const r of stuck) {
      const last = r.u.checks[0];
      if (last && !last.passed) for (const it of last.items.filter((x) => !x.passed)) missing.set(it.label, (missing.get(it.label) ?? 0) + 1);
    }
    const avgTries = avg1(passed.map((r) => (r.u.checks.length ? checksToPass(r.u) : r.u.tries)));
    return {
      id: base.id, no: base.no, title: base.title, group: base.group,
      tried: rows.length,
      passed: passed.length,
      stuck: stuck.length,
      stuckPeople: stuck.map((r) => ({ email: r.p.email, who: r.p.name ?? r.p.email.split("@")[0], tries: failedTries(r.u) })).sort((a, b) => b.tries - a.tries),
      avgTries,
      avgScore: avg(rows.filter((r) => r.u.score !== null).map((r) => r.u.score!)),
      missing: [...missing].map(([label, n]) => ({ label, people: n })).sort((a, b) => b.people - a.people),
      hard: stuck.length >= 2 || (passed.length >= 2 && (avgTries ?? 0) >= 2),
    };
  });
}

/** The hardest few: most people stuck, then most tries to pass, then the lowest score. */
export function hardest(ds: readonly UnitDifficulty[], n = 3): UnitDifficulty[] {
  return ds
    .filter((d) => d.hard)
    .sort((a, b) => b.stuck - a.stuck || (b.avgTries ?? 0) - (a.avgTries ?? 0) || (a.avgScore ?? 100) - (b.avgScore ?? 100))
    .slice(0, n);
}
