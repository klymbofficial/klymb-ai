import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LabView, PREVIEW } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { previewLink } from "@/lib/trust-ops/preview-links";

export const metadata: Metadata = { title: "Lab" };

/** A lab, module check, the Module 1 assessment or the final on the private preview link: scored, never saved. */
export default async function CoursePreviewLab({ params }: { params: Promise<{ code: string; lab: string }> }) {
  const { code, lab } = await params;
  if (!/^(\d{1,2}-\d{1,2}|check-[1-8]|final)$/.test(lab) || !(await previewLink(code))) notFound();
  return <LabView at={{ preview: code }} top={[]} a={PREVIEW} labSlug={lab} />;
}
