import { currentEmail } from "@/auth";
import { AI_ENG_COURSE, aiEngVideoFiles } from "@/data/ai-engineering/course";
import { hasCourseAccess } from "@/lib/access";
import { companyCourseEmail, previewsCourses } from "@/lib/company/auth";
import { signedLink } from "@/lib/r2";
import { isFreeVideo } from "@/lib/sd-lessons";
import { SD_COURSE } from "@/lib/sd-offer";

export const dynamic = "force-dynamic";

/** Only the course's own video files, by name: nothing else in the bucket. */
const FILE = /^[a-z0-9-]+\.mp4$/;

/**
 * Plays a System Design video: redirects to a fresh signed R2 link. The
 * overview is open to everyone; every lesson needs a seat, through Google or,
 * for a company-assigned seat, the workspace sign-in. AI Engineering's day
 * videos (ai-eng-day-N.mp4, in the same folder of the bucket) also play for
 * anyone assigned that course, or who assigns courses in a company (to
 * preview a day), and no other file does. Without
 * R2 keys (local dev) the free videos fall back to their copies in public/,
 * which hold no paid lesson.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/video/[file]">) {
  const { file } = await params;
  if (!FILE.test(file)) return new Response("Not found", { status: 404 });
  if (!isFreeVideo(file)) {
    // A Google sign-in, or a workspace sign-in for a course the company assigned (user, 26 Nov).
    const email = (await currentEmail()) ?? (await companyCourseEmail(SD_COURSE));
    const seat = !!email && (await hasCourseAccess(email, SD_COURSE));
    const borrowed = !seat && aiEngVideoFiles.has(file) && (!!(await companyCourseEmail(AI_ENG_COURSE)) || (await previewsCourses()));
    if (!seat && !borrowed) return new Response("This lesson is in the full course.", { status: 403 });
  }
  const url = (await signedLink(`system-design/${file}`)) ?? `/videos/system-design/${file}`;
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
