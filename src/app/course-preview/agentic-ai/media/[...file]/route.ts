import { AGENTIC } from "@/data/genai-rag/catalog";
import { serveCourseFile } from "@/lib/company/genai-rag-media";

export async function GET(request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  return serveCourseFile(request, (await params).file, AGENTIC);
}
