import { moduleFile } from "@/lib/trust-ops/course-files";
import { previewLink } from "@/lib/trust-ops/preview-links";
import { serveCourseFile } from "@/lib/trust-ops/serve";

export const dynamic = "force-dynamic";

/** A module's video or thumbnail for the private preview link: the same files as the workspace's route, once the link is on. */
export async function GET(req: Request, { params }: RouteContext<"/course-preview/[code]/modules/[module]/[file]">) {
  const { code, module, file } = await params;
  const found = moduleFile(module, file);
  if (!found || !(await previewLink(code))) return new Response("Not found", { status: 404 });
  return serveCourseFile(req, found.key, found.type, { seconds: found.seconds });
}
