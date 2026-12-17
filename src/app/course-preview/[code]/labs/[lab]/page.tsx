import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LabView, PREVIEW } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { previewCodeOk } from "@/lib/trust-ops/preview-link";

export const metadata: Metadata = { title: "Lab" };

/** A lab, module check, the Module 1 assessment or the final on the private preview link: scored, never saved. */
export default async function CoursePreviewLab({ params }: { params: Promise<{ code: string; lab: string }> }) {
  const { code, lab } = await params;
  if (!previewCodeOk(code) || !/^(\d{1,2}-\d{1,2}|check-[1-8]|final)$/.test(lab)) notFound();
  return <LabView at={{ preview: code }} top={[]} a={PREVIEW} labSlug={lab} />;
}
