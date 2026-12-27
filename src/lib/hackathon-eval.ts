/**
 * Hackathon evaluation (user, 22 Dec): the rules that turn test cases and
 * judge marks into one score out of 100. Pure, so the tests can hold it to the
 * scoring each event published on its page.
 *
 *   Vibe Code   qualifying cases up to 50, live cases up to 20, judges up to 30
 *   Xpectrum    seven checks, 10 each from the share of tests passed, judges up to 30
 *
 * The cases themselves are hidden: this repo is public, so they are uploaded
 * on /admin/hackathon/evaluate as one file and kept in course.hackathon_cases.
 * This module only reads and checks that file; it never contains a case.
 */

export type CaseKind = "qualifying" | "live";

/** A case sent to a team's API (Context War): the request body, and the accepted answers. */
export interface ApiCase {
  id: string;
  kind: CaseKind;
  /** Which rule of the brief the case tests, for the judges' eyes only. */
  rule?: string;
  input: { case_id: string; question: string; documents: { id: string; text: string }[] };
  /** The right decision, and every evidence set that counts as a best answer. */
  expected: { decision: string; evidence: string[][] };
}

/** A case a judge runs by hand through the team's app, then marks. */
export interface JudgeCase {
  id: string;
  kind: CaseKind;
  title: string;
  /** What the judge enters into the team's app. */
  input: string;
  /** What a correct answer looks like, and how to award each part. */
  expected: string;
  /** For pass/fail checks: which of the brief's checks (1 to 7) this test covers. */
  checks?: number[];
  /** Another case with similar wording and different facts, whose result must differ. */
  pairedWith?: string;
}

export interface RubricPart { key: string; label: string; max: number }

export type BriefCases =
  | { method: "api"; endpoint: string; cases: ApiCase[] }
  | { method: "rubric"; parts: RubricPart[]; cases: JudgeCase[] }
  | { method: "checks"; checks: string[]; cases: JudgeCase[] };

/** The uploaded file: one event's cases, by brief id. */
export interface CaseFile { event: string; briefs: Record<string, BriefCases> }

/** Points for the test cases, as each event's page publishes them. */
export const CASE_POINTS = { qualifying: 50, live: 20 } as const;
export const CHECK_POINTS = 10;
export const JUDGE_POINTS = 30;

const CASE_ID = /^[A-Za-z0-9-]{1,40}$/;
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown, max = 20_000): x is string => typeof x === "string" && x.trim().length > 0 && x.length <= max;

/**
 * Reads an uploaded case file for one event. Every brief must belong to the
 * event, every case id be unique within its brief, and every expected answer
 * refer only to records that the case contains, so a typo can't make a case
 * impossible to pass.
 */
export function parseCaseFile(raw: unknown, eventId: string, briefIds: readonly string[]): { ok: true; file: CaseFile } | { ok: false; message: string } {
  if (!isObj(raw) || !isObj(raw.briefs)) return { ok: false, message: "The file needs an \"event\" and a \"briefs\" object." };
  if (raw.event !== eventId) return { ok: false, message: `This file is for event "${String(raw.event)}", not ${eventId}. Switch the event tab first.` };
  const briefs: Record<string, BriefCases> = {};
  for (const [briefId, b] of Object.entries(raw.briefs)) {
    const where = `Brief "${briefId}"`;
    if (!briefIds.includes(briefId)) return { ok: false, message: `${where} is not one of this event's briefs (${briefIds.join(", ")}).` };
    if (!isObj(b) || !Array.isArray(b.cases) || b.cases.length === 0) return { ok: false, message: `${where} has no cases.` };
    const seen = new Set<string>();
    for (const c of b.cases as unknown[]) {
      if (!isObj(c) || typeof c.id !== "string" || !CASE_ID.test(c.id)) return { ok: false, message: `${where}: every case needs an id of letters, digits and dashes.` };
      if (seen.has(c.id)) return { ok: false, message: `${where}: case ${c.id} appears twice.` };
      seen.add(c.id);
      if (c.kind !== "qualifying" && c.kind !== "live") return { ok: false, message: `${where}: case ${c.id} needs a kind of "qualifying" or "live".` };
    }
    if (b.method === "api") {
      if (!isStr(b.endpoint, 200) || !b.endpoint.startsWith("/")) return { ok: false, message: `${where}: an API brief needs an endpoint like /api/context-war.` };
      for (const c of b.cases as ApiCase[]) {
        const docs = isObj(c.input) && Array.isArray(c.input.documents) ? c.input.documents : null;
        if (!docs || !docs.length || docs.length > 60 || !docs.every((d) => isObj(d) && isStr(d.id, 20) && isStr(d.text, 4000))) return { ok: false, message: `${where}: case ${c.id} needs its documents, each with an id and text.` };
        if (!isStr(c.input.question, 1000) || c.input.case_id !== c.id) return { ok: false, message: `${where}: case ${c.id} needs a question, and its case_id must match its id.` };
        const ids = new Set(docs.map((d) => d.id));
        if (!isObj(c.expected) || !DECISIONS.includes(c.expected.decision as Decision)) return { ok: false, message: `${where}: case ${c.id} needs an expected decision of ${DECISIONS.join(", ")}.` };
        const sets = c.expected.evidence;
        if (!Array.isArray(sets) || !sets.length || !sets.every((s) => Array.isArray(s) && s.length >= 1 && s.length <= 5 && s.every((id) => ids.has(id)) && new Set(s).size === s.length)) {
          return { ok: false, message: `${where}: case ${c.id}'s expected evidence must be sets of 1 to 5 distinct ids from its documents.` };
        }
      }
      briefs[briefId] = { method: "api", endpoint: b.endpoint, cases: b.cases as ApiCase[] };
    } else if (b.method === "rubric" || b.method === "checks") {
      for (const c of b.cases as JudgeCase[]) {
        if (!isStr(c.title, 200) || !isStr(c.input) || !isStr(c.expected)) return { ok: false, message: `${where}: case ${c.id} needs a title, an input and an expected answer.` };
      }
      if (b.method === "rubric") {
        const parts = b.parts;
        if (!Array.isArray(parts) || !parts.length || !parts.every((p) => isObj(p) && isStr(p.key, 40) && isStr(p.label, 120) && Number.isInteger(p.max) && (p.max as number) > 0)) return { ok: false, message: `${where}: a rubric needs parts, each with a key, a label and a whole-number max.` };
        if ((parts as RubricPart[]).reduce((n, p) => n + p.max, 0) !== 100) return { ok: false, message: `${where}: the rubric's parts must add up to 100.` };
        briefs[briefId] = { method: "rubric", parts: parts as RubricPart[], cases: b.cases as JudgeCase[] };
      } else {
        const checks = b.checks;
        if (!Array.isArray(checks) || !checks.length || !checks.every((x) => isStr(x, 200))) return { ok: false, message: `${where}: list the brief's checks.` };
        for (const c of b.cases as JudgeCase[]) {
          if (c.kind !== "qualifying") return { ok: false, message: `${where}: check-based tests are all qualifying; ${c.id} is not.` };
          if (!Array.isArray(c.checks) || !c.checks.length || !c.checks.every((n) => Number.isInteger(n) && n >= 1 && n <= checks.length)) return { ok: false, message: `${where}: test ${c.id} must list the checks it covers, 1 to ${checks.length}.` };
        }
        const covered = new Set((b.cases as JudgeCase[]).flatMap((c) => c.checks!));
        if (covered.size !== checks.length) return { ok: false, message: `${where}: every check must appear in at least one test.` };
        briefs[briefId] = { method: "checks", checks: checks as string[], cases: b.cases as JudgeCase[] };
      }
    } else {
      return { ok: false, message: `${where} needs a method of "api", "rubric" or "checks".` };
    }
  }
  if (!Object.keys(briefs).length) return { ok: false, message: "The file has no briefs." };
  return { ok: true, file: { event: eventId, briefs } };
}

// ── Context War: a case sent to the team's API ────────────────

export const DECISIONS = ["eligible", "ineligible", "insufficient_info"] as const;
type Decision = (typeof DECISIONS)[number];

export interface CaseScore { score: number; parts: Record<string, number | boolean | string>; error: string | null }

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Scores one reply, as the brief publishes it: a correct decision earns 40;
 * evidence earns up to 60 independently, 120 × matching IDs ÷ (submitted +
 * expected), against the best of the accepted sets. Duplicate, unknown or
 * missing IDs, more than five, or a decision outside the three, earn zero.
 */
export function scoreApiReply(c: ApiCase, reply: unknown): CaseScore {
  const zero = (error: string): CaseScore => ({ score: 0, parts: { decision: 0, evidence: 0 }, error });
  if (!isObj(reply)) return zero("The reply was not a JSON object.");
  if (typeof reply.decision !== "string" || !DECISIONS.includes(reply.decision as Decision)) return zero(`decision must be one of ${DECISIONS.join(", ")}.`);
  const ev = reply.evidence;
  if (!Array.isArray(ev) || ev.length < 1 || ev.length > 5) return zero("evidence must list 1 to 5 document IDs.");
  if (!ev.every((x) => typeof x === "string")) return zero("evidence must be document ID strings.");
  if (new Set(ev).size !== ev.length) return zero("evidence repeats an ID.");
  const known = new Set(c.input.documents.map((d) => d.id));
  const unknown = (ev as string[]).find((x) => !known.has(x));
  if (unknown) return zero(`evidence names ${unknown.slice(0, 20)}, which is not in the case.`);
  const decision = reply.decision === c.expected.decision ? 40 : 0;
  const evidence = Math.max(...c.expected.evidence.map((set) => {
    const match = (ev as string[]).filter((x) => set.includes(x)).length;
    return (120 * match) / (ev.length + set.length);
  }));
  return { score: round2(decision + evidence), parts: { decision, evidence: round2(evidence) }, error: null };
}

// ── Judge-run cases ───────────────────────────────────────────

/** A judge's marks on one rubric case: whole numbers from 0 to each part's max. */
export function scoreRubric(parts: RubricPart[], marks: Record<string, unknown>): CaseScore | null {
  const out: Record<string, number> = {};
  for (const p of parts) {
    const raw = marks[p.key];
    const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isInteger(n) || n < 0 || n > p.max) return null;
    out[p.key] = n;
  }
  return { score: Object.values(out).reduce((a, b) => a + b, 0), parts: out, error: null };
}

/** A judge's pass or fail on each check a test covers. The score is the share passed, for display; totals go by check. */
export function scoreChecks(c: JudgeCase, passed: readonly number[]): CaseScore {
  const covers = c.checks ?? [];
  const parts = Object.fromEntries(covers.map((n) => [String(n), passed.includes(n)]));
  const n = covers.filter((x) => passed.includes(x)).length;
  return { score: covers.length ? round2((100 * n) / covers.length) : 0, parts, error: null };
}

// ── Totals ────────────────────────────────────────────────────

export interface SavedResult { caseId: string; score: number; parts: Record<string, unknown> }

export interface TestTotal {
  /** Points from test cases: up to 70. */
  points: number;
  max: number;
  /** Cases with a saved result, and cases in all. */
  done: number;
  total: number;
  /** Per part of the total, for the leaderboard: qualifying and live, or one per check. */
  breakdown: { label: string; points: number; max: number }[];
}

/**
 * A team's test points for its brief. A case with no result yet counts as
 * zero, so the total only rises as cases are run; `done` says how far along.
 */
export function testTotal(brief: BriefCases, results: SavedResult[]): TestTotal {
  const byId = new Map(results.map((r) => [r.caseId, r]));
  const done = brief.cases.filter((c) => byId.has(c.id)).length;
  if (brief.method === "checks") {
    const breakdown = brief.checks.map((label, i) => {
      const n = i + 1;
      const tests = brief.cases.filter((c) => c.checks!.includes(n));
      const passed = tests.filter((c) => byId.get(c.id)?.parts[String(n)] === true).length;
      return { label, points: tests.length ? round2((CHECK_POINTS * passed) / tests.length) : 0, max: CHECK_POINTS };
    });
    return { points: round2(breakdown.reduce((a, b) => a + b.points, 0)), max: CHECK_POINTS * brief.checks.length, done, total: brief.cases.length, breakdown };
  }
  const part = (kind: CaseKind) => {
    const cases = brief.cases.filter((c) => c.kind === kind);
    const mean = cases.length ? cases.reduce((n, c) => n + (byId.get(c.id)?.score ?? 0), 0) / cases.length : 0;
    return { label: kind === "qualifying" ? "Qualifying cases" : "Live cases", points: round2((mean / 100) * CASE_POINTS[kind]), max: CASE_POINTS[kind] };
  };
  const breakdown = [part("qualifying"), part("live")];
  return { points: round2(breakdown[0].points + breakdown[1].points), max: CASE_POINTS.qualifying + CASE_POINTS.live, done, total: brief.cases.length, breakdown };
}

/** The mean of every judge's total out of 30, or null before anyone has scored. */
export function judgeAverage(scores: { product: number; prompting: number; polish: number }[]): number | null {
  if (!scores.length) return null;
  return round2(scores.reduce((n, s) => n + s.product + s.prompting + s.polish, 0) / scores.length);
}

// ── Reaching a team's live URL ────────────────────────────────

/**
 * Whether the server may send a request to this URL: https, a public host
 * name, no credentials and no raw IP address. The URLs are typed by
 * contestants, so this keeps the runner off localhost and private networks.
 */
export function safePublicUrl(raw: string): URL | null {
  let u: URL;
  try { u = new URL(raw); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password) return null;
  const host = u.hostname.toLowerCase();
  if (!host.includes(".") || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost") || host === "localhost") return null;
  if (/^\d+(\.\d+){3}$/.test(host) || host.startsWith("[")) return null;
  if (u.port && u.port !== "443") return null;
  return u;
}

/** Whether an address a host name resolves to is private, loopback or link-local, so a public-looking name can't point the runner inside a network. */
export function isPrivateAddress(ip: string): boolean {
  const v4 = ip.startsWith("::ffff:") ? ip.slice(7) : ip;
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(v4);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224;
  }
  const v6 = ip.toLowerCase();
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("ff");
}

// ── The AI pre-review ────────────────────────────────────────

/** owner and repo from a github.com URL, or null. */
export function githubRepo(url: string): { owner: string; repo: string } | null {
  const m = /^https:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})(?:[/?#]|$)/.exec(url.trim());
  return m ? { owner: m[1], repo: m[2].replace(/\.git$/, "") } : null;
}

const mark = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.min(10, Math.round(x))) : null);

/** Reads a model reply that should be the JSON above, with or without a code fence around it. */
export function readReview(content: string): { product: number; prompting: number; polish: number; notes: string } | null {
  const start = content.indexOf("{"), end = content.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let v: Record<string, unknown>;
  try { v = JSON.parse(content.slice(start, end + 1)); } catch { return null; }
  const [product, prompting, polish] = [mark(v.product), mark(v.prompting), mark(v.polish)];
  if (product == null || prompting == null || polish == null || typeof v.notes !== "string") return null;
  return { product, prompting, polish, notes: v.notes.trim().slice(0, 4000) };
}

