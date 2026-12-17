import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrustOpsPreviewHome } from "@/components/company/learn/trust-ops/TrustOpsPreview";
import { TRUST_OPS_TITLE } from "@/data/trust-ops/course";
import { previewLink } from "@/lib/trust-ops/preview-links";

export const metadata: Metadata = { title: { absolute: `${TRUST_OPS_TITLE} · Course preview` } };

/** klymb.ai/course-preview/<code>: the course home on the private preview link. Each page checks the code itself. */
export default async function CoursePreviewHome({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!(await previewLink(code))) notFound();
  return <TrustOpsPreviewHome at={{ preview: code }} />;
}
