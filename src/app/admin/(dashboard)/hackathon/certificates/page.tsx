import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { HackathonCertificateSend } from "@/components/admin/HackathonCertificateSend";
import { PageTitle } from "@/components/admin/PageTitle";
import { HACKATHON, HACKATHONS } from "@/data/hackathon";
import { requireAdmin } from "@/lib/admin/auth";
import { hackathonCertificatePath } from "@/lib/certificate";
import { awardLabel, nameOnly } from "@/lib/hackathon-certificate/wording";
import { certificatePeople, type CertificatePerson } from "@/lib/hackathon-certificates";

export const dynamic = "force-dynamic";
// Sending emails about two hundred people in one press.
export const maxDuration = 300;

const VERSIONS = [[0, "Everyone who submitted"], [1, "First place"], [2, "Second place"], [3, "Third place"]] as const;

/** Can't be printed as registered, and no corrected certificate has been made yet. */
const unprintable = (p: CertificatePerson) => Boolean(p.nameProblem) && !p.certificate;

/** Each name opens that person's own certificate. */
function People({ people, slug, places }: { people: CertificatePerson[]; slug: string; places?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line/30 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line/30 text-xs uppercase tracking-wide text-muted">
          <tr><th className="px-3 py-3 sm:px-4">Name</th><th className="px-3 py-3 sm:px-4">Team</th>{places && <th className="px-3 py-3 sm:px-4">Certificate says</th>}</tr>
        </thead>
        <tbody>
          {people.map((p) => (
            <tr key={p.id} className="border-b border-line/20 last:border-0">
              <td className="px-3 py-3 font-bold sm:px-4">
                {unprintable(p) ? p.name : (
                  <a href={p.certificate && !p.certificate.revokedAt ? hackathonCertificatePath(p.certificate.id) : `/admin/hackathon/certificates/preview?event=${slug}&person=${p.id}`} target="_blank" rel="noreferrer" className="text-red-strong underline underline-offset-2">{p.certificate?.name ?? p.name}</a>
                )}
                <span className="block text-xs font-normal text-muted">{unprintable(p) ? "Needs a name we can print" : p.certificate?.revokedAt ? "Withdrawn" : p.certificate?.emailedAt ? "Sent" : ""}</span>
              </td>
              <td className="px-3 py-3 sm:px-4">{p.team}</td>
              {places && <td className="px-3 py-3 sm:px-4">{awardLabel(p.award)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The hackathons' certificates (user, 28 Dec): an owner sends them from here,
 * after a test to their own inbox. Below that, the four versions with a
 * made-up name, and everyone's own.
 */
export default async function HackathonCertificatesPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const admin = await requireAdmin();
  const { event } = await searchParams;
  const h = HACKATHONS.find((x) => x.slug === event) ?? HACKATHON;
  const people = await certificatePeople(h);
  const winners = people?.filter((p) => p.award.place) ?? [];
  const others = people?.filter((p) => !p.award.place) ?? [];
  const due = people?.filter((p) => !p.certificate?.revokedAt) ?? [];
  const sent = due.filter((p) => p.certificate?.emailedAt).length;
  const names = due.filter(unprintable).map((p) => ({ id: p.id, registered: p.name, team: p.team, says: awardLabel(p.award), suggestion: nameOnly(p.name) }));
  const preview = (q: string) => `/admin/hackathon/certificates/preview?event=${h.slug}&${q}`;

  return (
    <>
      <PageTitle
        eyebrow="Hackathon · Certificates"
        title={h.name}
        intro="One for everyone on a team that submitted. A winner's says their place."
        actions={<Link href={`/admin/hackathon?event=${h.slug}`} className="rounded-lg border border-line/50 px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-paper">Back to teams</Link>}
      />
      <nav aria-label="Choose a hackathon" className="mb-6 flex flex-wrap gap-2">
        {HACKATHONS.map((x) => (
          <Link key={x.slug} href={`/admin/hackathon/certificates?event=${x.slug}`} aria-current={x.slug === h.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${x.slug === h.slug ? "border-ink bg-ink text-paper" : "border-line/50"}`}>
            {x.shortName}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-10">
        {due.length > 0 && (
          <section aria-labelledby="send" className="flex flex-col gap-4 rounded-lg border border-line/30 bg-white p-5">
            <div>
              <h2 id="send" className="text-lg font-bold">Sent to {sent} of {due.length}</h2>
              <p className="mt-1 text-sm text-muted">Each person gets one email with a link to their certificate.</p>
            </div>
            {admin.owner ? <HackathonCertificateSend key={h.slug} slug={h.slug} left={due.length - sent} names={names} /> : <p className="text-sm text-muted">Only owners can send.</p>}
          </section>
        )}

        <section aria-labelledby="versions" className="flex flex-col gap-4">
          <h2 id="versions" className="text-lg font-bold">The four versions</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {VERSIONS.map(([n, name]) => (
              <figure key={n} className="relative m-0 flex flex-col gap-2">
                <a href={preview(`sample=${n}&as=pdf`)} target="_blank" rel="noreferrer" className="block rounded-md border border-line/30 focus-visible:outline-2 focus-visible:outline-offset-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- drawn by the preview route, for admins only */}
                  <img src={preview(`sample=${n}`)} width={1123} height={794} alt={`${name}: open as a PDF`} className="h-auto w-full rounded-md" />
                </a>
                <figcaption className="flex flex-wrap justify-between gap-x-4 text-sm font-bold">{name}<a href={preview(`sample=${n}&as=email`)} target="_blank" rel="noreferrer" className="text-red-strong underline underline-offset-2">See the email<span className="sr-only">: {name}</span></a></figcaption>
              </figure>
            ))}
          </div>
        </section>

        {!people ? (
          <EmptyState title="Couldn't read the list" body="The database didn't answer. Reload to try again." />
        ) : !people.length ? (
          <EmptyState title="No entries yet" body="People appear here once their team has submitted." />
        ) : (
          <>
            {winners.length > 0 && (
              <section aria-labelledby="winners" className="flex flex-col gap-4">
                <h2 id="winners" className="text-lg font-bold">Winners · {winners.length}</h2>
                <People people={winners} slug={h.slug} places />
              </section>
            )}
            {others.length > 0 && (
              <section aria-labelledby="others" className="flex flex-col gap-4">
                <h2 id="others" className="text-lg font-bold">Everyone else who submitted · {others.length}</h2>
                <People people={others} slug={h.slug} />
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
