import Link from "next/link";
import { createPreviewLinkAction } from "@/app/admin/preview-link-actions";
import { CopyText } from "@/components/admin/CopyText";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { TRUST_OPS_TITLE } from "@/data/trust-ops/course";
import { requireAdmin } from "@/lib/admin/auth";
import { listPreviewLinks, previewLinkUrl, siteOrigin } from "@/lib/trust-ops/preview-links";

export const metadata = { title: "Preview links" };
export const dynamic = "force-dynamic";

const input = "border border-line/60 bg-white px-3 py-2 text-sm font-normal focus:border-ink focus:outline-none";
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/**
 * Admin › Preview links (user, 17 Dec): a private link to the AI Content
 * Integrity course for each client, made by name, and how much each has been
 * used. Each client's page shows what they opened, watched and scored.
 */
export default async function PreviewLinksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const error = (await searchParams).error;
  const [links, origin] = await Promise.all([listPreviewLinks(), siteOrigin()]);

  return (
    <>
      <PageTitle
        eyebrow="B2B"
        title="Preview links"
        intro={`A private link to ${TRUST_OPS_TITLE} for each client: the whole course, no sign-in, every module open. See what each client opens, watches and scores, and switch a link off any time.`}
      />
      <form action={createPreviewLinkAction} className="card mb-6 flex flex-wrap items-end gap-3 p-5">
        <label className="flex min-w-64 flex-1 flex-col gap-1 text-sm font-semibold">
          Client name
          <input name="client" required maxLength={80} placeholder="e.g. Acme Trust & Safety" autoComplete="off" className={input} />
        </label>
        <button type="submit" className="bg-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-paper">Make a link</button>
        {error && <p role="alert" className="w-full text-sm font-semibold text-error">{error === "name" ? "Type the client's name, up to 80 characters." : "The link couldn't be made. Try again in a minute."}</p>}
      </form>

      {!links ? (
        <p role="alert" className="border-2 border-error bg-error-tint p-4 text-sm font-semibold text-error">Preview links can&apos;t be loaded right now. If this is new here, migration 0134 hasn&apos;t run yet.</p>
      ) : links.length === 0 ? (
        <EmptyState title="No links yet" body="Type a client's name above to make their link." />
      ) : (
        <section aria-labelledby="links-title" className="card overflow-hidden">
          <h2 id="links-title" className="border-b border-line/25 px-5 py-4 text-sm font-extrabold uppercase tracking-[0.14em]">Clients</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line/25 text-xs text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Client</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Visits</th>
                  <th className="px-3 py-2.5 font-semibold">Last active</th>
                  <th className="px-3 py-2.5 font-semibold">Made</th>
                  <th className="px-5 py-2.5"><span className="sr-only">Copy</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/20">
                {links.map((l) => {
                  const url = previewLinkUrl(l, origin);
                  return (
                    <tr key={l.id}>
                      <td className="px-5 py-3">
                        <Link href={`/admin/preview-links/${l.id}`} className="font-bold underline-offset-4 hover:underline">{l.client}</Link>
                        {!l.code && <p className="text-xs text-muted">The first link (code set in Vercel)</p>}
                      </td>
                      <td className="px-3 py-3">{l.revoked_at ? <span className="font-semibold text-error">Off</span> : <span className="font-semibold text-[#15803d]">On</span>}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{l.visits}</td>
                      <td className="px-3 py-3 whitespace-nowrap">{l.last_at ? when(l.last_at) : <span className="text-muted">Not opened yet</span>}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-muted">{when(l.created_at)}</td>
                      <td className="px-5 py-3 text-right">{url && !l.revoked_at ? <CopyText text={url} /> : null}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
