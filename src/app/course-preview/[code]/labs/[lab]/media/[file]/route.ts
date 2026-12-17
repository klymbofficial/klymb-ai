import { labMediaFile } from "@/lib/trust-ops/course-files";
import { previewLink } from "@/lib/trust-ops/preview-links";
import { serveCourseFile } from "@/lib/trust-ops/serve";

export const dynamic = "force-dynamic";

/** One media file of a lab case for the private preview link: only files the lab lists, once the link is on. */
export async function GET(req: Request, { params }: RouteContext<"/course-preview/[code]/labs/[lab]/media/[file]">) {
  const { code, lab, file } = await params;
  const found = labMediaFile(lab, file);
  if (!found || !(await previewLink(code))) return new Response("Not found", { status: 404 });
  return serveCourseFile(req, found.key, found.type);
}
