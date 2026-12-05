import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { CertificateActions, NameFix } from "@/components/certificate/CertificateActions";
import { CertificateSheet } from "@/components/certificate/CertificateSheet";
import { LearnerTopBar } from "@/components/learner/LearnerTopBar";
import { site } from "@/data/config";
import { certificateIdOf, certificatePath, certificatePdfPath, linkedInAddUrl, verifyPath } from "@/lib/certificate";
import { CERTIFIED_COURSES, canFixName, certificateById } from "@/lib/certificates";

export const metadata: Metadata = { title: "Your certificate", robots: { index: false, follow: false } };

/**
 * The learner's own certificate: download it, add it to LinkedIn, or copy
 * the public check link. Anyone else is sent to the public check page.
 */
export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = certificateIdOf(raw);
  if (!id) notFound();
  if (id !== raw) redirect(certificatePath(id));

  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) redirect("/learn/login");

  const cert = await certificateById(id);
  const course = cert && CERTIFIED_COURSES[cert.course];
  if (!cert || !course || cert.revokedAt) notFound();
  if (cert.email !== email) redirect(verifyPath(id));

  const verifyUrl = `${site.url}${verifyPath(id)}`;
  return (
    <>
      <LearnerTopBar name={session?.user?.name || email.split("@")[0]} image={session?.user?.image} />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-1">
          <Link href={course.home} className="inline-flex min-h-11 items-center self-start text-sm font-bold text-muted underline underline-offset-2 hover:text-ink">← Back to the course</Link>
          <h1 className="display m-0 text-3xl sm:text-4xl">Your certificate</h1>
          <p className="m-0 text-muted">{course.title} · {cert.score}% on the final assessment</p>
        </div>
        {canFixName(cert) && <NameFix id={id} current={cert.name} />}
        <CertificateActions pdfUrl={certificatePdfPath(id)} linkedInUrl={linkedInAddUrl({ courseTitle: course.title, issuedAt: cert.passedAt, id, verifyUrl })} verifyUrl={verifyUrl} />
        <CertificateSheet name={cert.name} courseTitle={course.title} what={course.what} passedAt={cert.passedAt} id={id} score={cert.score} />
        <p className="m-0 text-sm text-muted">We&apos;ve also emailed you the link to this page.</p>
      </div>
    </>
  );
}
