"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pathInLink, VISIT_COOKIE, VISIT_GAP_MS, type PreviewEvent } from "@/lib/trust-ops/preview-events";

/**
 * On a client's private course preview link (user, 17 Dec): tells Klymb which
 * pages they open, how long they actively spend on each (only while the tab
 * is in view), and how far they watch each module video (25, 50, 75, 100%).
 * Scores are recorded by the server when a test is submitted. The page says
 * that Klymb sees this. Nothing is kept in a learner record.
 */

const LAST = "klymb.preview.last";
const hex16 = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");

/** This browser's id and this sitting's, renewed after 30 quiet minutes, in a cookie the server reads too. */
function touchVisit() {
  const now = Date.now();
  const had = new RegExp(`(?:^|; )${VISIT_COOKIE}=([a-f0-9]{16})\\.([a-f0-9]{16})`).exec(document.cookie);
  let last = 0;
  try { last = Number(localStorage.getItem(LAST)) || 0; } catch { /* private window: one sitting per cookie */ }
  const visitor = had?.[1] ?? hex16();
  const visit = had && now - last < VISIT_GAP_MS ? had[2] : hex16();
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${VISIT_COOKIE}=${visitor}.${visit}; path=/course-preview; max-age=${365 * 86400}; samesite=lax${secure}`;
  try { localStorage.setItem(LAST, String(now)); } catch { /* nothing to remember */ }
}

function send(root: string, events: PreviewEvent[]) {
  if (!events.length) return;
  touchVisit();
  const body = JSON.stringify({ events });
  const url = `${root}/events`;
  if (navigator.sendBeacon?.(url, new Blob([body], { type: "text/plain" }))) return;
  void fetch(url, { method: "POST", body, keepalive: true }).catch(() => {});
}

export function PreviewTracker() {
  const pathname = usePathname() ?? "";
  const root = pathname.split("/").slice(0, 3).join("/");
  const path = pathInLink(pathname);
  const active = useRef<{ path: string; since: number | null; ms: number } | null>(null);
  const reached = useRef(new Map<number, number>());

  // Active time on the page: counted while the tab is in view, sent when it leaves view, the page changes or closes.
  useEffect(() => {
    if (!path) return;
    const flush = () => {
      const a = active.current;
      if (!a) return;
      const ms = a.ms + (a.since !== null ? Date.now() - a.since : 0);
      a.ms = 0;
      a.since = document.visibilityState === "visible" ? Date.now() : null;
      const seconds = Math.round(ms / 1000);
      if (seconds >= 1) send(root, [{ kind: "time", path: a.path, detail: { seconds: Math.min(seconds, 4 * 3600) } }]);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else if (active.current && active.current.since === null) active.current.since = Date.now();
    };
    send(root, [{ kind: "page", path, detail: {} }]);
    active.current = { path, since: document.visibilityState === "visible" ? Date.now() : null, ms: 0 };
    reached.current = new Map();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      active.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [root, path]);

  // How far each module video was watched: once per mark, per page opened. Media events don't bubble, so listen while capturing.
  useEffect(() => {
    if (!path) return;
    const onMedia = (e: Event) => {
      const v = e.target;
      if (!(v instanceof HTMLVideoElement)) return;
      const m = /\/modules\/([1-8])\/video$/.exec(new URL(v.currentSrc || v.src, location.href).pathname);
      if (!m) return;
      const mod = Number(m[1]);
      const pct = e.type === "ended" ? 100 : e.type === "play" ? 0 : v.duration ? (v.currentTime / v.duration) * 100 : 0;
      const mark = [100, 75, 50, 25, 0].find((x) => pct >= (x === 100 ? 98 : x)) ?? 0;
      const had = reached.current.get(mod);
      if (had !== undefined && had >= mark) return;
      reached.current.set(mod, mark);
      send(root, [{ kind: "video", path: `/modules/${mod}`, detail: { module: mod, reached: mark } }]);
    };
    for (const t of ["play", "timeupdate", "ended"]) document.addEventListener(t, onMedia, true);
    return () => { for (const t of ["play", "timeupdate", "ended"]) document.removeEventListener(t, onMedia, true); };
  }, [root, path]);

  return null;
}
