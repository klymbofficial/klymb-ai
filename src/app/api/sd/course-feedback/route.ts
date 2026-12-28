import { NextResponse } from "next/server";
import { auth, verifiedEmailFrom } from "@/auth";
import { hasCourseAccess } from "@/lib/access";
import { checkRateLimit } from "@/lib/rate-limit";
import { parseCourseFeedback } from "@/lib/sd-course-feedback";
import { saveFeedback } from "@/lib/sd-course-feedback-data";
import { SD_COURSE } from "@/lib/sd-offer";

/** Feedback on the whole System Design course, from someone enrolled in it. Who they are comes from the sign-in, never the request. */
export async function POST(req: Request) {
  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) return NextResponse.json({ error: "Please sign in again, then send your feedback." }, { status: 401 });
  if (!(await hasCourseAccess(email, SD_COURSE, { failOpen: false }))) return NextResponse.json({ error: "This page is only for System Design learners." }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
  // The form was opened by someone else: they changed Google account in another tab. Never put their answers under this one.
  if (body?.email !== email) return NextResponse.json({ error: "You changed your Google account after opening this page. Please reload the page and try again." }, { status: 409 });
  const parsed = parseCourseFeedback(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const limit = await checkRateLimit("sd-course-feedback", { limit: 20, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "We already have your feedback. You can change it again in an hour." }, { status: 429 });

  if (!(await saveFeedback(email, session?.user?.name ?? null, parsed.value))) {
    return NextResponse.json({ error: "We couldn't save it right now. Your answers are still here, so please try again in a minute." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
