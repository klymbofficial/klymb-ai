import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { CertificateCatchupSend } from "@/components/admin/CertificateCatchupSend";
import { requireAdmin } from "@/lib/admin/auth";
import { certificateDate } from "@/lib/certificate";
import { catchupUnmailed, sdCatchupLearners } from "@/lib/certificates";

// Sending works through up to 40 learners per press, one email at a time.
export const maxDuration = 300;

const LINK = "font-bold text-red-strong underline underline-offset-2";

/**
 * Certificates for learners who passed System Design before certificates
 * existed. Each one can be previewed as the exact PDF and email before
 * anything is sent. Learners whose account name can't be printed are left
 * to claim theirs from the course, where they type it themselves.
 */
export default async function SdCertificatesPage() {
  const admin = await requireAdmin();
  const [all, unmailed] = await Promise.all([sdCatchupLearners(), catchupUnmailed()]);
  const retry = unmailed?.length ?? 0;
  const ready = all?.filter((l) => !l.nameProblem) ?? [];
  const noName = all?.filter((l) => l.nameProblem) ?? [];
  const preview = (email: string, kind: "pdf" | "email") => `/admin/system-design/certificates/preview?kind=${kind}&email=${encodeURIComponent(email)}`;

  return (
    <>
      <PageTitle
        eyebrow="System Design"
        title="Certificates for past finishers"
        intro="Learners who scored 70% or more on the final before certificates existed. Preview each certificate and email, then send. Each learner gets one certificate and one email, with a link (no attachment). They can correct the spelling of their name once."
      />
      {!all ? (
        <EmptyState title="Couldn't read the list" body="The database didn't answer. Reload to try again." />
      ) : !all.length && !retry ? (
        <EmptyState title="Nobody is waiting" body="Everyone who passed the final has a certificate." />
      ) : (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="ready" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="ready" className="text-lg font-bold">Ready to send · {ready.length}</h2>
                <p className="text-sm text-muted">The ID on the preview is a placeholder: the real one is made when it&apos;s sent.</p>
                {retry > 0 && <p className="mt-1 text-sm font-bold text-red-strong">Issued but the email didn&apos;t go out · {retry}. Sending again retries them first.</p>}
              </div>
              {admin.owner ? <CertificateCatchupSend count={ready.length} retry={retry} /> : <p className="text-sm text-muted">Only owners can send.</p>}
            </div>
            {ready.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-line/30 bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-line/30 text-xs uppercase tracking-wide text-muted">
                    <tr><th className="px-4 py-3">Name to print</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Best score</th><th className="px-4 py-3">Passed</th><th className="px-4 py-3">Preview</th></tr>
                  </thead>
                  <tbody>
                    {ready.map((l) => (
                      <tr key={l.email} className="border-b border-line/20 last:border-0">
                        <td className="px-4 py-3 font-bold">{l.name}</td>
                        <td className="px-4 py-3">{l.email}</td>
                        <td className="px-4 py-3">{l.score}%</td>
                        <td className="px-4 py-3">{certificateDate(l.passedAt)}</td>
                        <td className="px-4 py-3"><span className="flex gap-3"><Link href={preview(l.email, "pdf")} target="_blank" className={LINK}>Certificate</Link><Link href={preview(l.email, "email")} target="_blank" className={LINK}>Email</Link></span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          {noName.length > 0 && (
            <section aria-labelledby="no-name" className="flex flex-col gap-3">
              <h2 id="no-name" className="text-lg font-bold">Not sent: name can&apos;t be printed · {noName.length}</h2>
              <p className="text-sm text-muted">No name on the account, or not in English letters. They see &quot;Get your certificate&quot; in the course and type their name there.</p>
              <ul className="flex flex-col gap-1 text-sm">
                {noName.map((l) => <li key={l.email}><span className="font-bold">{l.name ?? "(no name)"}</span> · {l.email} · <span className="text-muted">{l.nameProblem}</span></li>)}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
