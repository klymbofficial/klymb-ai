import Link from "next/link";
import { CopyText } from "@/components/admin/CopyText";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { RangeTabs } from "@/components/admin/RangeTabs";
import { StatTile } from "@/components/admin/StatTile";
import { SalesTabs, StageBadge } from "@/components/admin/sales/SalesTabs";
import { rangeDays, RANGES } from "@/lib/admin/analytics";
import { requireKlymbAdmin } from "@/lib/admin/auth";
import { getLeadSources } from "@/lib/admin/lead-sources";
import { formatINR } from "@/lib/format";
import { SHARE_LINKS, type SourcePerson } from "@/lib/lead-sources";
import { personHref } from "@/lib/person-href";
import { formatPhone, labelOf, STAGES } from "@/lib/sales";
import { site } from "@/data/config";

const SHOWN = 50;
/** "30 Dec, 6:12 pm". Midnight exactly means only the day is known, so only the day is shown. */
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short",
  ...(new Date(iso).toISOString().endsWith("T18:30:00.000Z") ? {} : { hour: "numeric", minute: "2-digit" }),
});

/** What this person has done so far, in a word or two. */
function Outcome({ p }: { p: SourcePerson }) {
  if (p.paid === "paid") return <span className="font-bold text-emerald-800">Paid {formatINR(p.amount / 100)}{p.paidLater && <span className="block text-xs font-normal text-muted">after filling the form</span>}</span>;
  if (p.paid === "refunded") return <span className="text-muted">Paid, then refunded</span>;
  if (p.reachedPayment) return <span className="font-bold text-red-deep">Stopped at payment</span>;
  return <span className="text-muted">{p.leadId && !p.what.startsWith("Free") ? "Filled the form" : "Registered"}</span>;
}

/** Which ad or link brought whom, and who paid. For the Klymb account alone: not other owners, not sales managers. */
export default async function SalesSourcesPage({ searchParams }: { searchParams: Promise<{ range?: string; link?: string; all?: string }> }) {
  await requireKlymbAdmin();
  const { range, link: picked, all } = await searchParams;
  const days = rangeDays(range);
  const { ok, visitsKnown, links, people } = await getLeadSources(days);
  const link = picked === undefined ? undefined : links.find((l) => l.link === picked);
  const shown = link ? people.filter((p) => p.link === link.link) : people;
  const href = (to?: string, everyone = false) => `/admin/sales/sources?${new URLSearchParams({ ...(range ? { range } : {}), ...(to === undefined ? {} : { link: to }), ...(everyone ? { all: "1" } : {}) })}`;
  const ads = links.filter((l) => l.ad);
  // As text, so the tile shows it at once: a count-up that hasn't started would read as zero.
  const sum = (rows: typeof links, get: (l: (typeof links)[number]) => number | null) => rows.reduce((s, l) => s + (get(l) ?? 0), 0).toLocaleString("en-IN");
  const title = (
    <>
      <PageTitle
        eyebrow="Sales"
        title="Ads and sources"
        intro="Every new registration, the ad or link it came from, and who paid."
        actions={<RangeTabs param="range" current={range ?? "30d"} options={RANGES.map((r) => ({ key: r.key, label: r.label }))} />}
      />
      <SalesTabs current="sources" klymb />
    </>
  );

  if (!ok) return <>{title}<EmptyState title="Couldn't load the sources" body="The database didn't answer, so no numbers are shown. Refresh the page in a minute." /></>;

  return (
    <>
      {title}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Sign-ups from ads" value={sum(ads, (l) => l.forms)} hint={`Meta ads, last ${days} days`} tone="red" />
        <StatTile label="Paid from ads" value={sum(ads, (l) => l.paid)} hint="Meta ads" tone="red" />
        <StatTile label="All sign-ups" value={sum(links, (l) => l.forms)} hint="Every form on the site" />
        <StatTile label="All paid" value={sum(links, (l) => l.paid)} hint="Every course, refunds left out" />
      </div>

      <section id="people" aria-labelledby="people-title" className="mt-8 scroll-mt-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="people-title" className="display text-2xl">{link ? link.name : "Every new registration"}</h2>
          {link && <Link href={`${href()}#people`} className="text-xs font-bold underline underline-offset-4">Show every link</Link>}
        </div>
        {shown.length === 0 ? (
          <EmptyState title="Nobody yet" body="People show here once they register or reach payment." />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm sm:min-w-[820px]">
              <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
                <tr><th className="px-4 py-3">Person</th><th className="px-4 py-3">Signed up from</th><th className="px-4 py-3">For</th><th className="px-4 py-3">When</th><th className="px-4 py-3">So far</th></tr>
              </thead>
              <tbody className="divide-y divide-line/20">
                {shown.slice(0, all === "1" ? undefined : SHOWN).map((p) => (
                  <tr key={p.key}>
                    <td className="px-4 py-3">
                      <Link href={p.leadId ? `/admin/sales/leads/${p.leadId}` : personHref(p.email ?? "")} className="font-bold underline-offset-4 hover:underline">{p.name}</Link>
                      <span className="nums block text-xs text-muted">{[p.phone && formatPhone(p.phone), p.email !== p.name && p.email, p.org].filter(Boolean).join(" · ")}</span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className={p.kind === "Meta ad" ? "font-bold text-red-deep" : "font-semibold"}>{p.from}</span>
                      {p.url && <span className="block break-all text-muted">{p.url}</span>}
                    </td>
                    <td className="px-4 py-3 text-xs">{p.what}</td>
                    <td className="nums whitespace-nowrap px-4 py-3 text-xs">{when(p.at)}</td>
                    <td className="px-4 py-3"><Outcome p={p} />{p.stage && <span className="mt-1 block"><StageBadge stage={p.stage} label={labelOf(STAGES, p.stage)} /></span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {shown.length > SHOWN && (
          <p className="mt-2 text-xs text-muted">
            {all === "1" ? `All ${shown.length}.` : <>The latest {SHOWN} of {shown.length}. <Link href={`${href(link?.link, true)}#people`} className="font-bold text-ink underline underline-offset-4">Show all</Link></>}
          </p>
        )}
        <p className="mt-2 text-xs text-muted">&ldquo;Link not marked&rdquo;: they came through a plain link. &ldquo;Link not saved&rdquo;: that form doesn&apos;t record links yet.</p>
      </section>

      <section aria-labelledby="links" className="mt-8">
        <h2 id="links" className="display mb-3 text-2xl">By ad and link</h2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm sm:min-w-[720px]">
            <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Ad or link</th><th className="hidden px-4 py-3 sm:table-cell">Type</th>
                {["Sign-ups", "Paid", "Reached payment", "Form visits", "Earned"].map((h) => <th key={h} className="px-4 py-3 text-right">{h}</th>)}
              </tr>
            </thead>
            <tbody className="nums divide-y divide-line/20">
              {links.map((l) => (
                <tr key={l.link || "none"} className={l.link === link?.link ? "bg-surface/60" : ""}>
                  <td className="px-4 py-3">
                    <Link href={`${href(l.link)}#people`} className="font-bold underline decoration-line/40 underline-offset-4 hover:decoration-ink">{l.name}</Link>
                    <span className="block text-xs text-muted sm:hidden">{l.kind}</span>
                    {l.url && <span className="block break-all text-xs text-muted">{l.url}</span>}
                  </td>
                  <td className="hidden px-4 py-3 text-xs sm:table-cell">{l.kind}</td>
                  <td className="px-4 py-3 text-right font-bold">{l.forms ?? "–"}</td>
                  <td className="px-4 py-3 text-right font-bold">{l.paid}{l.refunded > 0 && <span className="block text-xs font-normal text-muted">+{l.refunded} refunded</span>}</td>
                  <td className="px-4 py-3 text-right">{l.reached}</td>
                  <td className="px-4 py-3 text-right">{l.visitors ?? "–"}</td>
                  <td className="px-4 py-3 text-right">{formatINR(l.earned / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          Sign-ups and payments are exact. Form visits are counted for the join pages only. A dash means there is nothing to count.
          {visitsKnown ? " Visits come from Google Analytics, which misses people who block tracking." : " Visits need Google Analytics, which isn't answering."}
          {" "}Ad spend is in Meta Ads Manager.
        </p>
      </section>

      <section aria-labelledby="share" className="mt-8">
        <h2 id="share" className="display mb-1 text-2xl">Links to share</h2>
        <p className="mb-3 text-sm text-muted">Use these in your bio, stories and messages. A plain link shows as &ldquo;not marked&rdquo;.</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SHARE_LINKS.map((c) => (
            <div key={c.course} className="card p-5">
              <h3 className="font-bold">{c.course}</h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {c.links.map((s) => (
                  <li key={s.place} className="flex flex-wrap items-center justify-between gap-2">
                    <span><span className="font-semibold">{s.place}</span><span className="block break-all text-xs text-muted">{site.url.replace(/^https?:\/\//, "")}{s.path}</span></span>
                    <CopyText text={`${site.url}${s.path}`} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
