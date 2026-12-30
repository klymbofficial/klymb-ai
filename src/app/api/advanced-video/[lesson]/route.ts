import { currentEmail } from "@/auth";
import { advancedLesson } from "@/data/system-design/advanced-practice";
import { advancedAccess } from "@/lib/advanced-access";
import { signedLink } from "@/lib/r2";

export const dynamic = "force-dynamic";

/**
 * Plays an Advanced System Design video: redirects to a fresh signed R2 link.
 * They sit in their own folder of the bucket, out of reach of /api/video, which
 * opens a file to anyone with a System Design seat.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/advanced-video/[lesson]">) {
  const { lesson } = await params;
  if (!advancedLesson(lesson)) return new Response("Not found", { status: 404 });
  const email = await currentEmail();
  const access = !!email && (await advancedAccess(email));
  if (access !== true) return new Response(access ? "Please try again." : "This lesson is in the Advanced course.", { status: access ? 503 : 403 });
  const url = await signedLink(`system-design-advanced/lesson-${lesson}.mp4`);
  if (!url) return new Response("Videos aren't set up here.", { status: 503 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
