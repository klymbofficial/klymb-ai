import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { ScoreForm } from "@/components/hackathon/AdminForms";
import { AiReviewButton, ApiRunner, ChecksForm, CopyBlock, RubricForm } from "@/components/hackathon/EvalForms";
import { ALL_HACKATHONS } from "@/data/hackathon";
import { requireAdmin } from "@/lib/admin/auth";
import { reviewConfigured, reviewModel } from "@/lib/admin/hackathon-ai-review";
import { entryForTeam, eventCases, teamAiReview, teamJudgeScores, teamResults, type CaseResult } from "@/lib/admin/hackathon-eval-data";
import { JUDGE_POINTS, judgeAverage, testTotal } from "@/lib/hackathon-eval";

export const dynamic = "force-dynamic";
// Running API cases and the AI review are server actions called from this page.
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const pts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function Saved({ r, me }: { r: CaseResult | undefined; me: string }) {
  if (!r) return <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-bold text-muted">Not done</span>;
  const who = r.source === "auto" ? "run automatically" : r.judgeEmail === me ? "marked by you" : "marked by another judge";
  return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">{pts(r.score)}/100 · {who}, {ist(r.updatedAt)}</span>;
}

/**
 * One entry's evaluation (user, 22 Dec): its links, the AI's draft, the
 * judge's own marks, and every test case for its brief, run automatically or
 * marked by hand.
 */
export default async function EvaluateTeamPage({ params }: { params: Promise<{ teamId: string }> }) {
  const admin = await requireAdmin();
  const { teamId } = await params;
  if (!UUID.test(teamId)) notFound();
  const entry = await entryForTeam(teamId);
  if (!entry) notFound();
  const h = ALL_HACKATHONS.find((x) => x.eventId === entry.eventId);
  if (!h) notFound();
  const [cases, results, ai, judges] = await Promise.all([eventCases(h.eventId), teamResults(teamId), teamAiReview(teamId), teamJudgeScores(teamId, admin.email)]);
  const brief = cases[entry.briefId];
  const briefTitle = h.briefs.find((b) => b.id === entry.briefId)?.title ?? entry.briefId;
  const byId = new Map(results.map((r) => [r.caseId, r]));
  const tests = brief ? testTotal(brief, results) : null;
  const avg = judgeAverage(judges.all);
  // Until an admin marks the team, the AI draft stands in for the judges (as on the leaderboard).
  const judgePoints = avg ?? (ai ? ai.product + ai.prompting + ai.polish : null);

  return (
    <>
      <PageTitle
        eyebrow={`Evaluate · ${h.shortName}`}
        title={entry.label}
        intro={`Team ${entry.code} · ${briefTitle}`}
        actions={<Link href={`/admin/hackathon/evaluate?event=${h.slug}`} className="rounded-lg border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-paper">Back to leaderboard</Link>}
      />

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Tests</p>
          <p className="display nums text-4xl">{tests ? `${pts(tests.points)}/${tests.max}` : "—"}</p>
          {tests && <p className="text-xs text-muted">{tests.done} of {tests.total} done · {tests.breakdown.map((b) => `${b.label} ${pts(b.points)}/${b.max}`).join(" · ")}</p>}
        </div>
        <div className="card p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Judges</p>
          <p className="display nums text-4xl">{judgePoints != null ? `${pts(judgePoints)}/${JUDGE_POINTS}` : "—"}</p>
          <p className="text-xs text-muted">{avg != null ? `${judges.all.length} judge${judges.all.length === 1 ? "" : "s"}${judges.mine ? ", including you" : ""}` : ai ? "AI draft, until a judge marks" : "0 judges"}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Total</p>
          <p className="display nums text-4xl">{pts(Math.round(((tests?.points ?? 0) + (judgePoints ?? 0)) * 100) / 100)}<span className="text-xl text-muted">/100</span></p>
        </div>
      </section>

      <section className="mb-6 rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">Entry</h2>
        <div className="mt-2 flex flex-wrap gap-4 text-sm">
          {h.entryFields.map((f) => {
            const url = { repoUrl: entry.repoUrl, liveUrl: entry.liveUrl, aiLogUrl: entry.aiLogUrl }[f.key];
            return url ? <a key={f.key} href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{f.short}: {url.replace(/^https?:\/\//, "").slice(0, 60)}</a> : null;
          })}
        </div>
        {entry.notes && <p className="mt-2 text-sm"><span className="font-bold">Notes: </span>{entry.notes}</p>}
      </section>

      <section className="mb-6 rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">Judge marks</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Your own marks, out of 10 each: {h.criteria.map((c) => c.title.toLowerCase()).join(", ")}.
          {ai && !judges.mine ? " Filled in from the AI's draft below: check them before you save." : ""}
        </p>
        <ScoreForm teamId={teamId} mine={judges.mine} suggested={ai} labels={Object.fromEntries(h.criteria.map((c) => [c.key, c.title]))} />

        <div className="mt-6 border-t border-line/20 pt-4">
          <h3 className="font-extrabold">AI draft</h3>
          {ai ? (
            <div className="mt-2">
              <p className="text-sm nums">
                {h.criteria.map((c) => `${c.title} ${ai[c.key as "product" | "prompting" | "polish"]}/10`).join(" · ")} · <span className="font-bold">{ai.product + ai.prompting + ai.polish}/30</span>
              </p>
              <p className="mt-1 text-xs text-muted">
                {ai.model}, {ist(ai.createdAt)} IST · README {ai.checks.readme ? "found" : "missing"} · {h.slug === "xpectrum-workflows" ? "build journal" : "PROMPTS.md"} {ai.checks.prompts ? "found" : "missing"}
                {" "}· AI log {String(ai.checks.aiLog)} · live link {typeof ai.checks.live === "number" ? `HTTP ${ai.checks.live}` : String(ai.checks.live)}
              </p>
              <p className="mt-3 whitespace-pre-wrap rounded-md border border-line/30 bg-paper p-3 text-sm">{ai.notes}</p>
            </div>
          ) : <p className="mt-1 text-sm text-muted">No AI draft yet.</p>}
          <div className="mt-3">
            {reviewConfigured() ? <AiReviewButton teamId={teamId} again={!!ai} /> : <p className="text-xs text-muted">AI review is off: add OPENROUTER_API_KEY to the environment (model {reviewModel()}).</p>}
          </div>
        </div>
      </section>

      <section className="rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">Test cases</h2>
        {!brief ? (
          <p className="mt-2 text-sm text-muted">No cases uploaded for {briefTitle} yet. Upload them on the <Link href={`/admin/hackathon/evaluate?event=${h.slug}`} className="underline">leaderboard</Link>.</p>
        ) : brief.method === "api" ? (
          <>
            <p className="mt-1 mb-4 text-sm text-muted">Each case is sent to <code className="text-xs">{brief.endpoint}</code> on the team&apos;s live URL, one at a time, with 30 seconds to answer. A timeout, an error or an invalid reply scores zero.</p>
            <ApiRunner teamId={teamId} cases={brief.cases.map((c) => ({ id: c.id, kind: c.kind, done: byId.has(c.id) }))} />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
                  <tr><th className="py-2 pr-3 font-bold">Case</th><th className="py-2 pr-3 font-bold">Expected</th><th className="py-2 pr-3 font-bold">Reply</th><th className="py-2 pr-3 text-right font-bold">Score</th></tr>
                </thead>
                <tbody>
                  {brief.cases.map((c) => {
                    const r = byId.get(c.id);
                    const reply = (r?.response && typeof r.response === "object" ? r.response : null) as { decision?: unknown; evidence?: unknown } | null;
                    return (
                      <tr key={c.id} className="border-b border-line/20 align-top">
                        <td className="py-2 pr-3">
                          <details>
                            <summary className="cursor-pointer font-semibold">{c.id} <span className="text-xs font-normal text-muted">{c.kind}</span></summary>
                            <p className="mt-1 text-xs text-muted">{c.rule}</p>
                            <p className="mt-1 text-xs font-semibold">{c.input.question}</p>
                            <ol className="mt-1 max-h-60 overflow-auto text-xs">{c.input.documents.map((d) => <li key={d.id}><span className="font-bold">{d.id}</span> {d.text}</li>)}</ol>
                          </details>
                        </td>
                        <td className="py-2 pr-3 text-xs">{c.expected.decision}<span className="block text-muted">{c.expected.evidence.map((s) => s.join(", ")).join("  or  ")}</span></td>
                        <td className="py-2 pr-3 text-xs">
                          {!r ? <span className="text-muted">Not run</span> : r.error ? <span className="text-error">{r.error}</span> : <>{String(reply?.decision ?? "")}<span className="block text-muted">{Array.isArray(reply?.evidence) ? reply.evidence.join(", ") : ""}</span></>}
                          {r && typeof r.parts.ms === "number" && <span className="block text-muted">{(r.parts.ms / 1000).toFixed(1)} s</span>}
                        </td>
                        <td className="py-2 pr-3 text-right font-bold nums">{r ? pts(r.score) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 mb-4 text-sm text-muted">
              {brief.method === "rubric"
                ? "Copy each case into the team's app (their README says how), compare the answer with what's expected, and mark each part."
                : "Run each test through the team's published workflow, compare with what's expected, and tick each check it passed."}
            </p>
            <ol className="flex flex-col gap-3">
              {brief.cases.map((c) => {
                const r = byId.get(c.id);
                return (
                  <li key={c.id} className="rounded-card border border-line/30">
                    <details>
                      <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-2 p-4 [&::-webkit-details-marker]:hidden">
                        <span className="font-extrabold">{c.id} · {c.title} <span className="text-xs font-normal text-muted">{c.kind}{c.pairedWith ? ` · paired with ${c.pairedWith}` : ""}</span></span>
                        <Saved r={r} me={admin.email} />
                      </summary>
                      <div className="flex flex-col gap-4 border-t border-line/20 p-4">
                        <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Input</p><CopyBlock text={c.input} /></div>
                        <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Expected</p><p className="whitespace-pre-wrap rounded-md border border-line/30 bg-paper p-3 text-xs leading-relaxed">{c.expected}</p></div>
                        {brief.method === "rubric"
                          ? <RubricForm teamId={teamId} caseId={c.id} parts={brief.parts} saved={r?.parts ?? null} />
                          : <ChecksForm teamId={teamId} caseId={c.id} checks={(c.checks ?? []).map((n) => ({ n, label: brief.checks[n - 1] }))} saved={r?.parts ?? null} />}
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>
    </>
  );
}
