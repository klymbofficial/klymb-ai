"use client";

import { readConsent } from "@/lib/consent";

/*
 * Where people drop off on the offer page, one step at a time, for the funnel
 * in admin. Sent straight away, because the next step often leaves the page.
 * Honours "Turn analytics off", and never gets in the way of a purchase.
 */

export type OfferStep = "view" | "form_start" | "details" | "coupon" | "claim" | "blocked" | "open_browser" | "google" | "order_failed" | "rzp_open" | "rzp_closed" | "rzp_failed" | "paid"
  /** How far down the page they got, and how much of the free intro they watched. */
  | `scroll_${25 | 50 | 75 | 100}` | "intro_play" | "intro_sound" | `intro_${25 | 50 | 75 | 100}`;

export type OfferTrackProps = { inApp: boolean; campaign: string | null; partner?: string | null };

const ANON_KEY = "klymb.sd.anon";

function anon() {
  try {
    let id = window.localStorage.getItem(ANON_KEY);
    if (!id) { id = crypto.randomUUID(); window.localStorage.setItem(ANON_KEY, id); }
    return id;
  } catch {
    return null;
  }
}

/**
 * `coupon` is the code they came with or applied, so admin can see what each shared link led to.
 * `name` and `phone` are what they have typed into the form so far, so admin can tell who a visitor was
 * even if they never pressed submit; "details" is sent when they leave a field with something new in it.
 */
export function trackOffer(step: OfferStep, props: { inApp: boolean; campaign: string | null; coupon?: string | null; intern?: string | null; partner?: string | null; name?: string | null; phone?: string | null }) {
  try {
    const id = anon();
    if (!id || readConsent()?.choice === "necessary") return;
    const body = JSON.stringify({
      anon: id,
      device: window.innerWidth < 768 ? "phone" : "desktop",
      events: [{ e: "offer", step, path: window.location.pathname, props: { inApp: props.inApp, ...(props.campaign ? { campaign: props.campaign } : {}), ...(props.coupon ? { coupon: props.coupon } : {}), ...(props.intern ? { intern: props.intern } : {}), ...(props.partner ? { partner: props.partner } : {}), ...(props.name?.trim() ? { name: props.name.trim().slice(0, 120) } : {}), ...(props.phone?.trim() ? { phone: props.phone.trim().slice(0, 24) } : {}) } }],
    });
    fetch("/api/sd/events", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch { /* tracking never breaks the page */ }
}
