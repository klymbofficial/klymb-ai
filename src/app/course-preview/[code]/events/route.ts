import { cookies } from "next/headers";
import { cleanPreviewEvent, readVisit, VISIT_COOKIE, type PreviewEvent } from "@/lib/trust-ops/preview-events";
import { placeOf, previewLink, recordPreviewEvents } from "@/lib/trust-ops/preview-links";

export const dynamic = "force-dynamic";

/**
 * What a client does on their preview link (user, 17 Dec): a few events at a
 * time from PreviewTracker (pages opened, active time, how far a video was
 * watched), with the browser and sitting from its cookie. Odd events are
 * dropped; the city, region, country and phone or desktop come from Vercel
 * here, never the IP.
 */
export async function POST(req: Request, { params }: RouteContext<"/course-preview/[code]/events">) {
  const link = await previewLink((await params).code);
  if (!link) return new Response(null, { status: 404 });
  const visit = readVisit((await cookies()).get(VISIT_COOKIE)?.value);
  const body = (await req.json().catch(() => null)) as { events?: unknown } | null;
  const events = Array.isArray(body?.events) ? body.events.slice(0, 20).map(cleanPreviewEvent).filter((e): e is PreviewEvent => e !== null) : [];
  if (visit && events.length) await recordPreviewEvents(link, visit, placeOf(req.headers), events);
  return new Response(null, { status: 204 });
}
