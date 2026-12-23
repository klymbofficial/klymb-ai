import { devOnly } from "@/app/course-preview/dev-only";
import { Activity } from "@/components/company/learn/genai-rag/Activity";

export default async function PreviewActivity({ params }: { params: Promise<{ lab: string }> }) {
  devOnly();
  return <Activity slug={(await params).lab} />;
}
