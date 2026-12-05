import Link from "next/link";
import { CopyLink, LinkForm, ResultsForm, ScoreForm } from "@/components/hackathon/AdminForms";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { site } from "@/data/config";
import { HACKATHON, HACKATHONS, hackathonBySlug } from "@/data/hackathon";
import { requireAdmin } from "@/lib/admin/auth";
import { adminLinks, adminTeams } from "@/lib/admin/hackathon";
import { canManageCollegeLinks } from "@/lib/hackathon-validate";

export const dynamic = "force-dynamic";

/**
 * One hackathon at a time (tabs switch with ?event=): its teams and entries,
 * each judge's scores, and the winners. Under them, the college links shared
 * by both hackathons, with clicks and registrations per event.
 */
export default async function AdminHackathonPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const admin = await requireAdmin();
  const h = hackathonBySlug((await searchParams).event ?? "") ?? HACKATHON;
  // College links are for the Klymb company account only; other admins never get the data.
  const showLinks = canManageCollegeLinks(admin.email);
  const [{ teams, interest, published }, links] = await Promise.all([adminTeams(admin.email, h), showLinks ? adminLinks() : Promise.resolve([])]);
  const entries = teams.filter((t) => t.entry);
  const label = (t: (typeof teams)[number]) => t.name || t.members[0]?.name || t.code;
  const current = Object.fromEntries(teams.filter((t) => t.place).map((t) => [t.place!, t.id]));

  return (
    <>
      <PageTitle eyebrow="Hackathon" title={h.name} intro={`Event ${h.eventId}. Scores are out of 10 on each criterion: ${h.criteria.map((c) => c.title.toLowerCase()).join(", ")}. Teams are sorted by their average total out of 30.`} />
      <nav aria-label="Choose a hackathon" className="mb-6 flex flex-wrap gap-2">
        {HACKATHONS.map((x) => (
          <Link key={x.slug} href={`/admin/hackathon?event=${x.slug}`} aria-current={x.slug === h.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${x.slug === h.slug ? "border-ink bg-ink text-paper" : "border-line/50"}`}>
            {x.shortName}
          </Link>
        ))}
        {showLinks && <a href="#college-links" className="rounded-full border border-line/50 px-4 py-1.5 text-sm font-bold">College links</a>}
      </nav>
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <StatTile label="Waiting for dates" value={String(interest)} />
        <StatTile label="Teams" value={String(teams.length)} />
        <StatTile label="People" value={String(teams.reduce((n, t) => n + t.members.length, 0))} />
        <StatTile label="Entries" value={String(entries.length)} />
      </div>

      {teams.length === 0 ? (
        <EmptyState title="No teams yet" body="Teams appear here once registration opens and people sign up. Set the event's dates in src/data/hackathon/index.ts." />
      ) : (
        <ol className="flex flex-col gap-4">
          {teams.map((t) => (
            <li key={t.id} className="rounded-card border border-line/30 bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="text-lg font-extrabold">{label(t)} <span className="text-sm font-normal text-muted">· {t.code}{t.place ? ` · #${t.place}` : ""}</span></p>
                <p className="text-sm font-bold">{t.average != null ? `${t.average}/30 from ${t.judges} judge${t.judges === 1 ? "" : "s"}` : "Not scored"}</p>
              </div>
              <p className="mt-1 text-sm text-muted">{t.members.map((m) => `${m.name}${m.isLeader ? " (leader)" : ""}, ${m.college}`).join(" · ")}</p>
              {t.entry ? (
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <span className="font-semibold">{h.briefs.find((b) => b.id === t.entry!.briefId)?.title ?? t.entry.briefId}</span>
                  {h.entryFields.map((f) => <a key={f.key} href={t.entry![f.key]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{f.short}</a>)}
                </div>
              ) : <p className="mt-3 text-sm text-muted">No entry yet.</p>}
              {t.entry?.notes && <p className="mt-2 text-sm"><span className="font-bold">Notes: </span>{t.entry.notes}</p>}
              {t.entry && <div className="mt-4 border-t border-line/20 pt-4"><ScoreForm teamId={t.id} mine={t.mine} labels={Object.fromEntries(h.criteria.map((c) => [c.key, c.title]))} /></div>}
            </li>
          ))}
        </ol>
      )}

      {entries.length > 0 && (
        <section className="mt-10 rounded-card border border-line/30 bg-card p-5">
          <h2 className="text-lg font-extrabold">Winners {published ? <span className="text-sm font-normal text-muted">· published</span> : null}</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Pick up to three. Publishing shows them on /hackathons and on each winner&apos;s team page.</p>
          <ResultsForm eventSlug={h.slug} teams={entries.map((t) => ({ id: t.id, label: `${label(t)}${t.average != null ? ` (${t.average}/30)` : ""}` }))} current={current} />
        </section>
      )}

      {showLinks && <section id="college-links" className="mt-10 scroll-mt-6 rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">College links</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Give each college its own link. It opens the page with both hackathons and remembers the college for 30 days, so everyone who registers after opening it is counted here, whether they start a team or join one.
        </p>
        <LinkForm origin={site.url} />
        {links.length === 0 ? (
          <p className="mt-5 text-sm text-muted">No college links yet.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-2 pr-4 font-bold">College</th>
                  <th className="py-2 pr-4 font-bold">Link</th>
                  <th className="py-2 pr-4 text-right font-bold">Clicks</th>
                  {HACKATHONS.map((x) => <th key={x.eventId} className="py-2 pr-4 text-right font-bold">{x.shortName.replace(/ Hackathon$/, "")}</th>)}
                  <th className="py-2 text-right font-bold">Registered</th>
                </tr>
              </thead>
              <tbody>
                {links.map((l) => (
                  <tr key={l.slug} className="border-b border-line/20 align-top">
                    <td className="py-2.5 pr-4 font-semibold">{l.label}</td>
                    <td className="py-2.5 pr-4"><CopyLink url={`${site.url}/h/${l.slug}`} /></td>
                    <td className="py-2.5 pr-4 text-right nums">{l.clicks}</td>
                    {HACKATHONS.map((x) => <td key={x.eventId} className="py-2.5 pr-4 text-right nums">{l.registered[x.eventId] ?? 0}</td>)}
                    <td className="py-2.5 text-right font-bold nums">{l.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>}
    </>
  );
}
