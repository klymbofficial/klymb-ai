import { devOnly } from "@/app/course-preview/dev-only";
import { AGENTIC } from "@/data/genai-rag/catalog";
import { Activity } from "@/components/company/learn/genai-rag/Activity";

export default async function PreviewActivity({ params }: { params: Promise<{ lab: string }> }) {
  devOnly();
  return <Activity course={AGENTIC} slug={(await params).lab} />;
}
