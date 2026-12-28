import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { BulkRunner, CaseUpload } from "@/components/hackathon/EvalForms";
import { ALL_HACKATHONS, HACKATHON, hackathonBySlug } from "@/data/hackathon";
import { requireAdmin } from "@/lib/admin/auth";
import { reviewConfigured, reviewModel } from "@/lib/admin/hackathon-ai-review";
import { leaderboard, teamResultIds } from "@/lib/admin/hackathon-eval-data";
import { JUDGE_POINTS } from "@/lib/hackathon-eval";

export const dynamic = "force-dynamic";
// The bulk buttons call server actions from this page, one small batch at a time.
export const maxDuration = 300;

const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const pts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/**
 * The evaluation leaderboard (user, 22 Dec): every entry's test points, the
 * judges' average and the AI's draft, ranked by the total out of 100. The
 * hidden cases are uploaded here, and the slow jobs (every team's API cases,
 * every missing AI review) run from here in batches.
 */
export default async function EvaluatePage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  await requireAdmin();
  const h = hackathonBySlug((await searchParams).event ?? "") ?? HACKATHON;
  const { rows, cases } = await leaderboard(h);
  const done = await teamResultIds(rows.map((r) => r.teamId));
  const briefTitle = (id: string) => h.briefs.find((b) => b.id === id)?.title ?? id;
  const apiTeams = rows.flatMap((r) => {
    const b = cases[r.briefId];
    if (b?.method !== "api") return [];
    const have = done.get(r.teamId) ?? new Set<string>();
    return [{ teamId: r.teamId, label: r.label, caseIds: b.cases.filter((c) => !have.has(c.id)).map((c) => c.id) }];
  });
  const needAi = rows.filter((r) => !r.ai).map((r) => ({ teamId: r.teamId, label: r.label, caseIds: [] }));
  // Vibe Code: 50 qualifying + 20 live. Xpectrum: seven checks × 10.
  const testMax = 70;

  return (
    <>
      <PageTitle
        eyebrow="Hackathon · Evaluate"
        title={h.name}
        intro={`${h.scoring} Teams are ranked by test points (up to ${testMax}) plus the judges' average (up to ${JUDGE_POINTS}); until a judge marks a team, its AI draft counts instead. A case not yet run or marked counts as zero.`}
        actions={<Link href={`/admin/hackathon?event=${h.slug}`} className="rounded-lg border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-paper">Back to teams</Link>}
      />
      <nav aria-label="Choose a hackathon" className="mb-6 flex flex-wrap gap-2">
        {ALL_HACKATHONS.map((x) => (
          <Link key={x.slug} href={`/admin/hackathon/evaluate?event=${x.slug}`} aria-current={x.slug === h.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${x.slug === h.slug ? "border-ink bg-ink text-paper" : "border-line/50"}`}>
            {x.shortName}
          </Link>
        ))}
      </nav>

      <section className="mb-8 rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">Test cases</h2>
        <p className="mt-1 mb-4 max-w-3xl text-sm text-muted">
          The cases and their answers are hidden: this repo is public, so they are never committed. Build them with
          {" "}<code className="text-xs">scripts/hackathon-cases.ts</code> and upload the event&apos;s file here. Uploading again replaces those briefs, and saved API replies are scored again against the new answers.
        </p>
        <div className="mb-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
              <tr><th className="py-2 pr-4 font-bold">Brief</th><th className="py-2 pr-4 font-bold">How it is tested</th><th className="py-2 pr-4 text-right font-bold">Cases</th><th className="py-2 font-bold">Uploaded</th></tr>
            </thead>
            <tbody>
              {h.briefs.map((b) => {
                const c = cases[b.id];
                return (
                  <tr key={b.id} className="border-b border-line/20">
                    <td className="py-2.5 pr-4 font-semibold">{b.title}</td>
                    <td className="py-2.5 pr-4">{!c ? <span className="text-muted">Not uploaded</span> : c.method === "api" ? `Sent to ${c.endpoint}` : c.method === "rubric" ? "Judges mark each case on the rubric" : "Judges tick the seven checks per test"}</td>
                    <td className="py-2.5 pr-4 text-right nums">{c ? `${c.cases.filter((x) => x.kind === "qualifying").length} + ${c.cases.filter((x) => x.kind === "live").length} live` : "—"}</td>
                    <td className="py-2.5 text-muted">{c ? `${ist(c.uploadedAt)} IST` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <CaseUpload eventSlug={h.slug} fileName={`${h.slug}.json`} />
      </section>

      <div className="mb-3 flex flex-wrap items-start justify-between gap-4">
        <h2 className="text-lg font-extrabold">Leaderboard</h2>
        <div className="flex flex-wrap gap-4">
          {apiTeams.length > 0 && <BulkRunner kind="api" teams={apiTeams} label="Run API cases not yet run, every team" />}
          {reviewConfigured()
            ? <BulkRunner kind="ai" teams={needAi} label="AI review every team without one" />
            : <p className="max-w-xs text-xs text-muted">AI review is off: add OPENROUTER_API_KEY (free at openrouter.ai) to the environment. Model: {reviewModel()}.</p>}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No entries yet" body="Teams appear here once they submit an entry." />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line/30 bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="py-2 pl-4 pr-3 font-bold">#</th>
                <th className="py-2 pr-4 font-bold">Team</th>
                <th className="hidden py-2 pr-4 font-bold lg:table-cell">Brief</th>
                <th className="py-2 pr-4 text-right font-bold">Tests</th>
                <th className="py-2 pr-4 text-right font-bold">Judges</th>
                <th className="py-2 pr-4 text-right font-bold">AI draft</th>
                <th className="py-2 pr-4 text-right font-bold">Total /100</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.teamId} className="border-b border-line/20 align-top">
                  <td className="py-2.5 pl-4 pr-3 font-bold nums">{i + 1}{r.place ? <span className="block text-xs font-normal text-muted">place {r.place}</span> : null}</td>
                  <td className="py-2.5 pr-4">
                    <Link href={`/admin/hackathon/evaluate/${r.teamId}`} className="font-semibold underline underline-offset-2">{r.label}</Link>
                    <span className="block text-xs text-muted">{r.code}</span>
                  </td>
                  <td className="hidden py-2.5 pr-4 lg:table-cell">{briefTitle(r.briefId)}</td>
                  <td className="py-2.5 pr-4 text-right nums">
                    {r.tests ? <>{pts(r.tests.points)}/{r.tests.max}<span className="block text-xs text-muted">{r.tests.done} of {r.tests.total} done</span></> : <span className="text-muted">No cases</span>}
                  </td>
                  <td className="py-2.5 pr-4 text-right nums">
                    {r.judgePoints != null ? <>{pts(r.judgePoints)}/{JUDGE_POINTS}<span className="block text-xs text-muted">{r.judgeSource === "ai" ? "AI draft" : `${r.judges} judge${r.judges === 1 ? "" : "s"}`}</span></> : <span className="text-muted">Not scored</span>}
                  </td>
                  <td className="py-2.5 pr-4 text-right nums text-muted">{r.ai ? `${r.ai.product + r.ai.prompting + r.ai.polish}/${JUDGE_POINTS}` : "—"}</td>
                  <td className="py-2.5 pr-4 text-right text-lg font-extrabold nums">{pts(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-muted">The AI draft is not counted: it only pre-fills a judge&apos;s marks on the team page. Publish the winners from the teams page.</p>
    </>
  );
}
