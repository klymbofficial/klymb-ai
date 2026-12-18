"use client";

import { useEffect } from "react";
import { reduceMotion } from "@/components/landing/motion";

/**
 * The homepage's scroll reveals for the For Teams page: anything marked
 * data-reveal inside #teams-page rises in the first time it comes into view
 * (landing.css). The homepage's ScrollMotion can't do it here, since on site
 * pages the first .kl on the page is the nav's wrapper. Nothing runs for
 * visitors who ask for reduced motion.
 */
export function TeamsMotion() {
  useEffect(() => {
    const root = document.getElementById("teams-page");
    if (!root || reduceMotion() || !("IntersectionObserver" in window)) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.setAttribute("data-in", "");
    });
    root.setAttribute("data-motion", "");
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => el.hasAttribute("data-in") || io.observe(el));
    return () => {
      io.disconnect();
      root.removeAttribute("data-motion");
    };
  }, []);
  return null;
}
