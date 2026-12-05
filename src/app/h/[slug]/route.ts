import { NextResponse } from "next/server";
import { LINK_COOKIE, LINK_COOKIE_DAYS, recordLinkClick } from "@/lib/hackathon-links";
import { normaliseLinkSlug } from "@/lib/hackathon-validate";

/**
 * A college's hackathon link, klymb.ai/h/abes-college: counts the click,
 * remembers the college in this browser for 30 days, and opens /hackathons
 * where the visitor picks either event. An unknown slug just opens the page.
 */
export async function GET(req: Request, { params }: RouteContext<"/h/[slug]">) {
  const slug = normaliseLinkSlug((await params).slug);
  const res = NextResponse.redirect(new URL("/hackathons", req.url), 307);
  if (slug && (await recordLinkClick(slug))) {
    res.cookies.set(LINK_COOKIE, slug, { path: "/", maxAge: LINK_COOKIE_DAYS * 86400, sameSite: "lax", secure: true, httpOnly: true });
  }
  return res;
}
