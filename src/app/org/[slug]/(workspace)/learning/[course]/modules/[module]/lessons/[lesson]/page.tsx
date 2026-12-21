import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { GenaiPage } from "@/components/company/learn/genai-rag/Pages";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrustOpsLessonPage } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { requireCompany } from "@/lib/company/auth";

export const metadata: Metadata = { title: "Lesson", robots: { index: false, follow: false } };

/** One lesson of a module (user, 17 Dec): "1-3" for 1.3, "summary" for the module summary. */
export default async function ModuleLessonPage({ params }: { params: Promise<{ slug: string; course: string; module: string; lesson: string }> }) {
  const { slug, course, module, lesson } = await params;
  const member = await requireCompany(slug);
  if (isEngineeringCourse(course)) return <GenaiPage course={course} member={member} id={module} lesson={lesson}/>;
  if (course !== TRUST_OPS_COURSE || !/^[1-8]$/.test(module) || !/^(\d-\d{1,2}|summary)$/.test(lesson)) notFound();
  return <TrustOpsLessonPage member={member} no={Number(module)} lessonSlugParam={lesson} />;
}
