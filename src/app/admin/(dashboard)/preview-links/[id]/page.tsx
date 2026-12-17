import Link from "next/link";
import { notFound } from "next/navigation";
import { renamePreviewLinkAction, setPreviewLinkAction } from "@/app/admin/preview-link-actions";
import { CopyText } from "@/components/admin/CopyText";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { requireAdmin } from "@/lib/admin/auth";
import { buildReport, duration, type PreviewReport, type Step, type Visit } from "@/lib/trust-ops/preview-report";
import { getPreviewLink, previewLinkEvents, previewLinkUrl, siteOrigin } from "@/lib/trust-ops/preview-links";

export const metadata = { title: "Preview link" };
export const dynamic = "force-dynamic";

const TZ = "Asia/Kolkata";
const input = "border border-line/60 bg-white px-3 py-2 text-sm font-normal focus:border-ink focus:outline-none";
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: TZ });
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: TZ });
const pass = (passed: boolean) => (passed ? <span className="font-semibold text-[#15803d]">passed</span> : <span className="text-muted">not passed</span>);

function StepLine({ s }: { s: Step }) {
  if (s.kind === "page") return <>Opened <strong>{s.label}</strong>{s.seconds ? <span className="text-muted"> · {duration(s.seconds)}</span> : null}</>;
  if (s.kind === "video") return <>Watched the <strong>{s.label}</strong> <span className="text-muted">· {s.reached ? `to ${s.reached}%` : "started it"}</span></>;
  return <>Took the <strong>{s.label}</strong> · {s.percent}%, {pass(s.passed)}</>;
}

function VisitCard({ v, browser }: { v: Visit; browser: number }) {
  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-bold">{when(v.start)}</h3>
        <p className="text-sm text-muted">{[v.seconds ? `${duration(v.seconds)} active` : null, v.place, v.device, `browser ${browser}`].filter(Boolean).join(" · ")}</p>
      </div>
      <ol className="mt-3 flex flex-col gap-1.5 border-l-2 border-line/30 pl-4 text-sm">
        {v.steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="w-16 shrink-0 tabular-nums text-muted">{clock(s.at)}</span>
            <span className="min-w-0"><StepLine s={s} /></span>
          </li>
        ))}
      </ol>
    </li>
  );
}

function ModulesTable({ r }: { r: PreviewReport }) {
  return (
    <section aria-labelledby="modules-title" className="card overflow-hidden">
      <h2 id="modules-title" className="border-b border-line/25 px-5 py-4 text-sm font-extrabold uppercase tracking-[0.14em]">Module by module</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line/25 text-xs text-muted">
            <tr>
              <th className="px-5 py-2.5 font-semibold">Module</th>
              <th className="px-3 py-2.5 text-right font-semibold">Time</th>
              <th className="px-3 py-2.5 text-right font-semibold">Lessons opened</th>
              <th className="px-3 py-2.5 text-right font-semibold">Video watched</th>
              <th className="px-3 py-2.5 font-semibold">Module check</th>
              <th className="px-5 py-2.5 text-right font-semibold">Labs tried</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/20">
            {r.modules.map((m) => (
              <tr key={m.no} className={m.opened || m.video !== null || m.check ? "" : "text-muted"}>
                <td className="px-5 py-3"><span className="font-bold">Module {m.no}</span> · {m.title}</td>
                <td className="px-3 py-3 text-right tabular-nums">{m.seconds ? duration(m.seconds) : "—"}</td>
                <td className="px-3 py-3 text-right tabular-nums">{m.lessonsOpened} of {m.lessons}</td>
                <td className="px-3 py-3 text-right tabular-nums">{m.video === null ? "—" : `${m.video}%`}</td>
                <td className="px-3 py-3">{m.check ? <>best {m.check.best}%, {pass(m.check.passed)} <span className="text-muted">· {m.check.tries} {m.check.tries === 1 ? "try" : "tries"}</span></> : "—"}</td>
                <td className="px-5 py-3 text-right tabular-nums">{m.labsTried || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TestsTable({ r }: { r: PreviewReport }) {
  return (
    <section aria-labelledby="tests-title" className="card overflow-hidden">
      <h2 id="tests-title" className="border-b border-line/25 px-5 py-4 text-sm font-extrabold uppercase tracking-[0.14em]">Checks, labs and the final</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line/25 text-xs text-muted">
            <tr>
              <th className="px-5 py-2.5 font-semibold">Test</th>
              <th className="px-3 py-2.5 text-right font-semibold">Tries</th>
              <th className="px-3 py-2.5 text-right font-semibold">Best</th>
              <th className="px-3 py-2.5 font-semibold">Result</th>
              <th className="px-5 py-2.5 font-semibold">Last tried</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/20">
            {r.tests.map((t) => (
              <tr key={t.path}>
                <td className="px-5 py-3 font-semibold">{t.label}</td>
                <td className="px-3 py-3 text-right tabular-nums">{t.tries}</td>
                <td className="px-3 py-3 text-right tabular-nums">{t.best}%</td>
                <td className="px-3 py-3">{pass(t.passed)}</td>
                <td className="px-5 py-3 whitespace-nowrap text-muted">{when(t.lastAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/**
 * One client's preview link (user, 17 Dec): the link to copy, rename or
 * switch off, then what they did: a summary, module by module, every test
 * they scored, and each sitting as a timeline, newest first. Times in IST.
 */
export default async function PreviewLinkPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const link = await getPreviewLink(id);
  if (!link) notFound();
  const [events, origin] = await Promise.all([previewLinkEvents(id), siteOrigin()]);
  const url = previewLinkUrl(link, origin);
  const r = events ? buildReport(events) : null;
  const browsers = new Map<string, number>();
  for (const v of r ? [...r.visits].reverse() : []) if (!browsers.has(v.visitor)) browsers.set(v.visitor, browsers.size + 1);
  const testsTaken = r?.tests.reduce((s, t) => s + t.tries, 0) ?? 0;

  return (
    <>
      <PageTitle
        eyebrow="Preview links"
        title={link.client}
        intro={`Made ${when(link.created_at)}${link.created_by ? ` by ${link.created_by}` : ""}.${link.code ? "" : " The first link: its code is the CONTENT_INTEGRITY_PREVIEW_CODE setting in Vercel."}`}
        actions={<Link href="/admin/preview-links" className="text-sm font-semibold underline underline-offset-4">All preview links</Link>}
      />

      {sp.new && <p role="status" className="mb-5 border-2 border-[#bfe5cc] bg-[#e7f6ec] p-4 text-sm font-semibold text-[#14532d]">Link made. Copy it and send it to {link.client}. What they do on it shows below.</p>}
      {sp.error && <p role="alert" className="mb-5 border-2 border-error bg-error-tint p-4 text-sm font-semibold text-error">{sp.error === "name" ? "Type the client's name, up to 80 characters." : "That couldn't be saved. Try again in a minute."}</p>}

      <section aria-label="The link" className="card mb-6 flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          {link.revoked_at ? <span className="bg-error-tint px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-error">Off since {when(link.revoked_at)}</span> : <span className="bg-[#e7f6ec] px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-[#14532d]">On</span>}
          {url ? <code className="min-w-0 flex-1 break-all text-sm">{url}</code> : <span className="text-sm text-muted">The code isn&apos;t set on this server.</span>}
          {url && !link.revoked_at && <CopyText text={url} />}
          {url && !link.revoked_at && <a href={url} target="_blank" rel="noreferrer" className="border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-surface">Open</a>}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line/25 pt-4">
          <form action={renamePreviewLinkAction} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="id" value={link.id} />
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Client name
              <input name="client" required maxLength={80} defaultValue={link.client} autoComplete="off" className={input} />
            </label>
            <button type="submit" className="border border-line/60 px-3 py-2 text-xs font-bold uppercase tracking-wider hover:bg-surface">Rename</button>
          </form>
          <form action={setPreviewLinkAction}>
            <input type="hidden" name="id" value={link.id} />
            <input type="hidden" name="on" value={link.revoked_at ? "1" : "0"} />
            <button type="submit" className={link.revoked_at ? "bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper" : "border-2 border-error px-4 py-2 text-xs font-bold uppercase tracking-wider text-error hover:bg-error-tint"}>
              {link.revoked_at ? "Switch back on" : "Switch off"}
            </button>
          </form>
        </div>
        {!link.revoked_at && <p className="text-xs text-muted">Switching off takes effect at once: the link then shows &quot;page not found&quot;. You can switch it back on.</p>}
      </section>

      {!r ? (
        <p role="alert" className="border-2 border-error bg-error-tint p-4 text-sm font-semibold text-error">This link&apos;s activity can&apos;t be loaded right now. Reload in a minute.</p>
      ) : r.visits.length === 0 ? (
        <EmptyState title="Not opened yet" body="Once the client opens the link, each visit shows here: pages opened, time spent, videos watched and scores." />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatTile label="Visits" value={r.visits.length} hint={`${r.browsers} ${r.browsers === 1 ? "browser" : "browsers"}`} />
            <StatTile label="Time in the course" value={duration(r.seconds)} hint="while the page was in view" />
            <StatTile label="Modules opened" value={`${r.modulesOpened} of 8`} />
            <StatTile label="Videos watched" value={r.videosStarted} hint="module videos played" />
            <StatTile label="Tests taken" value={testsTaken} hint={`${r.tests.filter((t) => t.passed).length} passed`} />
          </div>
          <p className="text-sm text-muted">First opened {r.firstAt ? when(r.firstAt) : "—"} · last active {r.lastAt ? when(r.lastAt) : "—"}.</p>
          <ModulesTable r={r} />
          {r.tests.length > 0 && <TestsTable r={r} />}
          <section aria-labelledby="visits-title">
            <h2 id="visits-title" className="mb-3 text-sm font-extrabold uppercase tracking-[0.14em]">Visits, newest first</h2>
            <ol className="flex flex-col gap-3">
              {r.visits.map((v) => <VisitCard key={v.id} v={v} browser={browsers.get(v.visitor) ?? 1} />)}
            </ol>
          </section>
        </div>
      )}
    </>
  );
}
