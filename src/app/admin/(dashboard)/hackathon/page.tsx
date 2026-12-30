import Link from "next/link";
import { CopyLink, LinkForm, PostCountsForm, ResultsForm } from "@/components/hackathon/AdminForms";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { StatTile } from "@/components/admin/StatTile";
import { site } from "@/data/config";
import { ALL_HACKATHONS, HACKATHON, hackathonBySlug } from "@/data/hackathon";
import { POST_CONTEST } from "@/data/hackathon/post-contest";
import { requireAdmin } from "@/lib/admin/auth";
import { adminDaily, adminLinks, adminTeams } from "@/lib/admin/hackathon";
import { leaderboard } from "@/lib/admin/hackathon-eval-data";
import { AdminTeamList } from "@/components/hackathon/AdminTeamList";
import { DailyRegistrations } from "@/components/hackathon/DailyRegistrations";
import { CERTIFICATE_EVENTS } from "@/lib/hackathon-certificate/wording";
import { adminContestPosts } from "@/lib/hackathon-posts";
import { canManageCollegeLinks } from "@/lib/hackathon-validate";

export const dynamic = "force-dynamic";

/**
 * One hackathon at a time (tabs switch with ?event=): its teams and entries,
 * each judge's scores, and the winners. Under them, the college links shared
 * by every hackathon, with clicks and registrations per event.
 */
export default async function AdminHackathonPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const admin = await requireAdmin();
  const h = hackathonBySlug((await searchParams).event ?? "") ?? HACKATHON;
  // College links are for the Klymb company account only; other admins never get the data.
  const showLinks = canManageCollegeLinks(admin.email);
  // Email and phone, and the CSV with them, are for the same account.
  const [{ teams, interest, published, titles }, links, daily, board, posts] = await Promise.all([
    adminTeams(admin.email, h, showLinks),
    showLinks ? adminLinks() : Promise.resolve([]),
    showLinks ? adminDaily() : Promise.resolve([]),
    leaderboard(h),
    adminContestPosts(showLinks),
  ]);
  // Winners are picked from the evaluation's ranking: test points plus the judges' average, out of 100.
  const totals = new Map(board.rows.map((r) => [r.teamId, r.total]));
  const entries = teams.filter((t) => t.entry);
  const label = (t: (typeof teams)[number]) => t.name || t.members[0]?.name || t.code;
  const current = Object.fromEntries(teams.filter((t) => t.place).map((t) => [t.place!, t.id]));

  return (
    <>
      <PageTitle eyebrow="Hackathon" title={h.name} intro={`Event ${h.eventId}. Scores are out of 10 on each criterion: ${h.criteria.map((c) => c.title.toLowerCase()).join(", ")}. Teams are sorted by their average total out of 30.`} />
      <nav aria-label="Choose a hackathon" className="mb-6 flex flex-wrap gap-2">
        {ALL_HACKATHONS.map((x) => (
          <Link key={x.slug} href={`/admin/hackathon?event=${x.slug}`} aria-current={x.slug === h.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${x.slug === h.slug ? "border-ink bg-ink text-paper" : "border-line/50"}`}>
            {x.shortName}
          </Link>
        ))}
        <Link href={`/admin/hackathon/evaluate?event=${h.slug}`} className="rounded-full border border-red-deep px-4 py-1.5 text-sm font-bold text-red-deep">Evaluate entries</Link>
        {CERTIFICATE_EVENTS[h.eventId] && <Link href={`/admin/hackathon/certificates?event=${h.slug}`} className="rounded-full border border-line/50 px-4 py-1.5 text-sm font-bold">Certificates</Link>}
        <a href="#linkedin-posts" className="rounded-full border border-line/50 px-4 py-1.5 text-sm font-bold">LinkedIn posts</a>
        {showLinks && <a href="#college-links" className="rounded-full border border-line/50 px-4 py-1.5 text-sm font-bold">College links</a>}
      </nav>
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <StatTile label="Waiting for dates" value={String(interest)} />
        <StatTile label="Teams" value={String(teams.length)} />
        <StatTile label="People" value={String(teams.reduce((n, t) => n + t.members.length, 0))} />
        <StatTile label="Entries" value={String(entries.length)} />
      </div>

      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold">Teams</h2>
        {showLinks && teams.length > 0 && (
          <a href={`/admin/hackathon/export?event=${h.slug}`} className="rounded-lg border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-paper">Download CSV</a>
        )}
      </div>
      {teams.length === 0 ? (
        <EmptyState title="No teams yet" body="Teams appear here once registration opens and people sign up. Set the event's dates in src/data/hackathon/index.ts." />
      ) : (
        <AdminTeamList
          teams={teams}
          entryFields={h.entryFields.map((f) => ({ key: f.key, short: f.short }))}
          briefs={Object.fromEntries(h.briefs.map((b) => [b.id, b.title]))}
          labels={Object.fromEntries(h.criteria.map((c) => [c.key, c.title]))}
          showContact={showLinks}
        />
      )}

      {entries.length > 0 && (
        <section className="mt-10 rounded-card border border-line/30 bg-card p-5">
          <h2 className="text-lg font-extrabold">Winners {published ? <span className="text-sm font-normal text-muted">· published</span> : null}</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Pick up to three, listed by their total out of 100 from the <Link href={`/admin/hackathon/evaluate?event=${h.slug}`} className="underline">evaluation</Link>. Publishing shows them on /hackathons and on each winner&apos;s team page.</p>
          <ResultsForm
            eventSlug={h.slug}
            teams={[...entries].sort((a, b) => (totals.get(b.id) ?? 0) - (totals.get(a.id) ?? 0)).map((t) => ({ id: t.id, label: `${label(t)} (${totals.get(t.id) ?? 0}/100)` }))}
            current={current}
            titles={titles}
          />
        </section>
      )}

      <section id="linkedin-posts" className="mt-10 scroll-mt-6 rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">LinkedIn post contest</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Both hackathons together, from <CopyLink url={`${site.url}/hackathons/${POST_CONTEST.slug}`} />. Links close {POST_CONTEST.closesLabel}. Count on {POST_CONTEST.countLabel}: open each post, check it tags Klymb.ai and Xpectrum, and type in its reactions, comments and reposts. The highest total comes first.
        </p>
        {posts.length === 0 ? (
          <p className="text-sm text-muted">No posts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-2 pr-4 font-bold">#</th>
                  <th className="py-2 pr-4 font-bold">Total</th>
                  <th className="py-2 pr-4 font-bold">Person</th>
                  <th className="py-2 pr-4 font-bold">Links</th>
                  <th className="py-2 pr-4 font-bold">Reactions, comments, reposts</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id} className="border-b border-line/20 align-top">
                    {/* Equal totals share a place. */}
                    <td className="py-2.5 pr-4 font-bold nums">{p.total == null ? "–" : posts.findIndex((x) => x.total === p.total) + 1}</td>
                    <td className="py-2.5 pr-4 font-bold nums">{p.total ?? "Not counted"}</td>
                    <td className="py-2.5 pr-4"><span className="font-semibold">{p.name}</span>{p.email && <span className="block text-xs text-muted">{p.email}</span>}</td>
                    <td className="py-2.5 pr-4">
                      <a href={p.postUrl} target="_blank" rel="noopener noreferrer" className="block underline underline-offset-2">Post</a>
                      {p.projectUrl
                        ? <a href={p.projectUrl} target="_blank" rel="noopener noreferrer" className="block underline underline-offset-2">Project</a>
                        : <span className="block text-muted">No project entry</span>}
                    </td>
                    <td className="py-2.5 pr-4"><PostCountsForm key={p.postUrl} id={p.id} postUrl={p.postUrl} name={p.name} counts={p} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showLinks && <section id="college-links" className="mt-10 scroll-mt-6 rounded-card border border-line/30 bg-card p-5">
        <h2 className="text-lg font-extrabold">College links</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Give each college its own link. It opens the page with both hackathons and remembers the college for 30 days, so everyone who registers after opening it is counted here, whether they start a team or join one.
        </p>
        <div className="mb-6 rounded-card border border-line/20 p-4">
          <h3 className="mb-1 font-extrabold">Daily registrations, all hackathons</h3>
          <p className="mb-4 text-sm text-muted">New people signing up each day (IST), everyone on a team, from every source. Hover a bar for the split.</p>
          <DailyRegistrations days={daily} events={ALL_HACKATHONS.map((x) => ({ id: x.eventId, name: x.shortName.replace(/ Hackathon$/, "") }))} />
        </div>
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
                  {ALL_HACKATHONS.map((x) => <th key={x.eventId} className="py-2 pr-4 text-right font-bold">{x.shortName.replace(/ Hackathon$/, "")}</th>)}
                  <th className="py-2 text-right font-bold">Registered</th>
                </tr>
              </thead>
              <tbody>
                {links.map((l) => (
                  <tr key={l.slug} className="border-b border-line/20 align-top">
                    <td className="py-2.5 pr-4 font-semibold">{l.label}</td>
                    <td className="py-2.5 pr-4"><CopyLink url={`${site.url}/h/${l.slug}`} /></td>
                    <td className="py-2.5 pr-4 text-right nums">{l.clicks}</td>
                    {ALL_HACKATHONS.map((x) => <td key={x.eventId} className="py-2.5 pr-4 text-right nums">{l.registered[x.eventId] ?? 0}</td>)}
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
