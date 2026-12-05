import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { findPartner, recordPartnerClick } from "@/lib/partner-db";
import { PARTNER_COOKIE, PARTNER_KEEP_DAYS, partnerCodeOf } from "@/lib/partners";

/**
 * A creator's or faculty member's link, klymb.ai/p/PRATHAM: counts the open,
 * then shows the System Design page at their price. The code is kept in a
 * cookie for 30 days, so a buyer who comes back without the link still gets
 * the price and still counts for them; a newer partner link replaces it.
 * An old code still works; an unknown or paused code opens the normal page.
 */
export async function GET(req: Request, { params }: RouteContext<"/p/[code]">) {
  const typed = partnerCodeOf((await params).code);
  const sql = db();
  const found = typed && sql ? (await findPartner(sql, typed).catch(() => null))?.data ?? null : null;
  if (found && sql) await recordPartnerClick(sql, found.id).catch(() => {});

  const to = new URL(found ? `/system-design?p=${found.code}` : "/system-design", req.url);
  // Keep campaign tags the partner added (utm_campaign=reel-12), so the page records them too.
  const from = new URL(req.url).searchParams;
  for (const k of ["utm_source", "utm_medium", "utm_campaign"]) { const v = from.get(k); if (v) to.searchParams.set(k, v); }
  const res = NextResponse.redirect(to, 307);
  if (found) res.cookies.set(PARTNER_COOKIE, found.code, { maxAge: PARTNER_KEEP_DAYS * 86400, path: "/", sameSite: "lax", httpOnly: true, secure: to.protocol === "https:" });
  return res;
}
