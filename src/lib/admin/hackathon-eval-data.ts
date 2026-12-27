import "server-only";
import type { HackathonConfig } from "@/data/hackathon";
import { db } from "@/lib/db/client";
import { judgeAverage, scoreApiReply, testTotal, type BriefCases, type CaseFile, type CaseKind, type CaseScore, type SavedResult, type TestTotal } from "@/lib/hackathon-eval";

/**
 * The evaluation's storage (user, 22 Dec): the hidden cases per brief, each
 * team's result per case, and the AI's draft marks. For the admin pages, and
 * for a member's own scorecard (lib/hackathon-scorecard): every caller checks
 * the session first, and the scorecard passes on only that member's team.
 */

/** Postgres: no such table. Code can go live before its migration. */
const UNDEFINED_TABLE = "42P01";
const logRead = (what: string, e: { code?: string } | null) => { if (e && e.code !== UNDEFINED_TABLE) console.error(`hackathon eval ${what} read failed:`, e.code); };

export type StoredBrief = BriefCases & { uploadedAt: string; uploadedBy: string };

/** One event's cases, by brief id. Empty until a file is uploaded. */
export async function eventCases(eventId: string): Promise<Record<string, StoredBrief>> {
  const sql = db();
  if (!sql) return {};
  const { data, error } = await sql.rows<{ brief_id: string; data: BriefCases; uploaded_by: string; uploaded_at: string }>`
    select brief_id, data, uploaded_by, uploaded_at from course.hackathon_cases where event_id = ${eventId}
  `;
  logRead("cases", error);
  return Object.fromEntries((data ?? []).map((r) => [r.brief_id, { ...r.data, uploadedAt: new Date(r.uploaded_at).toISOString(), uploadedBy: r.uploaded_by }]));
}

/**
 * Stores every brief in the file, replacing that brief's earlier cases. Saved
 * API replies are scored again against the new answers, so fixing a case
 * corrects every team's score without calling their apps again.
 */
export async function saveCaseFile(file: CaseFile, by: string): Promise<{ ok: true; rescored: number } | { ok: false }> {
  const sql = db();
  if (!sql) return { ok: false };
  for (const [briefId, brief] of Object.entries(file.briefs)) {
    const { error } = await sql.run`
      insert into course.hackathon_cases (event_id, brief_id, data, uploaded_by)
      values (${file.event}, ${briefId}, ${JSON.stringify(brief)}::jsonb, ${by})
      on conflict (event_id, brief_id) do update set data = excluded.data, uploaded_by = excluded.uploaded_by, uploaded_at = now()
    `;
    if (error) { console.error("hackathon cases save failed:", error.code); return { ok: false }; }
  }
  let rescored = 0;
  for (const [briefId, brief] of Object.entries(file.briefs)) {
    if (brief.method !== "api") continue;
    const { data, error } = await sql.rows<{ team_id: string; case_id: string; response: unknown }>`
      select r.team_id, r.case_id, r.response
        from course.hackathon_case_results r
        join course.hackathon_entries e on e.team_id = r.team_id
        join course.hackathon_teams t on t.id = r.team_id
       where t.event_id = ${file.event} and e.brief_id = ${briefId} and r.source = 'auto' and r.response is not null
    `;
    if (error) { console.error("hackathon rescore read failed:", error.code); continue; }
    for (const row of data ?? []) {
      const c = brief.cases.find((x) => x.id === row.case_id);
      if (!c) continue;
      const s = scoreApiReply(c, row.response);
      const { error: e } = await sql.run`
        update course.hackathon_case_results set score = ${s.score}, parts = ${JSON.stringify(s.parts)}::jsonb, error = ${s.error}, kind = ${c.kind}
         where team_id = ${row.team_id} and case_id = ${row.case_id}
      `;
      if (!e) rescored += 1;
    }
  }
  return { ok: true, rescored };
}

export interface CaseResult extends SavedResult {
  kind: CaseKind;
  response: unknown;
  error: string | null;
  source: "auto" | "judge";
  judgeEmail: string | null;
  updatedAt: string;
}

/** Every saved case result for one team. */
export async function teamResults(teamId: string): Promise<CaseResult[]> {
  const sql = db();
  if (!sql) return [];
  const { data, error } = await sql.rows<{ case_id: string; kind: CaseKind; score: string; parts: Record<string, unknown>; response: unknown; error: string | null; source: "auto" | "judge"; judge_email: string | null; updated_at: string }>`
    select case_id, kind, score, parts, response, error, source, judge_email, updated_at from course.hackathon_case_results where team_id = ${teamId}
  `;
  logRead("results", error);
  return (data ?? []).map((r) => ({
    caseId: r.case_id, kind: r.kind, score: Number(r.score), parts: r.parts, response: r.response, error: r.error,
    source: r.source, judgeEmail: r.judge_email, updatedAt: new Date(r.updated_at).toISOString(),
  }));
}

/** Saves one case's result, replacing any earlier one. */
export async function saveCaseResult(teamId: string, caseId: string, kind: CaseKind, s: CaseScore, extra: { source: "auto" | "judge"; judgeEmail: string | null; response?: unknown }) {
  const sql = db();
  if (!sql) return false;
  const response = extra.response === undefined ? null : JSON.stringify(extra.response);
  const { error } = await sql.run`
    insert into course.hackathon_case_results (team_id, case_id, kind, score, parts, response, error, source, judge_email)
    values (${teamId}, ${caseId}, ${kind}, ${s.score}, ${JSON.stringify(s.parts)}::jsonb, ${response}::jsonb, ${s.error?.slice(0, 300) ?? null}, ${extra.source}, ${extra.judgeEmail})
    on conflict (team_id, case_id) do update set
      kind = excluded.kind, score = excluded.score, parts = excluded.parts, response = excluded.response,
      error = excluded.error, source = excluded.source, judge_email = excluded.judge_email, updated_at = now()
  `;
  if (error) console.error("hackathon case result save failed:", error.code);
  return !error;
}

export interface AiReview {
  model: string;
  product: number;
  prompting: number;
  polish: number;
  notes: string;
  checks: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
}

const toReview = (r: { model: string; product: number; prompting: number; polish: number; notes: string; checks: Record<string, unknown>; created_by: string; created_at: string }): AiReview => ({
  model: r.model, product: r.product, prompting: r.prompting, polish: r.polish, notes: r.notes, checks: r.checks, createdBy: r.created_by, createdAt: new Date(r.created_at).toISOString(),
});

export async function teamAiReview(teamId: string): Promise<AiReview | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.row<Parameters<typeof toReview>[0]>`
    select model, product, prompting, polish, notes, checks, created_by, created_at from course.hackathon_ai_reviews where team_id = ${teamId}
  `;
  logRead("ai review", error);
  return data ? toReview(data) : null;
}

export async function saveAiReview(teamId: string, r: Omit<AiReview, "createdAt">) {
  const sql = db();
  if (!sql) return false;
  const { error } = await sql.run`
    insert into course.hackathon_ai_reviews (team_id, model, product, prompting, polish, notes, checks, created_by)
    values (${teamId}, ${r.model.slice(0, 120)}, ${r.product}, ${r.prompting}, ${r.polish}, ${r.notes.slice(0, 4000)}, ${JSON.stringify(r.checks)}::jsonb, ${r.createdBy})
    on conflict (team_id) do update set
      model = excluded.model, product = excluded.product, prompting = excluded.prompting, polish = excluded.polish,
      notes = excluded.notes, checks = excluded.checks, created_by = excluded.created_by, created_at = now()
  `;
  if (error) console.error("hackathon ai review save failed:", error.code);
  return !error;
}

export interface EvalEntry {
  teamId: string;
  code: string;
  label: string;
  briefId: string;
  repoUrl: string;
  liveUrl: string;
  aiLogUrl: string;
  notes: string | null;
}

/** One event's teams that submitted an entry, oldest first. Labels use the team name, else its leader's name, else its code. */
export async function eventEntries(eventId: string): Promise<EvalEntry[]> {
  const sql = db();
  if (!sql) return [];
  const { data, error } = await sql.rows<{ team_id: string; code: string; name: string | null; leader: string | null; brief_id: string; repo_url: string; live_url: string; ai_log_url: string; notes: string | null }>`
    select t.id as team_id, t.code, t.name,
           (select m.name from course.hackathon_members m where m.team_id = t.id order by m.is_leader desc, m.created_at limit 1) as leader,
           e.brief_id, e.repo_url, e.live_url, e.ai_log_url, e.notes
      from course.hackathon_entries e join course.hackathon_teams t on t.id = e.team_id
     where t.event_id = ${eventId}
     order by t.created_at
  `;
  logRead("entries", error);
  return (data ?? []).map((r) => ({ teamId: r.team_id, code: r.code, label: r.name || r.leader || r.code, briefId: r.brief_id, repoUrl: r.repo_url, liveUrl: r.live_url, aiLogUrl: r.ai_log_url, notes: r.notes }));
}

export interface LeaderRow extends EvalEntry {
  tests: TestTotal | null;
  judges: number;
  judgeAverage: number | null;
  ai: { product: number; prompting: number; polish: number } | null;
  /** The judge points the total uses: the judges' average, or the AI draft's sum while no judge has marked. */
  judgePoints: number | null;
  judgeSource: "judges" | "ai" | null;
  /** Test points plus judgePoints: out of 100. */
  total: number;
  place: number | null;
}

/** Every entry of one event with its test points, judge average and AI draft, best total first. */
export async function leaderboard(h: HackathonConfig): Promise<{ rows: LeaderRow[]; cases: Record<string, StoredBrief> }> {
  const sql = db();
  if (!sql) return { rows: [], cases: {} };
  const event = h.eventId;
  const [entries, cases, results, scores, reviews, places] = await Promise.all([
    eventEntries(event),
    eventCases(event),
    sql.rows<{ team_id: string; case_id: string; score: string; parts: Record<string, unknown> }>`
      select r.team_id, r.case_id, r.score, r.parts from course.hackathon_case_results r join course.hackathon_teams t on t.id = r.team_id where t.event_id = ${event}
    `,
    sql.rows<{ team_id: string; product: number; prompting: number; polish: number }>`
      select s.team_id, s.product, s.prompting, s.polish from course.hackathon_scores s join course.hackathon_teams t on t.id = s.team_id where t.event_id = ${event}
    `,
    sql.rows<{ team_id: string; product: number; prompting: number; polish: number }>`
      select a.team_id, a.product, a.prompting, a.polish from course.hackathon_ai_reviews a join course.hackathon_teams t on t.id = a.team_id where t.event_id = ${event}
    `,
    sql.rows<{ team_id: string; place: number }>`select team_id, place from course.hackathon_results where event_id = ${event}`,
  ]);
  for (const [what, r] of [["results", results], ["scores", scores], ["reviews", reviews], ["places", places]] as const) logRead(what, r.error);
  const rows = entries.map((e): LeaderRow => {
    const brief = cases[e.briefId];
    const mine = (results.data ?? []).filter((r) => r.team_id === e.teamId).map((r) => ({ caseId: r.case_id, score: Number(r.score), parts: r.parts }));
    const tests = brief ? testTotal(brief, mine) : null;
    const s = (scores.data ?? []).filter((x) => x.team_id === e.teamId);
    const avg = judgeAverage(s);
    const ai = (reviews.data ?? []).find((x) => x.team_id === e.teamId) ?? null;
    // Decided 22 Dec: the AI draft stands in for the judges until an admin marks the team.
    const judgePoints = avg ?? (ai ? ai.product + ai.prompting + ai.polish : null);
    return {
      ...e, tests, judges: s.length, judgeAverage: avg,
      ai: ai ? { product: ai.product, prompting: ai.prompting, polish: ai.polish } : null,
      judgePoints, judgeSource: avg != null ? "judges" : ai ? "ai" : null,
      total: Math.round(((tests?.points ?? 0) + (judgePoints ?? 0)) * 100) / 100,
      place: (places.data ?? []).find((p) => p.team_id === e.teamId)?.place ?? null,
    };
  });
  rows.sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
  return { rows, cases };
}

/** One team's entry and its event, or null when the team has no entry. */
export async function entryForTeam(teamId: string): Promise<(EvalEntry & { eventId: string }) | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.row<{ event_id: string; team_id: string; code: string; name: string | null; leader: string | null; brief_id: string; repo_url: string; live_url: string; ai_log_url: string; notes: string | null }>`
    select t.event_id, t.id as team_id, t.code, t.name,
           (select m.name from course.hackathon_members m where m.team_id = t.id order by m.is_leader desc, m.created_at limit 1) as leader,
           e.brief_id, e.repo_url, e.live_url, e.ai_log_url, e.notes
      from course.hackathon_entries e join course.hackathon_teams t on t.id = e.team_id
     where t.id = ${teamId}
  `;
  logRead("entry", error);
  if (!data) return null;
  return { eventId: data.event_id, teamId: data.team_id, code: data.code, label: data.name || data.leader || data.code, briefId: data.brief_id, repoUrl: data.repo_url, liveUrl: data.live_url, aiLogUrl: data.ai_log_url, notes: data.notes };
}

/** Which cases each team already has a result for. */
export async function teamResultIds(teamIds: string[]): Promise<Map<string, Set<string>>> {
  const out = new Map<string, Set<string>>();
  const sql = db();
  if (!sql || !teamIds.length) return out;
  const { data, error } = await sql.rows<{ team_id: string; case_id: string }>`
    select team_id, case_id from course.hackathon_case_results where team_id = any(${teamIds}::uuid[])
  `;
  logRead("result ids", error);
  for (const r of data ?? []) {
    if (!out.has(r.team_id)) out.set(r.team_id, new Set());
    out.get(r.team_id)!.add(r.case_id);
  }
  return out;
}

/** Every judge's marks for one team, and this judge's own. */
export async function teamJudgeScores(teamId: string, judgeEmail: string) {
  const sql = db();
  if (!sql) return { all: [], mine: null };
  const { data, error } = await sql.rows<{ judge_email: string; product: number; prompting: number; polish: number; comment: string | null }>`
    select judge_email, product, prompting, polish, comment from course.hackathon_scores where team_id = ${teamId}
  `;
  logRead("judge scores", error);
  const all = data ?? [];
  const m = all.find((s) => s.judge_email === judgeEmail);
  return { all, mine: m ? { product: m.product, prompting: m.prompting, polish: m.polish, comment: m.comment } : null };
}
