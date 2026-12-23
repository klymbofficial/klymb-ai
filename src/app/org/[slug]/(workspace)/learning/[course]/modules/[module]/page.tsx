import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { GenaiPage } from "@/components/company/learn/genai-rag/Pages";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrustOpsModulePage } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { requireCompany } from "@/lib/company/auth";

export const metadata: Metadata = { title: "Module", robots: { index: false, follow: false } };

/** One module of a course made of modules (user, 17 Dec): today only AI Content Integrity & Trust Operations. */
export default async function CourseModulePage({ params }: { params: Promise<{ slug: string; course: string; module: string }> }) {
  const { slug, course, module } = await params;
  const member = await requireCompany(slug);
  if (isEngineeringCourse(course)) return <GenaiPage course={course} member={member} id={module}/>;
  if (course !== TRUST_OPS_COURSE || !/^[1-8]$/.test(module)) notFound();
  return <TrustOpsModulePage member={member} no={Number(module)} />;
}
