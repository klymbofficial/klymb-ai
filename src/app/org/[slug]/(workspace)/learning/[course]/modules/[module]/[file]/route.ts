import { TRUST_OPS_COURSE } from "@/data/trust-ops/course";
import { viewOf } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { myTrustOpsAssignment } from "@/lib/company/trust-ops-data";
import { db } from "@/lib/db/client";
import { moduleFile } from "@/lib/trust-ops/course-files";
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
  const found = course === TRUST_OPS_COURSE ? moduleFile(module, file) : null;
  if (!found) return new Response("Not found", { status: 404 });
  const member = await requireCompany(slug);
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
  if (mine === undefined) return new Response("Try again in a minute.", { status: 503 });
  if (mine === null && viewOf(member) === "self") return new Response("This course isn't assigned to you.", { status: 403 });
  return serveCourseFile(req, found.key, found.type, { seconds: found.seconds });
}
