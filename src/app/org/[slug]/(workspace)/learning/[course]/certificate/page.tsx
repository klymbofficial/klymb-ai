import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { GenaiCertificate } from "@/components/company/learn/genai-rag/Dashboard";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BTN_PRIMARY, BTN_SECONDARY, OrgPageHead } from "@/components/company/HiringParts";
import { LoadError } from "@/components/company/OrgPanels";
import { learnBase, longDate } from "@/components/company/learn/LearnerParts";
import { PrintButton } from "@/components/company/learn/PrintButton";
import { CERTIFICATE_PRINT_CSS, CertificateCard } from "@/components/company/learn/CertificateCard";
import { TrustOpsCertificate } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { requireCompany } from "@/lib/company/auth";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { certificateId, loadLearner } from "@/lib/company/learner-data";
import { trackedCourse } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";

export const metadata: Metadata = { title: "Certificate", robots: { index: false, follow: false } };

/**
 * The certificate for a company-assigned course (user, 26 Nov), once the
 * final reaches the mark: the learner's name, the course, the company, the
 * date and the score. "Download PDF" prints only the certificate, landscape.
 */
export default async function CertificatePage({ params }: { params: Promise<{ slug: string; course: string }> }) {
  const { slug, course: courseSlug } = await params;
  const member = await requireCompany(slug);
  if (isEngineeringCourse(courseSlug)) return <GenaiCertificate courseId={courseSlug} member={member} />;
  if (courseSlug === TRUST_OPS_COURSE) return <TrustOpsCertificate member={member} />;
  const course = trackedCourse(courseSlug);
  if (!course) notFound();
  const home = `/org/${member.companySlug}/learning`;
  const base = learnBase(member.companySlug, course.slug);
  const crumbs = [{ href: home, label: "My Upskill" }, { href: base, label: course.title }, { label: "Certificate" }];

  const sql = db();
  const [me, brand] = await Promise.all([sql ? loadLearner(sql, member) : Promise.resolve(undefined), getPublishedBrand(member)]);
  if (me === null) redirect(home);
  if (!me) return <><OrgPageHead crumbs={crumbs} title="Certificate" /><LoadError what="Your certificate" /></>;
  if (!me.certifiedAt) redirect(base);

  const id = certificateId(member.email, course.slug, member.companyId);
  return (
    <>
      {/* Print the certificate alone, on one landscape page. */}
      <style>{CERTIFICATE_PRINT_CSS}</style>
      <OrgPageHead
        crumbs={crumbs}
        title="Your certificate"
        meta={<span>Passed on {longDate(me.certifiedAt)} with {me.finalBest}%</span>}
        actions={<><PrintButton className={BTN_PRIMARY}>Download PDF</PrintButton><Link href={base} className={BTN_SECONDARY}>Back to the course</Link></>}
      />
      <CertificateCard
        brand={brand}
        name={me.name ?? member.email}
        course={course.title}
        detail={`${course.lessons.length} lessons across ${course.modules.length} modules, each with a passed check, and the final assessment with a score of ${me.finalBest}%.`}
        date={me.certifiedAt}
        id={id}
      />
      <p className="mx-auto mt-4 max-w-4xl text-sm text-muted">Tip: in the print window choose &quot;Save as PDF&quot;. Share it on LinkedIn or keep it for your records.</p>
    </>
  );
}
