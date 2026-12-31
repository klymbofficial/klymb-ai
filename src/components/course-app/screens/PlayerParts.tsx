"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { fmt, type SubSize } from "@/lib/course-app";
import { Icon } from "../icons";
import { SUB_SIZE_CLASS } from "./PlayerControls";

/*
 * What the lesson player draws over its video, shared by the course's own
 * player (Player) and the one every other company course uses (LessonPlayer).
 */

/** Phones and tablets: no mouse to hover with, so the controls hide on their own while the video plays. */
const TOUCH_QUERY = "(hover: none)";
const watchTouch = (cb: () => void) => { const m = window.matchMedia(TOUCH_QUERY); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const useTouch = () => useSyncExternalStore(watchTouch, () => window.matchMedia(TOUCH_QUERY).matches, () => false);
/** How long the controls stay up after the last tap while the video plays. */
const BAR_IDLE_MS = 2500;

/** On touch screens (and with a mouse too, given `always`) the controls fade out BAR_IDLE_MS after the last tap while playing; a tap brings them back. */
export function useTouchBar(playing: boolean, hold?: boolean, always = false) {
  const touch = useTouch() || always;
  const [shown, setShown] = useState(true);
  const [pokes, setPokes] = useState(0);
  // The tap that brings the controls back shouldn't also pause the video.
  const revealing = useRef(false);
  const barHidden = touch && playing && !hold && !shown;
  useEffect(() => {
    if (!touch || !playing || hold || !shown) return;
    const id = setTimeout(() => setShown(false), BAR_IDLE_MS);
    return () => clearTimeout(id);
  }, [touch, playing, hold, shown, pokes]);
  return {
    barHidden,
    poke: () => { revealing.current = barHidden; setShown(true); setPokes((n) => n + 1); },
    tapped: (toggle: () => void) => { if (revealing.current) { revealing.current = false; return; } toggle(); },
  };
}

export function VideoError({ offline, t, retry }: { offline: boolean; t: number; retry: () => void }) {
  return (
    <div className="sd-a-in absolute inset-0 z-[3] flex flex-col justify-end gap-2 bg-sd-ink p-4 text-white lg:p-7" style={{ animationDuration: ".3s" }}>
      <span className="flex text-sd-accent-400"><Icon name="alert" className="block size-5 flex-none lg:size-10" /></span>
      <span className="text-xl leading-[1.1] font-extrabold lg:text-[32px]">{offline ? "You’re offline" : "This video didn’t load"}</span>
      <span className="max-w-[520px] text-[13px] leading-[1.4] lg:text-[15px]">
        {offline ? "Reconnect to keep watching." : `Your place is saved at ${fmt(t)}.`}
      </span>
      <div className="mt-1 flex gap-2">
        <button type="button" onClick={retry} className="sd-btn h-10 border-0 bg-sd-accent-400 text-sd-ink hover:bg-sd-accent-300"><Icon name="rotR" size={16} />Try again</button>
      </div>
    </div>
  );
}

export function PausedMark() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-black/18">
      <span className="sd-a-pop flex size-16 items-center justify-center rounded-xl bg-sd-accent-400 text-sd-ink shadow-[0_8px_24px_rgba(0,0,0,.35)]"><Icon name="play" size={28} /></span>
    </div>
  );
}

export function CaptionLine({ text, lang, size }: { text: string; lang: string; size: SubSize }) {
  return (
    <div aria-live="off" lang={lang} className="pointer-events-none absolute inset-x-0 bottom-[84px] z-[2] flex justify-center">
      <span className={clsx("max-w-[86%] bg-black/75 px-[0.5em] py-[0.2em] text-center leading-[1.4] font-semibold text-white", SUB_SIZE_CLASS[size])}>{text}</span>
    </div>
  );
}
