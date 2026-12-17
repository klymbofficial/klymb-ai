import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView, PREVIEW } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { previewLink } from "@/lib/trust-ops/preview-links";

export const metadata: Metadata = { title: "Lesson" };

/** One lesson on the private preview link: "1-3" for 1.3, "summary" for the module summary. */
export default async function CoursePreviewLesson({ params }: { params: Promise<{ code: string; module: string; lesson: string }> }) {
  const { code, module, lesson } = await params;
  if (!/^[1-8]$/.test(module) || !/^(\d-\d{1,2}|summary)$/.test(lesson) || !(await previewLink(code))) notFound();
  return <LessonView at={{ preview: code }} top={[]} a={PREVIEW} no={Number(module)} lessonSlugParam={lesson} />;
}
