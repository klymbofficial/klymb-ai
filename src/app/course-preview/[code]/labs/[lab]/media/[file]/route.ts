import { labMediaFile } from "@/lib/trust-ops/course-files";
import { previewCodeOk } from "@/lib/trust-ops/preview-link";
import { serveCourseFile } from "@/lib/trust-ops/serve";

export const dynamic = "force-dynamic";

/** One media file of a lab case for the private preview link: only files the lab lists, once the code checks out. */
export async function GET(req: Request, { params }: RouteContext<"/course-preview/[code]/labs/[lab]/media/[file]">) {
  const { code, lab, file } = await params;
  const found = previewCodeOk(code) ? labMediaFile(lab, file) : null;
  if (!found) return new Response("Not found", { status: 404 });
  return serveCourseFile(req, found.key, found.type);
}
