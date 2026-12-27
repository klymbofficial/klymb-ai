import { existsSync } from "node:fs";
import path from "node:path";
import { currentEmail } from "@/auth";
import { getCourse } from "@/data/courses/registry";
import { signedLink } from "@/lib/r2";

export const dynamic = "force-dynamic";

/** Only a course's own video files, by name. */
const FILE = /^[a-z0-9-]+\.mp4$/;

/** The video files a course's modules play. */
function courseVideos(course: string) {
  const c = getCourse(course);
  return new Set(c ? c.modules.flatMap((m) => m.blocks.flatMap((b) => (b.type === "video" ? [b.file] : []))) : []);
}

/**
 * Plays a self-paced course's video: redirects a signed-in learner to a fresh
 * signed R2 link for <course>/<file> in the private bucket. Only files that one
 * of the course's modules plays are served. On `next dev`, a local copy at
 * public/videos/<course>/<file> (not committed) plays instead when there is one,
 * as it does everywhere R2 isn't set up.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/courses/[course]/video/[file]">) {
  const { course, file } = await params;
  if (!FILE.test(file) || !courseVideos(course).has(file)) return new Response("Not found", { status: 404 });
  if (!(await currentEmail())) return new Response("Sign in to watch this lesson.", { status: 401 });
  const local = `/videos/${course}/${file}`;
  const devCopy = process.env.NODE_ENV === "development" && existsSync(path.join(process.cwd(), "public", local));
  const url = (devCopy ? null : await signedLink(`${course}/${file}`)) ?? local;
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
