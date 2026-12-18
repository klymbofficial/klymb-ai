import { notFound } from "next/navigation";
import { Activity } from "@/components/company/learn/genai-rag/Activity";

export default async function PreviewActivity({ params }: { params: Promise<{ lab: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Activity slug={(await params).lab} />;
}
