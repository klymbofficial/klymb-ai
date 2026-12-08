import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { findPartner, recordPartnerClick } from "@/lib/partner-db";
import { clickDeviceOf, clickSourceOf, isLinkBot, PARTNER_COOKIE, PARTNER_KEEP_DAYS, partnerCodeOf } from "@/lib/partners";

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
  const ua = req.headers.get("user-agent") ?? "";
  // A link preview drawing the card in WhatsApp or Instagram isn't a person tapping it.
  if (found && sql && !isLinkBot(ua)) {
    const geo = (h: string) => { const v = req.headers.get(h); try { return v ? decodeURIComponent(v).slice(0, 80) : null; } catch { return v?.slice(0, 80) ?? null; } };
    const had = req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${PARTNER_COOKIE}=([^;]*)`))?.[1];
    await recordPartnerClick(sql, found.id, {
      source: clickSourceOf(ua, req.headers.get("referer")).slice(0, 80), device: clickDeviceOf(ua),
      city: geo("x-vercel-ip-city"), region: geo("x-vercel-ip-country-region"), country: geo("x-vercel-ip-country"),
      repeat: had === found.code,
    }).catch(() => {});
  }

  const to = new URL(found ? `/system-design?p=${found.code}` : "/system-design", req.url);
  // Keep campaign tags the partner added (utm_campaign=reel-12), so the page records them too.
  const from = new URL(req.url).searchParams;
  for (const k of ["utm_source", "utm_medium", "utm_campaign"]) { const v = from.get(k); if (v) to.searchParams.set(k, v); }
  const res = NextResponse.redirect(to, 307);
  if (found) res.cookies.set(PARTNER_COOKIE, found.code, { maxAge: PARTNER_KEEP_DAYS * 86400, path: "/", sameSite: "lax", httpOnly: true, secure: to.protocol === "https:" });
  return res;
}
