"use client";

import { useEffect } from "react";
import { adTagOf, type AdOffer } from "@/lib/chatgpt-ads";
import { readConsent } from "@/lib/consent";

/** The link already reported in this tab, so a re-render never makes a second visitor. */
let sent = "";

/**
 * Reports a visit from a ChatGPT Ads link to our own server, and to nobody
 * else. Only the ad's tags go. Honours "No thanks" on the cookie notice.
 */
export function ChatgptAdVisit({ landing }: { landing: AdOffer }) {
  useEffect(() => {
    const report = () => {
      const { search } = window.location;
      const q = new URLSearchParams(search);
      if (!adTagOf(q) || readConsent()?.choice === "necessary" || sent === landing + search) return;
      sent = landing + search;
      const tags = Object.fromEntries(["utm_source", "utm_medium", "utm_campaign", "utm_content", "ad_id"].map((k) => [k, q.get(k)]));
      fetch("/api/ads/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ landing, ...tags }), keepalive: true }).catch(() => {});
    };
    report();
    window.addEventListener("klymb:consent", report);
    return () => window.removeEventListener("klymb:consent", report);
  }, [landing]);
  return null;
}
