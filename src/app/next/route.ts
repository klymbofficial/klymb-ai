import { NextResponse } from "next/server";
import { NEXT_HACKATHON } from "@/data/hackathon";

/**
 * klymb.ai/next: the next hackathon's own page, whichever that is. Certificate
 * emails, the preview of a shared certificate, Hold On and our posts all give
 * this address, so it must keep working.
 * What follows the "?" (where a visitor came from) goes along.
 */
export function GET(req: Request) {
  const from = new URL(req.url);
  const to = new URL(`/hackathons/${NEXT_HACKATHON.slug}`, from);
  to.search = from.search;
  return NextResponse.redirect(to, 307);
}
