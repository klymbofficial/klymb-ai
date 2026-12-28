import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CertificateSheet } from "@/components/certificate/CertificateSheet";
import { NextHackathon } from "@/components/hackathon/NextHackathon";
import { certificateDate, certificateIdOf, hackathonCertificatePath, verifyPath } from "@/lib/certificate";
import { CERTIFIED_COURSES, certificateById } from "@/lib/certificates";
import { awardLabel, certificateAlt } from "@/lib/hackathon-certificate/wording";
import { hackathonCertificateOf } from "@/lib/hackathon-certificates";

export const metadata: Metadata = { title: "Check a certificate", robots: { index: false, follow: false } };

/**
 * The public check for a Klymb.ai certificate, for an employer or anyone the
 * learner shares it with: who, which course or hackathon, when, and that it's
 * valid. No email and no score.
 */
export default async function VerifyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = certificateIdOf(raw);
  if (!id) notFound();
  if (id !== raw) redirect(verifyPath(id));

  const cert = await certificateById(id);
  const course = cert && CERTIFIED_COURSES[cert.course];
  const event = cert && !course ? await hackathonCertificateOf(cert) : null;
  if (!cert || (!course && !event)) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col gap-3 px-4 py-24 sm:px-6">
        <p className="m-0 text-sm font-bold uppercase tracking-[0.2em] text-red-strong">Certificate check</p>
        <h1 className="display m-0 text-3xl sm:text-4xl">No certificate with this ID</h1>
        <p className="m-0 text-muted">We couldn&apos;t find <span className="font-mono font-semibold text-ink">{id}</span>. Check the ID on the certificate and try again.</p>
      </section>
    );
  }

  const valid = !cert.revokedAt;
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-28 pb-16 sm:px-6">
      <div className="flex flex-col gap-2">
        <p className="m-0 text-sm font-bold uppercase tracking-[0.2em] text-red-strong">Certificate check</p>
        <h1 className="display m-0 text-3xl sm:text-4xl">{valid ? "This certificate is valid" : "This certificate was withdrawn"}</h1>
        <dl className="m-0 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">Issued to</dt><dd className="m-0 font-semibold">{cert.name}</dd>
          {course && <>
            <dt className="text-muted">Course</dt><dd className="m-0 font-semibold">{course.title}</dd>
            <dt className="text-muted">Completed on</dt><dd className="m-0 font-semibold">{certificateDate(cert.passedAt)}</dd>
          </>}
          {event && <>
            <dt className="text-muted">Hackathon</dt><dd className="m-0 font-semibold">{event.hackathon.name}</dd>
            <dt className="text-muted">Awarded for</dt><dd className="m-0 font-semibold">{awardLabel(event.award)}</dd>
            <dt className="text-muted">Dates</dt><dd className="m-0 font-semibold">{event.drawing.words.dates}</dd>
          </>}
          <dt className="text-muted">Certificate ID</dt><dd className="m-0 font-mono font-semibold">{id}</dd>
        </dl>
      </div>
      {valid && course && <CertificateSheet name={cert.name} courseTitle={course.title} what={course.what} passedAt={cert.passedAt} id={id} />}
      {valid && event && (
        // eslint-disable-next-line @next/next/no-img-element -- already drawn at the size it is shown
        <img src={`${hackathonCertificatePath(id)}/picture?v=${cert.nameFixedAt ? 2 : 1}`} width={1123} height={794} alt={certificateAlt(event.drawing)} className="h-auto w-full rounded-md border border-line/30" />
      )}
      {valid && event && <NextHackathon />}
    </section>
  );
}
