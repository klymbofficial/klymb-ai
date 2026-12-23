import "server-only";
import { cookies } from "next/headers";
import { AD_COOKIE, AD_WINDOW_DAYS, adCookieOf, type AdOffer, type AdTag } from "@/lib/chatgpt-ads";
import { CONSENT_COOKIE, choiceOf } from "@/lib/consent";
import type { Db } from "@/lib/db/client";

/*
 * Carries a ChatGPT Ads visit through sign-in, the form and the payment.
 * Nothing here can stop a sale: db() hands errors back instead of throwing,
 * and callers ignore them. Before migration 0139 the writes simply fail.
 */

/** One browser, one ad, one day: a reload only moves last_seen_at. */
export function saveTouch(sql: Db, visitor: string, landing: AdOffer, tag: AdTag) {
  return sql.row<{ id: string }>`
    insert into course.ad_touches (visitor_id, day, landing, offer, ad_id, campaign)
    values (${visitor}::uuid, (now() at time zone 'Asia/Kolkata')::date, ${landing}, ${tag.offer}, ${tag.adId}, ${tag.campaign})
    on conflict (visitor_id, day, landing, coalesce(offer, ''), coalesce(ad_id, ''), coalesce(campaign, ''))
      do update set last_seen_at = now()
    returning id
  `;
}

/** The ad visit this browser came with, unless they turned analytics off. */
export async function currentTouch(): Promise<string | null> {
  try {
    const jar = await cookies();
    if (choiceOf(jar.get(CONSENT_COOKIE)?.value) === "necessary") return null;
    return adCookieOf(jar.get(AD_COOKIE)?.value)?.touch ?? null;
  } catch {
    return null;
  }
}

/** Their form was accepted and saved. Counted once per person and offer, for the first ad that led to it. */
export async function creditRegistration(sql: Db, touch: string | null, email: string, offer: AdOffer) {
  if (!touch) return;
  await sql.run`
    insert into course.ad_registrations (email, offer, touch_id)
    select ${email}, ${offer}, t.id from course.ad_touches t
     where t.id = ${touch}::uuid and t.last_seen_at > now() - make_interval(days => ${AD_WINDOW_DAYS}::int)
    on conflict (email, offer) do nothing
  `;
}

/** Ties an order to the ad visit, before it is paid. */
export async function creditOrder(sql: Db, touch: string | null, orderId: string) {
  if (!touch) return;
  await sql.run`
    update course.payments p set ad_touch_id = t.id from course.ad_touches t
     where p.razorpay_order_id = ${orderId} and t.id = ${touch}::uuid
       and t.last_seen_at > now() - make_interval(days => ${AD_WINDOW_DAYS}::int)
  `;
}
