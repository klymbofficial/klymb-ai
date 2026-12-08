"use client";

import { useEffect } from "react";
import { trackOffer, type OfferTrackProps } from "@/lib/sd-offer-track";

/** How far down the course page a visitor got: a quarter, half, three quarters, the end. Each once per page. */
export function ScrollTrack(props: OfferTrackProps) {
  const { inApp, campaign, partner } = props;
  useEffect(() => {
    const sent = new Set<number>();
    const check = () => {
      const page = document.documentElement;
      const pct = ((window.scrollY + window.innerHeight) / Math.max(1, page.scrollHeight)) * 100;
      for (const q of [25, 50, 75, 100] as const) {
        if (pct >= q - (q === 100 ? 3 : 0) && !sent.has(q)) { sent.add(q); trackOffer(`scroll_${q}`, { inApp, campaign, partner }); }
      }
      if (sent.size === 4) window.removeEventListener("scroll", onScroll);
    };
    let queued = false;
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; check(); }); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [inApp, campaign, partner]);
  return null;
}
