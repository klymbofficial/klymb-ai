import "server-only";
import type { HackathonConfig } from "@/data/hackathon";
import { announcementFor } from "@/data/hackathon/winners";
import { leaderboard, teamAiReview, teamJudgeScores, teamResults } from "@/lib/admin/hackathon-eval-data";
import { notesForTeam, plainError, rankAmong } from "@/lib/hackathon-results";
import type { CaseKind } from "@/lib/hackathon-eval";

/**
 * A team's own scorecard, once the winners are out (user, 27 Dec): its total,
 * its place in its problem, every test case's score with the reason, and the
 * judges' marks with their comments. Only ever built for the signed-in
 * member's own team; it holds no other team's marks, and of the hidden cases
 * only their titles, never their inputs or answers.
 */

export interface ScorecardCase {
  label: string;
  kind: CaseKind;
  /** Out of 100. */
  score: number;
  /** The judge's note, or why the team's API failed. */
  note: string | null;
}

export interface Scorecard {
  briefTitle: string;
  total: number;
  /** Its place in the problem. How many entries there were is never shown. */
  rank: number;
  /** The problem's best total. */
  best: number;
  tests: { points: number; max: number; breakdown: { label: string; points: number; max: number }[] } | null;
  cases: ScorecardCase[];
  judges: {
    points: number;
    /** Judges' marks, or the AI draft that stands in for teams no judge marked. */
    source: "judges" | "ai";
    marks: { label: string; value: number }[];
    notes: string[];
  } | null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export async function teamScorecard(teamId: string, h: HackathonConfig): Promise<Scorecard | null> {
  const { rows, cases } = await leaderboard(h);
  const me = rows.find((r) => r.teamId === teamId);
  if (!me || (!me.tests && me.judgePoints == null)) return null;
  // The Klymb team's own test entries count for no one's place.
  const skip = new Set(announcementFor(h.eventId)?.notCounted ?? []);
  const rivals = rows.filter((r) => r.briefId === me.briefId && (r.teamId === me.teamId || !skip.has(r.code)));
  const brief = cases[me.briefId];
  const [results, judged, ai] = await Promise.all([
    teamResults(teamId),
    teamJudgeScores(teamId, ""),
    me.judgeSource === "ai" ? teamAiReview(teamId) : Promise.resolve(null),
  ]);

  const byId = new Map(results.map((r) => [r.caseId, r]));
  const caseList: ScorecardCase[] = (brief?.cases ?? []).map((c) => {
    const r = byId.get(c.id);
    const label = "title" in c ? c.title : c.id;
    if (!r) return { label, kind: c.kind, score: 0, note: "Not run." };
    const judgeNote = typeof r.parts.note === "string" && r.parts.note.trim() ? r.parts.note.trim() : null;
    const apiNote = r.source === "auto"
      ? plainError(r.error) ?? (typeof r.parts.decision === "number" ? `Decision ${r.parts.decision} of 40, evidence ${r.parts.evidence} of 60.` : null)
      : null;
    return { label, kind: c.kind, score: r.score, note: judgeNote ?? apiNote };
  });

  const labelOf = (key: "product" | "prompting" | "polish") => h.criteria.find((c) => c.key === key)?.title ?? key;
  const keys = ["product", "prompting", "polish"] as const;
  let judges: Scorecard["judges"] = null;
  if (me.judgeSource === "judges" && judged.all.length) {
    judges = {
      points: me.judgePoints ?? 0,
      source: "judges",
      marks: keys.map((k) => ({ label: labelOf(k), value: round1(judged.all.reduce((n, s) => n + s[k], 0) / judged.all.length) })),
      notes: judged.all.map((s) => s.comment?.trim() ?? "").filter(Boolean),
    };
  } else if (me.judgeSource === "ai" && me.ai) {
    judges = {
      points: me.judgePoints ?? 0,
      source: "ai",
      marks: keys.map((k) => ({ label: labelOf(k), value: me.ai![k] })),
      notes: ai ? notesForTeam(ai.notes) : [],
    };
  }

  return {
    briefTitle: h.briefs.find((b) => b.id === me.briefId)?.title ?? me.briefId,
    total: me.total,
    rank: rankAmong(me.total, rivals.map((r) => r.total)),
    best: Math.max(...rivals.map((r) => r.total)),
    tests: me.tests ? { points: me.tests.points, max: me.tests.max, breakdown: me.tests.breakdown } : null,
    cases: caseList,
    judges,
  };
}
