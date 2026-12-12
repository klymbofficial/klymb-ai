"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";

/*
 * What every course card drawing shares (CourseArt, RoadmapArt): a 380 × 200
 * frame with a soft drop shadow, the reduced-motion switch, and the sparkle.
 */

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (fn: () => void) => {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};
export const useMotion = () => !useSyncExternalStore(subscribeMotion, () => window.matchMedia(REDUCE).matches, () => false);

/** A four-point sparkle centred on 0,0. */
export const sparkle = (s: number) => {
  const k = s * 0.2;
  return `M0 ${-s}C${k} ${-k} ${k} ${-k} ${s} 0C${k} ${k} ${k} ${k} 0 ${s}C${-k} ${k} ${-k} ${k} ${-s} 0C${-k} ${-k} ${-k} ${-k} 0 ${-s}Z`;
};

export function Frame({ children }: { children: (shadow: string) => ReactNode }) {
  const id = `art${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 380 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
      <defs>
        <filter id={id} x="-25%" y="-25%" width="150%" height="170%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#201e1d" floodOpacity="0.13" />
        </filter>
      </defs>
      {children(`url(#${id})`)}
    </svg>
  );
}

