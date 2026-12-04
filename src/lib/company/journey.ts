/**
 * Where each company member stands, from the welcome email to finishing a
 * course (user, 4 Dec 2026), like HackerEarth's invite statuses. Pure, so it
 * is tested directly and the Team page, Insights, the CSV and the Monday email
 * all agree.
 *
 * The stages, in order (each one implies the ones before it):
 *
 *   invited    added to the company; no email recorded as sent (people added
 *              before 0119 have no send records, so they start here)
 *   emailed    a welcome email was accepted by the mailer
 *   joined     set up their account or signed in at least once
 *   learning   something recorded in an assigned course
 *   completed  every lesson built today passed
 *
 * A problem is what HR can act on, and only one is given: the first that
 * applies in PROBLEM_ORDER. Email problems only matter until the person
 * joins; after that a bounce no longer stops them.
 */

export type Stage = "invited" | "emailed" | "joined" | "learning" | "completed";
export type Problem = "bounced" | "failed" | "link_expired" | "not_joined" | "inactive";
export type Tone = "blue" | "green" | "amber" | "red" | "grey";

export const STAGES: readonly Stage[] = ["invited", "emailed", "joined", "learning", "completed"];
export const PROBLEM_ORDER: readonly Problem[] = ["bounced", "failed", "link_expired", "not_joined", "inactive"];

/** Days after being added before not having signed in needs attention. */
export const NOT_JOINED_DAYS = 3;
/** Days without any activity before someone who joined counts as inactive. */
export const INACTIVE_DAYS = 7;
/** "Active this week": anything recorded in this many days. */
export const ACTIVE_DAYS = 7;

export const STAGE_LABEL: Record<Stage, string> = {
  invited: "Invited",
  emailed: "Email sent",
  joined: "Signed in",
  learning: "Learning",
  completed: "Completed",
};

export const PROBLEM_LABEL: Record<Problem, string> = {
  bounced: "Email bounced",
  failed: "Email not sent",
  link_expired: "Link expired",
  not_joined: "Not signed in",
  inactive: "Inactive",
};

/** What HR can do about each problem, in a few words. */
export const PROBLEM_HINT: Record<Problem, string> = {
  bounced: "Check the address with them, then resend",
  failed: "Resend the invite",
  link_expired: "Resend the invite for a new link",
  not_joined: "Resend the invite or remind them",
  inactive: "Nudge them back to their course",
};

export interface LastSend {
  kind: "invite" | "resend" | "auto_reminder";
  at: string;
  outcome: "pending" | "sent" | "skipped" | "failed";
  delivery: "delivered" | "bounced" | "complained" | null;
}

export interface PersonFacts {
  email: string;
  name: string | null;
  teamId: string | null;
  teamName: string | null;
  addedAt: string;
  /** Welcome emails recorded (first, Resend and automatic). */
  sends: number;
  /** At least one of them was accepted by the mailer. */
  everSent: boolean;
  autoReminders: number;
  lastSend: LastSend | null;
  /** When the setup link was used. */
  setupAt: string | null;
  /** Their newest setup link is unused and past its date. */
  linkExpired: boolean;
  firstSeen: string | null;
  lastSeen: string | null;
  activeDays: number;
  signins: number;
  /** The company assigned them a course. */
  assigned: boolean;
  lessonsPassed: number;
  /** Lessons built today in that course; 0 when nothing is assigned. */
  totalLessons: number;
  finalBest: number | null;
  /** Last thing recorded in an assigned course. */
  courseActive: string | null;
}

export interface Journey extends PersonFacts {
  stage: Stage;
  problem: Problem | null;
  /** The newest of the last visit and the last course activity. */
  lastActive: string | null;
  activeThisWeek: boolean;
  label: string;
  tone: Tone;
}

const DAY = 86400000;
const newest = (...d: (string | null)[]) => d.filter((x): x is string => !!x).sort().pop() ?? null;
const ageDays = (iso: string, now: Date) => (now.getTime() - new Date(iso).getTime()) / DAY;

/** The day in India time, yyyy-mm-dd. */
export const istDay = (now: Date) => new Date(now.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);

/** The Monday (India time) of the week `now` falls in, yyyy-mm-dd. */
export function istWeekStart(now: Date): string {
  const d = new Date(`${istDay(now)}T00:00:00Z`);
  const back = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - back * DAY).toISOString().slice(0, 10);
}

/** The Mondays of the last `n` weeks, oldest first, this week last. */
export function lastWeeks(now: Date, n: number): string[] {
  const start = new Date(`${istWeekStart(now)}T00:00:00Z`).getTime();
  return Array.from({ length: n }, (_, i) => new Date(start - (n - 1 - i) * 7 * DAY).toISOString().slice(0, 10));
}

export function stageOf(p: PersonFacts): Stage {
  if (p.assigned && p.totalLessons > 0 && p.lessonsPassed >= p.totalLessons) return "completed";
  if (p.assigned && (p.lessonsPassed > 0 || p.finalBest !== null || p.courseActive)) return "learning";
  if (p.setupAt || p.firstSeen) return "joined";
  if (p.everSent) return "emailed";
  return "invited";
}

export function problemOf(p: PersonFacts, stage: Stage, now: Date): Problem | null {
  const joined = STAGES.indexOf(stage) >= STAGES.indexOf("joined");
  if (!joined) {
    const s = p.lastSend;
    if (s && (s.outcome === "skipped" || s.delivery === "bounced" || s.delivery === "complained")) return "bounced";
    if (s && s.outcome === "failed") return "failed";
    if (p.linkExpired) return "link_expired";
    if (ageDays(p.addedAt, now) >= NOT_JOINED_DAYS) return "not_joined";
    return null;
  }
  if (stage === "completed") return null;
  const last = newest(p.lastSeen, p.courseActive, p.setupAt);
  if (last && ageDays(last, now) >= INACTIVE_DAYS) return "inactive";
  return null;
}

const STAGE_TONE: Record<Stage, Tone> = { invited: "grey", emailed: "grey", joined: "blue", learning: "blue", completed: "green" };
const PROBLEM_TONE: Record<Problem, Tone> = { bounced: "red", failed: "red", link_expired: "amber", not_joined: "amber", inactive: "amber" };

export function journeyOf(p: PersonFacts, now: Date): Journey {
  const stage = stageOf(p);
  const problem = problemOf(p, stage, now);
  const lastActive = newest(p.lastSeen, p.courseActive);
  // Before joining, the problem says more than the stage; after, the stage leads and the problem is a second badge.
  const lead = problem && STAGES.indexOf(stage) < STAGES.indexOf("joined");
  return {
    ...p,
    stage,
    problem,
    lastActive,
    activeThisWeek: !!lastActive && ageDays(lastActive, now) < ACTIVE_DAYS,
    label: lead ? PROBLEM_LABEL[problem] : STAGE_LABEL[stage],
    tone: lead ? PROBLEM_TONE[problem] : STAGE_TONE[stage],
  };
}

export interface FunnelStep { stage: Stage; label: string; count: number }

/** How many reached each stage. Reaching a later stage counts for every one before it. */
export function journeyFunnel(people: readonly Journey[]): FunnelStep[] {
  const labels: Record<Stage, string> = { invited: "Added", emailed: "Email sent", joined: "Signed in", learning: "Started a course", completed: "Completed" };
  return STAGES.map((stage) => ({
    stage,
    label: labels[stage],
    count: people.filter((p) => STAGES.indexOf(p.stage) >= STAGES.indexOf(stage)).length,
  }));
}

/** Everyone with a problem, the most urgent kind first, then who has waited longest. */
export function atRisk(people: readonly Journey[]): Journey[] {
  return people
    .filter((p) => p.problem)
    .sort((a, b) =>
      PROBLEM_ORDER.indexOf(a.problem!) - PROBLEM_ORDER.indexOf(b.problem!) ||
      (newest(a.lastActive, a.addedAt) ?? "").localeCompare(newest(b.lastActive, b.addedAt) ?? ""),
    );
}

export interface Headline {
  people: number;
  joined: number;
  activeThisWeek: number;
  completed: number;
  needsAttention: number;
}

export function headline(people: readonly Journey[]): Headline {
  const at = (s: Stage) => STAGES.indexOf(s);
  return {
    people: people.length,
    joined: people.filter((p) => at(p.stage) >= at("joined")).length,
    activeThisWeek: people.filter((p) => p.activeThisWeek).length,
    completed: people.filter((p) => p.stage === "completed").length,
    needsAttention: people.filter((p) => p.problem).length,
  };
}

export interface TeamLine { teamId: string | null; team: string; people: number; joined: number; active: number; completed: number }

/** One line per team (and one for people on no team), largest first. */
export function teamBreakdown(people: readonly Journey[], noTeam = "No team"): TeamLine[] {
  const map = new Map<string, TeamLine>();
  for (const p of people) {
    const key = p.teamId ?? "";
    const line = map.get(key) ?? { teamId: p.teamId, team: p.teamName ?? noTeam, people: 0, joined: 0, active: 0, completed: 0 };
    line.people += 1;
    if (STAGES.indexOf(p.stage) >= STAGES.indexOf("joined")) line.joined += 1;
    if (p.activeThisWeek) line.active += 1;
    if (p.stage === "completed") line.completed += 1;
    map.set(key, line);
  }
  return [...map.values()].sort((a, b) => b.people - a.people || a.team.localeCompare(b.team));
}

/** The status filters on the Team page, each with what it holds. */
export type JourneyFilter = "all" | "not_joined" | "joined" | "learning" | "completed" | "attention" | "active";
export const JOURNEY_FILTERS: readonly { key: JourneyFilter; label: string }[] = [
  { key: "all", label: "Everyone" },
  { key: "not_joined", label: "Not signed in yet" },
  { key: "joined", label: "Signed in, not started" },
  { key: "learning", label: "Learning" },
  { key: "completed", label: "Completed" },
  { key: "active", label: "Active this week" },
  { key: "attention", label: "Needs attention" },
];

export function matchesFilter(p: Journey, f: JourneyFilter): boolean {
  switch (f) {
    case "all": return true;
    case "not_joined": return p.stage === "invited" || p.stage === "emailed";
    case "joined": return p.stage === "joined";
    case "learning": return p.stage === "learning";
    case "completed": return p.stage === "completed";
    case "active": return p.activeThisWeek;
    case "attention": return !!p.problem;
  }
}

/** A cell for a spreadsheet: quoted, and never read as a formula. */
export function csvCell(v: string | number | null): string {
  if (v === null) return "";
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const dateOnly = (iso: string | null) => (iso ? istDay(new Date(iso)) : null);

/** Everyone's journey as a CSV for HR, one person a row, dates in India time. */
export function journeyCsv(people: readonly Journey[]): string {
  const head = ["Name", "Email", "Team", "Status", "Needs attention", "Added", "Emails sent", "Last email", "Account set up", "First signed in", "Last active", "Active days", "Lessons passed", "Lessons in course", "Best final score"];
  const rows = people.map((p) => [
    p.name, p.email, p.teamName, STAGE_LABEL[p.stage], p.problem ? PROBLEM_LABEL[p.problem] : null,
    dateOnly(p.addedAt), p.sends, p.lastSend ? `${dateOnly(p.lastSend.at)} ${sendWords(p.lastSend)}` : null,
    dateOnly(p.setupAt), dateOnly(p.firstSeen), dateOnly(p.lastActive), p.activeDays,
    p.assigned ? p.lessonsPassed : null, p.assigned ? p.totalLessons : null, p.finalBest,
  ]);
  return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/** What happened to an email, in a few words. */
export function sendWords(s: Pick<LastSend, "outcome" | "delivery">): string {
  if (s.delivery === "bounced") return "bounced";
  if (s.delivery === "complained") return "marked as spam";
  if (s.outcome === "skipped") return "not sent: address blocked after an earlier bounce";
  if (s.outcome === "failed") return "failed to send";
  if (s.outcome === "pending") return "sending";
  if (s.delivery === "delivered") return "delivered";
  return "sent";
}

export const SEND_KIND_LABEL: Record<LastSend["kind"], string> = { invite: "Invite", resend: "Invite resent", auto_reminder: "Automatic reminder" };

export interface TimelineEvent { at: string; title: string; detail?: string; tone: Tone }

/** One person's events, newest first. */
export function sortTimeline(events: readonly TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((a, b) => b.at.localeCompare(a.at));
}

/** "today", "yesterday", "3 days ago", or the date: for a last-active column. */
export function agoWords(iso: string | null, now: Date): string {
  if (!iso) return "Never";
  const days = Math.floor((new Date(`${istDay(now)}T00:00:00Z`).getTime() - new Date(`${istDay(new Date(iso))}T00:00:00Z`).getTime()) / DAY);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}
