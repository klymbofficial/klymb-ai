import { moduleFile } from "@/lib/trust-ops/course-files";
import { previewCodeOk } from "@/lib/trust-ops/preview-link";
import { serveCourseFile } from "@/lib/trust-ops/serve";

export const dynamic = "force-dynamic";

/** A module's video or thumbnail for the private preview link: the same files as the workspace's route, once the code checks out. */
export async function GET(req: Request, { params }: RouteContext<"/course-preview/[code]/modules/[module]/[file]">) {
  const { code, module, file } = await params;
  const found = previewCodeOk(code) ? moduleFile(module, file) : null;
  if (!found) return new Response("Not found", { status: 404 });
  return serveCourseFile(req, found.key, found.type, { seconds: found.seconds });
}
