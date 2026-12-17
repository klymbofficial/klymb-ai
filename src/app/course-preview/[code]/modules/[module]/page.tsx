import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModuleView, PREVIEW } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { previewLink } from "@/lib/trust-ops/preview-links";

export const metadata: Metadata = { title: "Module" };

/** One module on the private preview link: its video and Next to its first lesson. */
export default async function CoursePreviewModule({ params }: { params: Promise<{ code: string; module: string }> }) {
  const { code, module } = await params;
  if (!/^[1-8]$/.test(module) || !(await previewLink(code))) notFound();
  return <ModuleView at={{ preview: code }} top={[]} a={PREVIEW} no={Number(module)} />;
}
