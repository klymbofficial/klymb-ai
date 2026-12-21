import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { AD_COOKIE, AD_WINDOW_DAYS, adCookieOf, adTagOf, isAdOffer } from "@/lib/chatgpt-ads";
import { saveTouch } from "@/lib/chatgpt-ads-db";
import { CONSENT_COOKIE, choiceOf } from "@/lib/consent";
import { db } from "@/lib/db/client";
import { isLinkBot } from "@/lib/partners";
import { checkRateLimit } from "@/lib/rate-limit";

const TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ad_id"];

/**
 * One visit from a ChatGPT Ads link. Keeps the ad's tags and a random browser
 * id, so a later sign-up or payment can be credited to the ad. No email, IP
 * address or full URL is kept, and nothing at all once analytics is turned off.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const landing = body?.landing;
  const q = new URLSearchParams();
  for (const k of TAGS) { const v = body?.[k]; if (typeof v === "string") q.set(k, v.slice(0, 200)); }
  const tag = adTagOf(q);
  if (!isAdOffer(landing) || !tag) return NextResponse.json({ ok: false }, { status: 400 });

  const jar = await cookies();
  if (choiceOf(jar.get(CONSENT_COOKIE)?.value) === "necessary") return NextResponse.json({ ok: true });
  if (isLinkBot((await headers()).get("user-agent") ?? "")) return NextResponse.json({ ok: true });
  // Generous: many phones on one mobile network share an address.
  if (!(await checkRateLimit("ad_visit", { limit: 300, windowMinutes: 60 })).allowed) return NextResponse.json({ ok: false }, { status: 429 });

  const sql = db();
  if (!sql) return NextResponse.json({ ok: false }, { status: 503 });
  const visitor = adCookieOf(jar.get(AD_COOKIE)?.value)?.visitor ?? crypto.randomUUID();
  const { data } = await saveTouch(sql, visitor, landing, tag);
  if (!data) return NextResponse.json({ ok: false }, { status: 503 });
  // Readable by the page on purpose: "No thanks" on the cookie notice deletes it there and then.
  jar.set(AD_COOKIE, `${visitor}.${data.id}`, { maxAge: AD_WINDOW_DAYS * 86400, path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return NextResponse.json({ ok: true });
}
