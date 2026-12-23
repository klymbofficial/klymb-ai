/**
 * One person's full record on an Upskill course, for the admin's side panel
 * (user, 13 Dec: "very less details about how a person is doing in his daily
 * lessons"). The same shape serves System Design (lessons, a quiz after each,
 * a final) and AI Engineering (days, checked from GitHub), so both courses
 * share one panel: pace against the due date, an activity calendar, every
 * lesson or day with its tries, and a dated timeline. Pure, so pages, the CSV
 * export and tests agree (tests/person-detail.test.ts).
 */

import type { RuleResult } from "@/lib/github/day-rules";

/** A module (AI Content Integrity) is scored like a lesson: its check's best score, tries, passed or not. */
export type UnitWord = "lesson" | "day" | "module";
export const unitWord = (w: UnitWord, n: number) => `${w}${n === 1 ? "" : "s"}`;

/** One push's check of one AI Engineering day: what passed and what didn't, and the commit. */
export interface DetailCheck {
  at: string;
  passed: boolean;
  trigger: "push" | "manual";
  commit: string;
  /** github.com link to the commit; null when the repository is unknown. */
  commitUrl: string | null;
  items: RuleResult[];
}

/** A lesson or a day. */
export interface DetailUnit {
  id: string;
  no: number;
  title: string;
  /** The module it sits in (System Design); null for days. */
  group: string | null;
  state: "done" | "tried" | "todo";
  /** Best quiz score (System Design); null for days. */
  score: number | null;
  tries: number;
  doneAt: string | null;
  lastAt: string | null;
  /** When they watched the day's video (AI Engineering, optional). */
  watchedAt: string | null;
  /** Newest first (AI Engineering). */
  checks: DetailCheck[];
}

export type EventTone = "good" | "bad" | "neutral";
export interface DetailEvent { at: string; text: string; tone: EventTone; sub?: string }

export interface PersonDetail {
  unit: UnitWord;
  units: DetailUnit[];
  /** Newest first. */
  events: DetailEvent[];
  /** When the learner did something, for the activity calendar (not assignment or reminders). */
  activity: string[];
  final: { mark: number; tries: number; attempts: { no: number; score: number; at: string }[] } | null;
  repo: { name: string; url: string; linkedAt: string } | null;
  /** Days are complete when the learner submits their work (the Claude bootcamp): no GitHub check, no score. */
  submitted?: boolean;
  /** False when the course doesn't record its videos being watched (the Claude bootcamp in the workspace), so the panel leaves them out. */
  videos?: boolean;
}

// ── Dates, India time ────────────────────────────────────────

const DAY = 86400000;
export const istDate = (iso: string | Date) => new Date(new Date(iso).getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

// ── Pace against the due date ────────────────────────────────

export type PaceKey = "done" | "ahead" | "on_track" | "behind" | "overdue" | "no_due";
export interface Pace { key: PaceKey; label: string; detail: string }

/**
 * Where someone stands against a straight line from the day they were given
 * the course to its due date: by now they "should" have done that share of it.
 * A little slack counts as on track (one in ten, so none on a two-day course
 * and two on a 21-lesson one), so a single quiet day isn't "behind".
 */
export function paceVsDue(p: { assignedAt: string | null; dueOn: string | null; done: number; total: number; unit: UnitWord }, now: Date): Pace {
  const left = Math.max(0, p.total - p.done);
  const w = (n: number) => `${n} ${unitWord(p.unit, n)}`;
  if (p.total > 0 && left === 0) return { key: "done", label: "Finished", detail: `All ${w(p.total)} done.` };
  if (!p.dueOn) return { key: "no_due", label: "No due date", detail: `${w(left)} left, at their own pace.` };
  const today = istDate(now);
  if (p.dueOn < today) {
    const late = daysBetween(p.dueOn, today);
    return { key: "overdue", label: `Overdue by ${late} ${late === 1 ? "day" : "days"}`, detail: `${w(left)} still to do.` };
  }
  const daysLeft = daysBetween(today, p.dueOn) + 1;
  const every = Math.floor(daysLeft / left);
  const rate = left <= daysLeft ? (every === 1 ? "about one a day" : `about one every ${every} days`) : `about ${Math.ceil(left / daysLeft)} a day`;
  const need = `${w(left)} left, ${daysLeft} ${daysLeft === 1 ? "day" : "days"} to go: ${rate}.`;
  const start = p.assignedAt ? istDate(p.assignedAt) : today;
  const span = Math.max(1, daysBetween(start, p.dueOn) + 1);
  const elapsed = Math.min(span, Math.max(0, daysBetween(start, today)));
  const expected = Math.min(p.total, Math.floor((p.total * elapsed) / span));
  const slack = Math.floor(p.total / 10);
  const gap = expected - p.done;
  if (gap > slack) return { key: "behind", label: `Behind by ${w(gap)}`, detail: `Should have done about ${expected} by now. ${need}` };
  if (p.done - expected > slack) return { key: "ahead", label: "Ahead of plan", detail: need };
  return { key: "on_track", label: "On track", detail: need };
}

// ── Activity calendar ────────────────────────────────────────

export interface CalendarDay { date: string; count: number; future: boolean }

/**
 * The last `weeks` weeks as columns of Monday-to-Sunday, ending with the week
 * that holds today (India time), each day with how many things they did.
 */
export function activityCalendar(times: readonly string[], now: Date, weeks = 8): { weeks: CalendarDay[][]; activeDays: number; spanDays: number } {
  const today = istDate(now);
  const counts = new Map<string, number>();
  for (const t of times) {
    const d = istDate(t);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const dow = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const first = addDays(today, -dow - (weeks - 1) * 7);
  const out: CalendarDay[][] = [];
  let activeDays = 0;
  let spanDays = 0;
  for (let w = 0; w < weeks; w++) {
    const col: CalendarDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(first, w * 7 + d);
      const future = date > today;
      const count = future ? 0 : counts.get(date) ?? 0;
      if (!future) { spanDays++; if (count) activeDays++; }
      col.push({ date, count, future });
    }
    out.push(col);
  }
  return { weeks: out, activeDays, spanDays };
}

/** Days in a row, up to today or yesterday, with any activity. */
export function currentStreak(times: readonly string[], now: Date): number {
  const days = new Set(times.map(istDate));
  let d = istDate(now);
  if (!days.has(d)) d = addDays(d, -1);
  let n = 0;
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

// ── Building the record ──────────────────────────────────────

const byNewest = (a: { at: string }, b: { at: string }) => Date.parse(b.at) - Date.parse(a.at);
const iso = (v: string | Date) => new Date(v).toISOString();
const short = (sha: string) => sha.slice(0, 7);
const repoUrl = (name: string) => `https://github.com/${name}`;

export interface Reminder { at: string; by: string; outcome: "sent" | "failed" }

/** System Design: lessons from lesson_checks, the final's every try, reminders. */
export function buildSdDetail(input: {
  modules: readonly { title: string; lessons: readonly { id: string; no: number; title: string }[] }[];
  checks: readonly { lesson: string; bestScore: number; attempts: number; passedAt: string | null; updatedAt: string }[];
  finals: readonly { attempt: number; score: number; takenAt: string }[];
  reminders: readonly Reminder[];
  assignedAt: string | null;
  finalMark: number;
  finalTries: number;
}): PersonDetail {
  const byLesson = new Map(input.checks.map((c) => [c.lesson, c]));
  const units: DetailUnit[] = [];
  const events: DetailEvent[] = [];
  const activity: string[] = [];
  for (const m of input.modules) {
    for (const l of m.lessons) {
      const c = byLesson.get(l.id);
      units.push({
        id: l.id, no: l.no, title: l.title, group: m.title,
        state: c?.passedAt ? "done" : c ? "tried" : "todo",
        score: c ? c.bestScore : null, tries: c?.attempts ?? 0,
        doneAt: c?.passedAt ? iso(c.passedAt) : null, lastAt: c ? iso(c.updatedAt) : null,
        watchedAt: null, checks: [],
      });
      if (!c) continue;
      const tries = c.attempts > 1 ? ` · ${c.attempts} tries` : "";
      if (c.passedAt) {
        events.push({ at: iso(c.passedAt), text: `Passed lesson ${l.no}: ${l.title}`, sub: `Best score ${c.bestScore}%${tries}`, tone: "good" });
        activity.push(iso(c.passedAt));
        if (Date.parse(c.updatedAt) - Date.parse(c.passedAt) > 60000) activity.push(iso(c.updatedAt));
      } else {
        events.push({ at: iso(c.updatedAt), text: `Tried lesson ${l.no}: ${l.title}, not passed yet`, sub: `Best score ${c.bestScore}%${tries}`, tone: "bad" });
        activity.push(iso(c.updatedAt));
      }
    }
  }
  const attempts = [...input.finals].sort((a, b) => a.attempt - b.attempt).map((f) => ({ no: f.attempt, score: f.score, at: iso(f.takenAt) }));
  for (const f of attempts) {
    const ok = f.score >= input.finalMark;
    events.push({ at: f.at, text: `Final assessment, try ${f.no} of ${input.finalTries}: ${f.score}%`, sub: ok ? "Passed" : `Not passed (${input.finalMark}% needed)`, tone: ok ? "good" : "bad" });
    activity.push(f.at);
  }
  pushCommon(events, input.assignedAt, input.reminders);
  return { unit: "lesson", units, events: events.sort(byNewest), activity, final: { mark: input.finalMark, tries: input.finalTries, attempts }, repo: null };
}

/** AI Engineering: days from every GitHub check and video watch, the repositories they connected. */
export function buildAiEngDetail(input: {
  days: readonly { day: number; title: string }[];
  checks: readonly { day: number; passed: boolean; results: RuleResult[]; commitSha: string; checkedAt: string; trigger: "push" | "manual"; repo: string | null }[];
  watched: Readonly<Record<number, string>>;
  /** False for a course whose videos aren't recorded: the panel leaves the video out. */
  videos?: boolean;
  links: readonly { repo: string; linkedAt: string; unlinkedAt: string | null }[];
  reminders: readonly Reminder[];
  assignedAt: string | null;
}): PersonDetail {
  const events: DetailEvent[] = [];
  const activity: string[] = [];
  const units: DetailUnit[] = input.days.map((d) => {
    const checks: DetailCheck[] = input.checks
      .filter((c) => c.day === d.day)
      .map((c) => ({ at: iso(c.checkedAt), passed: c.passed, trigger: c.trigger, commit: c.commitSha, commitUrl: c.repo ? `${repoUrl(c.repo)}/commit/${c.commitSha}` : null, items: c.results }))
      .sort(byNewest);
    const firstPass = checks.filter((c) => c.passed).at(-1) ?? null;
    const watchedAt = input.watched[d.day] ? iso(input.watched[d.day]) : null;
    if (watchedAt) { events.push({ at: watchedAt, text: `Watched the Day ${d.day} video`, tone: "neutral" }); activity.push(watchedAt); }
    for (const c of checks) {
      const failed = c.items.filter((i) => !i.passed);
      events.push({
        at: c.at,
        text: `Day ${d.day} check ${c.passed ? "passed" : "failed"}`,
        sub: `${c.trigger === "push" ? "Pushed" : "Checked"} ${short(c.commit)}${failed.length ? ` · missing: ${failed.map((f) => f.label).join("; ")}` : ""}`,
        tone: c.passed ? "good" : "bad",
      });
      activity.push(c.at);
    }
    return {
      id: String(d.day), no: d.day, title: d.title, group: null,
      state: firstPass ? "done" : checks.length || watchedAt ? "tried" : "todo",
      score: null, tries: checks.length,
      doneAt: firstPass?.at ?? null, lastAt: checks[0]?.at ?? watchedAt,
      watchedAt, checks,
    };
  });
  for (const l of input.links) {
    events.push({ at: iso(l.linkedAt), text: `Connected GitHub repository ${l.repo}`, tone: "neutral" });
    if (l.unlinkedAt) events.push({ at: iso(l.unlinkedAt), text: `Disconnected ${l.repo}`, tone: "neutral" });
  }
  pushCommon(events, input.assignedAt, input.reminders);
  const live = input.links.find((l) => !l.unlinkedAt);
  return { unit: "day", units, events: events.sort(byNewest), activity, final: null, repo: live ? { name: live.repo, url: repoUrl(live.repo), linkedAt: iso(live.linkedAt) } : null, ...(input.videos === false ? { videos: false } : {}) };
}

/**
 * The Claude bootcamp (user, 21 Dec): a day is complete once its work is
 * submitted. Only which day and when: never the answers, links or notes.
 */
export function buildSubmittedDetail(input: {
  days: readonly { day: number; title: string }[];
  submissions: readonly { day: number; at: string }[];
  assignedAt: string | null;
}): PersonDetail {
  const byDay = new Map(input.submissions.map((s) => [s.day, iso(s.at)]));
  const events: DetailEvent[] = [];
  const activity: string[] = [];
  const units: DetailUnit[] = input.days.map((d) => {
    const at = byDay.get(d.day) ?? null;
    if (at) { events.push({ at, text: `Submitted Day ${d.day}: ${d.title}`, tone: "good" }); activity.push(at); }
    return { id: String(d.day), no: d.day, title: d.title, group: null, state: at ? "done" : "todo", score: null, tries: at ? 1 : 0, doneAt: at, lastAt: at, watchedAt: null, checks: [] };
  });
  pushCommon(events, input.assignedAt, []);
  return { unit: "day", units, events: events.sort(byNewest), activity, final: null, repo: null, submitted: true };
}

/**
 * AI Content Integrity & Trust Operations (user, 15 + 17 Dec): eight
 * modules, each complete once its check (and for Module 1 the assessment)
 * passes; practice labs show on the timeline; the final as for System Design.
 * Scores are percentages of each attempt's points.
 */
export function buildModuleDetail(input: {
  modules: readonly { no: number; title: string }[];
  /** What each module needs passed, by lab number ("check-3", "1.7"). */
  needs: (no: number) => string[];
  /** Lab number → its name on the timeline ("Lab 2.6 · …", "Module 3 check"). */
  names: (lab: string) => string;
  attempts: readonly { lab: string; score: number; passed: boolean; at: string }[];
  /** Video watched and workbook read, per module (0133): on the timeline, and the video as the unit's watchedAt. */
  steps?: readonly { module: number; step: "video" | "workbook"; at: string }[];
  finalNo: string;
  finalMark: number;
  finalTries: number;
  assignedAt: string | null;
}): PersonDetail {
  const all = input.attempts.map((a) => ({ ...a, at: iso(a.at) })).sort(byNewest);
  const events: DetailEvent[] = all.map((a) => ({ at: a.at, text: `${input.names(a.lab)}: ${a.passed ? "passed" : "not passed"}`, sub: `${a.score}%`, tone: a.passed ? "good" : "bad" }));
  const steps = (input.steps ?? []).map((x) => ({ ...x, at: iso(x.at) }));
  for (const x of steps) events.push({ at: x.at, text: `Module ${x.module}: ${x.step === "video" ? "watched the video" : "read the workbook"}`, tone: "neutral" });
  const activity = [...all.map((a) => a.at), ...steps.map((x) => x.at)];
  const units: DetailUnit[] = input.modules.map((m) => {
    const needs = input.needs(m.no);
    const mine = all.filter((a) => needs.includes(a.lab));
    const passes = needs.map((n) => mine.filter((a) => a.lab === n && a.passed).at(-1)?.at ?? null);
    const doneAt = passes.every(Boolean) ? (passes as string[]).sort().at(-1)! : null;
    const check = mine.filter((a) => a.lab === needs[0]);
    return {
      id: String(m.no), no: m.no, title: m.title, group: "Modules",
      state: doneAt ? "done" : mine.length ? "tried" : "todo",
      score: check.length ? Math.max(...check.map((a) => a.score)) : null,
      tries: check.length,
      doneAt, lastAt: mine[0]?.at ?? null,
      watchedAt: steps.find((x) => x.module === m.no && x.step === "video")?.at ?? null, checks: [],
    };
  });
  const finals = all.filter((a) => a.lab === input.finalNo).reverse().map((a, i) => ({ no: i + 1, score: a.score, at: a.at }));
  pushCommon(events, input.assignedAt, []);
  return { unit: "module", units, events: events.sort(byNewest), activity, final: { mark: input.finalMark, tries: input.finalTries, attempts: finals }, repo: null };
}

function pushCommon(events: DetailEvent[], assignedAt: string | null, reminders: readonly Reminder[]) {
  if (assignedAt) events.push({ at: iso(assignedAt), text: "Course assigned", tone: "neutral" });
  for (const r of reminders) events.push({ at: iso(r.at), text: r.outcome === "sent" ? "Reminder emailed" : "Reminder couldn't be sent", sub: `By ${r.by}`, tone: "neutral" });
}

/** Learner activity's newest moment: the "last active" both courses show. */
export const lastActivity = (d: PersonDetail): string | null => d.activity.reduce<string | null>((a, t) => (!a || t > a ? t : a), null);

/** Hours between being given the course and first doing anything, in words; null before they start. */
export function timeToStart(assignedAt: string | null, activity: readonly string[]): string | null {
  if (!assignedAt || !activity.length) return null;
  const first = activity.reduce((a, t) => (t < a ? t : a));
  const days = daysBetween(istDate(assignedAt), istDate(first));
  return days <= 0 ? "Same day" : days === 1 ? "Next day" : `${days} days`;
}

/** Average tries it took to pass, over the units passed; null when none. */
export function triesToPass(units: readonly DetailUnit[]): number | null {
  const done = units.filter((u) => u.state === "done");
  if (!done.length) return null;
  // A day counts the checks up to and including its first pass, not later pushes.
  const upToFirstPass = (u: DetailUnit) => {
    let i = u.checks.length - 1; // checks are newest first, so the first pass is the last passed one
    while (i >= 0 && !u.checks[i].passed) i--;
    return u.checks.length - i;
  };
  const n = done.reduce((s, u) => s + (u.checks.length ? upToFirstPass(u) : u.tries), 0);
  return Math.round((n / done.length) * 10) / 10;
}

// ── CSV: one row per person per lesson or day ────────────────

export interface CsvPerson { name: string | null; email: string; team: string | null; requirement: string | null; dueOn: string | null; assignedAt: string | null; pace: Pace; detail: PersonDetail }

export function detailCsvRows(people: readonly CsvPerson[], unit: UnitWord = people[0]?.detail.unit ?? "lesson"): (string | number | null)[][] {
  const head = unit === "day"
    ? ["Name", "Email", "Team", "Requirement", "Due", "Assigned", "Pace", "Day", "Title", "Status", "Checks", "Completed", "Last activity", "Video watched", "Missing in latest check"]
    : ["Name", "Email", "Team", "Requirement", "Due", "Assigned", "Pace", unit === "module" ? "Module" : "Lesson", "Title", "Module", "Status", "Tries", "Best score", "Completed", "Last activity"];
  const day = (v: string | null) => (v ? istDate(v) : null);
  const status = { done: "Complete", tried: unit === "day" ? "Needs changes" : "Not passed yet", todo: "Not started" } as const;
  const rows = people.flatMap((p) =>
    p.detail.units.map((u) => {
      const who = [p.name, p.email, p.team, p.requirement, p.dueOn, day(p.assignedAt), p.pace.label, u.no, u.title];
      if (unit !== "day") return [...who, u.group, status[u.state], u.tries, u.score, day(u.doneAt), day(u.lastAt)];
      const missing = u.checks[0] && !u.checks[0].passed ? u.checks[0].items.filter((i) => !i.passed).map((i) => i.label).join("; ") : null;
      return [...who, u.state === "tried" && !u.checks.length ? "Video watched" : status[u.state], u.tries, day(u.doneAt), day(u.lastAt), day(u.watchedAt), missing];
    }),
  );
  return [head, ...rows];
}
