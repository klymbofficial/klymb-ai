import { isEngineeringCourse } from "@/data/genai-rag/catalog";
import { requireCompany } from "@/lib/company/auth";
import { genaiAccess } from "@/lib/company/genai-rag-access";
import { serveCourseFile } from "@/lib/company/genai-rag-media";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string; course: string; file: string[] }> }) {
  const { slug, course, file } = await params;
  if (!isEngineeringCourse(course) || file.some(part => /[\\/]/.test(part))) return new Response(null, { status: 404 });
  const access = await genaiAccess(await requireCompany(slug), course);
  const no = file.length === 1 ? 1 : Number(file[0]);
  if (!access || (access.progress && !access.progress.open(no))) return new Response(null, { status: 404 });
  return serveCourseFile(request, file, course);
}
