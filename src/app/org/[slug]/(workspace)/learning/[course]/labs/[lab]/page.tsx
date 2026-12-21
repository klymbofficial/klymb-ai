import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { GenaiPage } from "@/components/company/learn/genai-rag/Pages";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrustOpsLabPage } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { requireCompany } from "@/lib/company/auth";

export const metadata: Metadata = { title: "Lab", robots: { index: false, follow: false } };

/** A lab, module check, assessment or final (user, 15 + 17 Dec): today only AI Content Integrity & Trust Operations. */
export default async function CourseLabPage({ params }: { params: Promise<{ slug: string; course: string; lab: string }> }) {
  const { slug, course, lab } = await params;
  const member = await requireCompany(slug);
  if (isEngineeringCourse(course)) return <GenaiPage course={course} member={member} lab={lab}/>;
  if (course !== TRUST_OPS_COURSE || !/^(\d{1,2}-\d{1,2}|check-[1-8]|final)$/.test(lab)) notFound();
  return <TrustOpsLabPage member={member} labSlug={lab} />;
}
