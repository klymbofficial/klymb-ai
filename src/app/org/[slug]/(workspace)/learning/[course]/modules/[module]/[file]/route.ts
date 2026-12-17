import { TRUST_OPS_COURSE, trustOpsModule } from "@/data/trust-ops/course";
import { viewOf } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { myTrustOpsAssignment } from "@/lib/company/trust-ops-data";
import { db } from "@/lib/db/client";
import { serveCourseFile } from "@/lib/trust-ops/serve";

export const dynamic = "force-dynamic";

/**
 * A module's video or its thumbnail ("poster"), from the private bucket
 * under trust-ops/. (The workbook is read as lessons, built from its text.) Only to someone the course
 * is assigned to, or someone who assigns it (preview). The video link lasts
 * three hours, long enough to watch with pauses.
 */
export async function GET(req: Request, { params }: RouteContext<"/org/[slug]/learning/[course]/modules/[module]/[file]">) {
  const { slug, course, module, file } = await params;
  const m = course === TRUST_OPS_COURSE && /^[1-8]$/.test(module) ? trustOpsModule(Number(module)) : null;
  const known = file === "video" || file === "poster";
  if (!m || !known) return new Response("Not found", { status: 404 });
  const member = await requireCompany(slug);
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
  if (mine === undefined) return new Response("Try again in a minute.", { status: 503 });
  if (mine === null && viewOf(member) === "self") return new Response("This course isn't assigned to you.", { status: 403 });
  if (file === "video") return serveCourseFile(req, `trust-ops/videos/module-${m.no}.mp4`, "video/mp4", { seconds: 3 * 3600 });
  return serveCourseFile(req, `trust-ops/thumbs/module-${m.no}.jpg`, "image/jpeg");
}
