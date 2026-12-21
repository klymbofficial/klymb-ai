import { getTrack } from "@/data/tracks";
import { dayLock } from "@/lib/access";
import { getAdmin } from "@/lib/admin/auth";
import { claudeSetupAccess, companyClaudeAccess } from "@/lib/claude-setup";
import { lastOpenDay } from "@/lib/day-lock";
import { getLearnerState } from "@/lib/learner/data";
import { signedLink } from "@/lib/r2";
import { opensLater } from "@/lib/release";

export const dynamic = "force-dynamic";

const TRACK = "claude";
/** The bootcamp's own files, by name: day-01.mp4 … day-30.mp4, and day-00-setup.mp4 (Day 0). */
const FILE = /^day-(\d{2})(-setup)?\.mp4$/;

/**
 * Plays a Claude bootcamp video: redirects to a fresh signed link in the
 * private R2 bucket, under claude/. An admin may play any of them (the day
 * page's preview); a learner only on the Claude track, once it has opened,
 * and only a day their day page would open for them. In a company's
 * workspace, anyone it was assigned to (or who assigns it) plays any day out.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/claude-video/[file]">) {
  const { file } = await params;
  const match = FILE.exec(file);
  if (!match) return new Response("Not found", { status: 404 });
  const day = Number(match[1]);

  // Day 0 (setup) is open to everyone enrolled, before the course opens.
  if (day === 0) {
    if (!(await claudeSetupAccess())) return new Response("Sign in to the Claude bootcamp to watch.", { status: 403 });
  } else if (!(day <= lastOpenDay(TRACK) && (await companyClaudeAccess())) && !(await getAdmin())) {
    // In a company's workspace every day out is open, in any order (user, 21 Dec); otherwise the learner's own lock.
    const state = await getLearnerState(TRACK);
    if (state.state !== "enrolled") return new Response("Sign in to the Claude bootcamp to watch.", { status: 403 });
    if (opensLater(TRACK)) return new Response("The bootcamp hasn't opened yet.", { status: 403 });
    const track = getTrack(TRACK)!;
    const lock = await dayLock({
      email: state.learner.email, track: TRACK, price: track.price, day,
      submittedDays: state.submissions.map((s) => s.day),
    });
    if (lock !== "open") return new Response("This day isn't open for you yet.", { status: 403 });
  }

  const url = await signedLink(`${TRACK}/${file}`);
  if (!url) return new Response("Videos aren't set up here.", { status: 503 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
