import { existsSync } from "node:fs";
import path from "node:path";
import { currentEmail } from "@/auth";
import { getCourse } from "@/data/courses/registry";
import { hasCourseAccess } from "@/lib/access";
import { signedLink } from "@/lib/r2";
import { VIBE_COURSE, VIBE_INTRO } from "@/lib/vibe-course";

/** Courses whose videos only a learner with a seat may play; the others need a sign-in only. */
const PAID = new Set<string>([VIBE_COURSE]);

export const dynamic = "force-dynamic";

/** Only a course's own video files, by name. */
const FILE = /^[a-z0-9-]+\.mp4$/;

/** The video files a course's modules play. */
function courseVideos(course: string) {
  const c = getCourse(course);
  return new Set(c ? c.modules.flatMap((m) => m.blocks.flatMap((b) => (b.type === "video" ? [b.file] : []))) : []);
}

/**
 * Redirects to a fresh signed R2 link for a course video. Only the Vibe
 * overview clip is public. On `next dev`, a local copy at
 * public/videos/<course>/<file> (not committed) plays instead when there is one,
 * as it does everywhere R2 isn't set up.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/courses/[course]/video/[file]">) {
  const { course, file } = await params;
  const publicIntro = course === VIBE_COURSE && file === VIBE_INTRO.file;
  if (!publicIntro) {
    if (!FILE.test(file) || !courseVideos(course).has(file)) return new Response("Not found", { status: 404 });
    const email = await currentEmail();
    if (!email) return new Response("Sign in to watch this lesson.", { status: 401 });
    // Fails closed: a database error never plays a paid lesson.
    if (PAID.has(course) && !(await hasCourseAccess(email, course, { failOpen: false }))) return new Response("Buy the course to watch this lesson.", { status: 403 });
  }
  const local = `/videos/${course}/${file}`;
  const devCopy = process.env.NODE_ENV === "development" && existsSync(path.join(process.cwd(), "public", local));
  const url = (devCopy ? null : await signedLink(`${course}/${file}`)) ?? local;
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
