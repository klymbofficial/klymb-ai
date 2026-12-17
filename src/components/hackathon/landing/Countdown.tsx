"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));

/** After zero, the page is asked for again after a random 1–6 s, so a full room doesn't arrive in the same second… */
const REFRESH_SPREAD_MS = [1000, 6000] as const;
/** …and again every 15 s, up to 8 times, in case this device's clock runs ahead of the server's and the page came back unchanged. */
const RETRY_MS = 15_000;
const RETRIES = 8;

/**
 * Days, hours, minutes and seconds to `targetIso`, ticking every second. Dashes until it mounts, so the server and client render alike.
 * When a countdown the visitor watched reaches zero (kickoff, or the deadline), the page is fetched again so the next phase shows
 * without a reload: the briefs and entry form at kickoff, the closed form at the deadline. The new page brings a new target, or
 * none, which ends the retries.
 */
export function Countdown({ targetIso, label }: { targetIso: string; label: string }) {
  const router = useRouter();
  const [t, setT] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  const [live, setLive] = useState("");

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    // Only a countdown seen running refreshes: one already at zero on arrival means the server still says so, and asking again won't help.
    const watched = target > Date.now();
    const refreshes: number[] = [];
    let refreshing = false;
    let lastMinute = -1;

    function ended() {
      if (!watched || refreshing) return;
      refreshing = true;
      const [lo, hi] = REFRESH_SPREAD_MS;
      const delay = lo + Math.random() * (hi - lo);
      for (let i = 0; i <= RETRIES; i++) refreshes.push(window.setTimeout(() => router.refresh(), delay + i * RETRY_MS));
    }

    function tick() {
      const ms = Math.max(0, target - Date.now());
      const total = Math.floor(ms / 1000);
      const d = Math.floor(total / 86400);
      const h = Math.floor((total % 86400) / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      setT({ d, h, m, s });
      if (m !== lastMinute) {
        lastMinute = m;
        setLive(ms === 0 ? "The countdown has ended." : `${d} days, ${h} hours and ${m} minutes remaining.`);
      }
      if (ms === 0) ended();
      return ms;
    }

    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(() => {
      if (tick() === 0) window.clearInterval(timer);
    }, 1000);
    const onVisibility = () => { if (!document.hidden) tick(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      refreshes.forEach((id) => window.clearTimeout(id));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [targetIso, router]);

  const show = t ? { d: pad(t.d), h: pad(t.h), m: pad(t.m), s: pad(t.s) } : { d: "--", h: "--", m: "--", s: "--" };
  const units = [["d", "Days"], ["h", "Hrs"], ["m", "Min"], ["s", "Sec"]] as const;

  return (
    <div className="hk-count" role="timer" aria-label={label}>
      {units.map(([k, name], i) => (
        <div key={k} className="hk-count__group">
          {i > 0 && <span className="hk-count__sep" aria-hidden="true">:</span>}
          <div className="hk-count__unit">
            <span className="hk-count__value">{show[k]}</span>
            <span className="hk-count__label">{name}</span>
          </div>
        </div>
      ))}
      <p className="sr-only" aria-live="polite">{live}</p>
    </div>
  );
}
