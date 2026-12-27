"use client";

import { useEffect, useRef, useState } from "react";
import { trackOffer, type OfferTrackProps } from "@/lib/sd-offer-track";

const INTRO = { src: "/api/video/overview-21day.mp4", poster: "/videos/system-design/overview-21day-poster.jpg", caption: "Course intro · 2:26 · Hinglish, free to watch" };
const INTRO_ENGLISH = { src: "/api/video/course-intro-en.mp4", poster: "/videos/system-design/course-intro-en-poster.jpg", caption: "Course intro · 2:19 · English, free to watch" };

/**
 * The free course intro on the offer page. It starts by itself with sound where
 * the browser allows that. Most block sound until the visitor taps, so there it
 * plays muted, its captions burned in, with a button for the sound. Visitors who
 * asked for less motion or less data start it themselves.
 */
export function IntroVideo({ track, english = false }: { track?: OfferTrackProps; english?: boolean }) {
  const intro = english ? INTRO_ENGLISH : INTRO;
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  // Each mark once per page: started, sound on, and a quarter, half, three quarters and the end watched.
  const sent = useRef(new Set<string>());
  const mark = (step: "intro_play" | "intro_sound" | "intro_25" | "intro_50" | "intro_75" | "intro_100") => {
    if (!track || sent.current.has(step)) return;
    sent.current.add(step);
    trackOffer(step, track);
  };
  const progress = (v: HTMLVideoElement) => {
    if (!v.duration) return;
    const pct = (v.currentTime / v.duration) * 100;
    for (const q of [25, 50, 75, 100] as const) if (pct >= q - (q === 100 ? 2 : 0)) mark(`intro_${q}`);
  };

  useEffect(() => {
    const v = video.current;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  }, []);

  const unmute = () => {
    const v = video.current;
    if (!v) return;
    v.muted = false;
    v.play().catch(() => {});
  };

  return (
    <figure id="course-intro" className="m-0 flex flex-col gap-2">
      <div className="relative">
        <video ref={video} controls playsInline preload="none" poster={intro.poster} controlsList="nodownload" onVolumeChange={(e) => { setMuted(e.currentTarget.muted); if (!e.currentTarget.muted && !e.currentTarget.paused) mark("intro_sound"); }} onPlay={(e) => { mark("intro_play"); if (!e.currentTarget.muted) mark("intro_sound"); }} onTimeUpdate={(e) => progress(e.currentTarget)} className="block aspect-video w-full rounded-xl border border-[rgba(246,239,228,.18)] bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] lg:rounded-2xl">
          <source src={intro.src} type="video/mp4" />
        </video>
        {muted && (
          <button type="button" onClick={unmute} className="absolute top-1/2 left-1/2 flex h-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-2 rounded-full border-0 bg-[#fbf6ee] px-5 text-sm font-extrabold whitespace-nowrap text-[#1a1410] shadow-[0_8px_24px_rgba(0,0,0,.35)]">
            <span aria-hidden>🔊</span>Tap for sound
          </button>
        )}
      </div>
      <figcaption className="text-xs text-[#b9ad9f]">{intro.caption}</figcaption>
    </figure>
  );
}
