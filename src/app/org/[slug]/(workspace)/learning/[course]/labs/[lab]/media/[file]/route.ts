import { TRUST_OPS_COURSE, labsForMedia } from "@/data/trust-ops/course";
import { viewOf } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { myTrustOpsAssignment } from "@/lib/company/trust-ops-data";
import { db } from "@/lib/db/client";
import { labHasFile, mediaKey, mediaOf } from "@/lib/trust-ops/media";
import { serveCourseFile } from "@/lib/trust-ops/serve";

export const dynamic = "force-dynamic";

/**
 * One media file of a lab case (user, 15 Dec). Only to someone who could open
 * the lab: a learner it's assigned to, or someone who assigns it (preview).
 * Only files the lab lists. On Vercel, a redirect to a signed R2 link that
 * dies in 15 minutes; on a laptop, the file from .data/, so trying it never
 * touches the real bucket.
 */
export async function GET(req: Request, { params }: RouteContext<"/org/[slug]/learning/[course]/labs/[lab]/media/[file]">) {
  const { slug, course, lab: labSlug, file } = await params;
  const member = await requireCompany(slug);
  const labs = course === TRUST_OPS_COURSE ? labsForMedia(labSlug) : [];
  const media = mediaOf(file);
  if (!media || !labs.some((l) => labHasFile(l, file))) return new Response("Not found", { status: 404 });

  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member) : undefined;
  if (mine === undefined) return new Response("Try again in a minute.", { status: 503 });
  if (mine === null && viewOf(member) === "self") return new Response("This course isn't assigned to you.", { status: 403 });

  return serveCourseFile(req, mediaKey(labSlug, file), media.type);
}
