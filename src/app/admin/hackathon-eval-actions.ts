"use server";

import { revalidatePath } from "next/cache";
import { ALL_HACKATHONS, hackathonBySlug } from "@/data/hackathon";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { askModel, gatherMaterials, reviewConfigured } from "@/lib/admin/hackathon-ai-review";
import { entryForTeam, eventCases, saveAiReview, saveCaseFile, saveCaseResult } from "@/lib/admin/hackathon-eval-data";
import { callTeamApi } from "@/lib/admin/hackathon-runner";
import { parseCaseFile, scoreApiReply, scoreChecks, scoreRubric, type CaseScore } from "@/lib/hackathon-eval";

/**
 * The hackathon evaluation's actions (user, 22 Dec), for /admin/hackathon/evaluate.
 * Admins only, as the judge marks are; every change is in the audit log.
 */

export type EvalResult = { ok: true; message?: string } | { ok: false; message: string };

const paths = (teamId?: string) => {
  revalidatePath("/admin/hackathon/evaluate");
  revalidatePath("/admin/hackathon");
  if (teamId) revalidatePath(`/admin/hackathon/evaluate/${teamId}`);
};

/** Stores an uploaded case file for one event, replacing the briefs it contains. */
export async function uploadHackathonCases(eventSlug: string, text: string): Promise<EvalResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const h = hackathonBySlug(eventSlug);
  if (!h) return { ok: false, message: "That hackathon could not be found." };
  if (text.length > 900_000) return { ok: false, message: "That file is too large (over 900 KB)." };
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, message: "That file is not valid JSON." }; }
  const parsed = parseCaseFile(raw, h.eventId, h.briefs.map((b) => b.id));
  if (!parsed.ok) return parsed;
  const saved = await saveCaseFile(parsed.file, admin.email);
  if (!saved.ok) return { ok: false, message: "The cases could not be saved." };
  const counts = Object.entries(parsed.file.briefs).map(([id, b]) => `${h.briefs.find((x) => x.id === id)?.title ?? id}: ${b.cases.length}`);
  await logAdmin(admin, "hackathon.cases", h.eventId, { briefs: Object.keys(parsed.file.briefs), rescored: saved.rescored });
  paths();
  return { ok: true, message: `Saved ${counts.join(" · ")}.${saved.rescored ? ` Re-scored ${saved.rescored} saved API replies against the new answers.` : ""}` };
}

export interface RunOutcome { caseId: string; score: number; error: string | null; ms: number }

/**
 * Sends up to five cases, one after another, to the team's API and scores
 * each reply. The page calls this in small batches so each call stays well
 * inside the function time limit, and shows progress between them.
 */
export async function runApiCases(teamId: string, caseIds: string[]): Promise<{ ok: true; results: RunOutcome[] } | { ok: false; message: string }> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  if (!Array.isArray(caseIds) || caseIds.length === 0 || caseIds.length > 5) return { ok: false, message: "Send one to five cases at a time." };
  const entry = await entryForTeam(teamId);
  if (!entry) return { ok: false, message: "That team has no entry." };
  const brief = (await eventCases(entry.eventId))[entry.briefId];
  if (!brief || brief.method !== "api") return { ok: false, message: "This team's brief is not run through an API." };
  const results: RunOutcome[] = [];
  for (const id of caseIds) {
    const c = brief.cases.find((x) => x.id === id);
    if (!c) continue;
    const call = await callTeamApi(entry.liveUrl, brief.endpoint, c.input);
    const s: CaseScore = call.error ? { score: 0, parts: { decision: 0, evidence: 0 }, error: call.error } : scoreApiReply(c, call.reply);
    await saveCaseResult(teamId, c.id, c.kind, { ...s, parts: { ...s.parts, ms: call.ms } }, { source: "auto", judgeEmail: null, response: call.error ? undefined : call.reply });
    results.push({ caseId: c.id, score: s.score, error: s.error, ms: call.ms });
  }
  await logAdmin(admin, "hackathon.case-run", teamId, { cases: results.map((r) => r.caseId) });
  paths(teamId);
  return { ok: true, results };
}

/** A judge's rubric marks for one case they ran by hand. */
export async function markRubricCase(teamId: string, caseId: string, form: FormData): Promise<EvalResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const entry = await entryForTeam(teamId);
  if (!entry) return { ok: false, message: "That team has no entry." };
  const brief = (await eventCases(entry.eventId))[entry.briefId];
  const c = brief?.method === "rubric" ? brief.cases.find((x) => x.id === caseId) : null;
  if (!brief || brief.method !== "rubric" || !c) return { ok: false, message: "That case could not be found." };
  const s = scoreRubric(brief.parts, Object.fromEntries(brief.parts.map((p) => [p.key, form.get(p.key)])));
  if (!s) return { ok: false, message: `Give every part a whole number from 0 to its maximum (${brief.parts.map((p) => `${p.label} ${p.max}`).join(", ")}).` };
  const note = String(form.get("note") ?? "").trim().slice(0, 300);
  if (!(await saveCaseResult(teamId, c.id, c.kind, { ...s, parts: note ? { ...s.parts, note } : s.parts }, { source: "judge", judgeEmail: admin.email }))) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, "hackathon.case-mark", teamId, { case: c.id, score: s.score });
  paths(teamId);
  return { ok: true, message: `Saved: ${s.score}/100.` };
}

/** A judge's pass or fail on each check one test covers. */
export async function markCheckCase(teamId: string, caseId: string, passed: number[], note: string): Promise<EvalResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const entry = await entryForTeam(teamId);
  if (!entry) return { ok: false, message: "That team has no entry." };
  const brief = (await eventCases(entry.eventId))[entry.briefId];
  const c = brief?.method === "checks" ? brief.cases.find((x) => x.id === caseId) : null;
  if (!c) return { ok: false, message: "That test could not be found." };
  const s = scoreChecks(c, Array.isArray(passed) ? passed.filter((n) => Number.isInteger(n)) : []);
  const why = typeof note === "string" ? note.trim().slice(0, 300) : "";
  if (!(await saveCaseResult(teamId, c.id, c.kind, { ...s, parts: why ? { ...s.parts, note: why } : s.parts }, { source: "judge", judgeEmail: admin.email }))) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, "hackathon.case-mark", teamId, { case: c.id, passed: s.parts });
  paths(teamId);
  return { ok: true, message: `Saved: ${Object.values(s.parts).filter(Boolean).length} of ${c.checks?.length ?? 0} checks passed.` };
}

/** Asks the free model for a first read of one entry, and keeps its draft marks. */
export async function runAiReview(teamId: string): Promise<EvalResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  if (!reviewConfigured()) return { ok: false, message: "Add OPENROUTER_API_KEY to the environment to use the AI review." };
  const entry = await entryForTeam(teamId);
  if (!entry) return { ok: false, message: "That team has no entry." };
  const h = ALL_HACKATHONS.find((x) => x.eventId === entry.eventId);
  if (!h) return { ok: false, message: "That hackathon could not be found." };
  const materials = await gatherMaterials(h, entry);
  const r = await askModel(materials.text);
  if (!r.ok) return r;
  if (!(await saveAiReview(teamId, { model: r.model, product: r.product, prompting: r.prompting, polish: r.polish, notes: r.notes, checks: materials.checks, createdBy: admin.email }))) {
    return { ok: false, message: "The review could not be saved." };
  }
  await logAdmin(admin, "hackathon.ai-review", teamId, { model: r.model });
  paths(teamId);
  return { ok: true, message: `Drafted by ${r.model}: ${r.product + r.prompting + r.polish}/30.` };
}
