"use client";

import { readConsent } from "@/lib/consent";
import { exponentOf } from "@/lib/pricing";

/*
 * Meta Pixel, for Instagram ads shown to people who visited the course page.
 * It loads only for visitors who tapped OK on the cookie notice (choice "all");
 * "Turn analytics off", or no answer yet, means no pixel. Our event parameters exclude contact
 * details. Automatic advanced matching is controlled in Events Manager.
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "2185386479036437";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

// Keep preview deployments and local checkout tests out of the live dataset.
function canTrack() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (host === "www.klymb.ai" || host === "klymb.ai") && readConsent()?.choice === "all";
}

/** Meta's loader, without the noscript image: defines fbq at once and fetches fbevents.js. */
export function loadMetaPixel() {
  if (!canTrack() || window.fbq || !META_PIXEL_ID) return;
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args);
    else n.queue!.push(args);
  } as Fbq;
  n.push = n;
  n.loaded = true;
  n.version = "2.0";
  n.queue = [];
  window.fbq = n;
  window._fbq = n;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  n("init", META_PIXEL_ID);
}

/** Sends a standard event if the pixel is loaded; silently does nothing otherwise. */
export function metaTrack(event: "PageView" | "ViewContent" | "Lead" | "InitiateCheckout", params?: Record<string, string | number>) {
  try {
    if (!canTrack()) return;
    loadMetaPixel();
    if (!window.fbq) return;
    if (params) window.fbq("track", event, params);
    else window.fbq("track", event);
  } catch { /* tracking never breaks the page */ }
}

/**
 * A free webinar sign-up, as Meta's "Lead", so our ads can aim at people who
 * register. Counts only a saved seat or waitlist place: a cancelled seat and
 * the answer bots get don't count, and a paid seat is a Purchase instead.
 */
export function metaWebinarLead(state: unknown, webinar: string) {
  if (state === "confirmed" || state === "waiting") metaTrack("Lead", { content_name: webinar });
}

/**
 * A saved /join form, as Meta's "Lead", so each course ad's sign-ups are
 * counted. Not sent when nothing was written, such as the answer bots get.
 * Only the course name goes: never what the person typed.
 */
export function metaJoinLead(saved: unknown, course = "System Design") {
  if (saved === true) metaTrack("Lead", { content_name: course });
}

const trackedOrders = new Set<string>();

/** Call only after the server has verified the Razorpay payment. */
export function metaPurchase(
  order: { order_id: string; amount: number; currency: string; key_id: string },
  contentName: string,
) {
  try {
    if (!canTrack() || !order.key_id.startsWith("rzp_live_") || !order.order_id ||
        !Number.isSafeInteger(order.amount) || order.amount <= 0 || !order.currency) return;
    const eventID = "purchase_" + order.order_id;
    if (trackedOrders.has(eventID)) return;
    loadMetaPixel();
    if (!window.fbq) return;
    window.fbq("track", "Purchase", {
      value: order.amount / 10 ** exponentOf(order.currency),
      currency: order.currency,
      content_name: contentName,
    }, { eventID });
    trackedOrders.add(eventID);
  } catch { /* Tracking failures must never interrupt paid access. */ }
}
