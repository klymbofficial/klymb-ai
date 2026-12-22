"use client";

import clsx from "clsx";
import { useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import {
  SPEED_PRESETS, audioTrack, audioTracks, fmt, hasQuickCheck, lesson, quickCheckAt, seekTo, setSpeed, speedLabel, stepSpeed, subtitleLangs, togglePlay,
  type CourseState, type SubLang, type SubSize,
} from "@/lib/course-app";
import { Icon } from "../icons";
import type { Act } from "../useCourseApp";

/** Subtitles are drawn over the clean (wide) cut; the portrait cut has them burned in. */
export function canSubtitle(s: CourseState) {
  return !!audioTrack(s)?.wide && subtitleLangs(s.cur).length > 0;
}

export const SUB_SIZE_CLASS: Record<SubSize, string> = {
  s: "text-[clamp(11px,1.7cqw,18px)]",
  m: "text-[clamp(13px,2.1cqw,22px)]",
  l: "text-[clamp(14px,2.8cqw,30px)]",
};

const back10 = (p: CourseState): CourseState => ({ ...p, t: Math.max(0, p.t - 10), ended: false, upNext: 0 });
const fwd10 = (p: CourseState): CourseState => ({ ...p, t: Math.min(lesson(p.cur).secs, p.t + 10) });
const toggleSubs = (p: CourseState): CourseState => ({ ...p, subs: !p.subs });
const toggleMute = (p: CourseState): CourseState => ({ ...p, muted: !p.muted, volume: p.muted && p.volume === 0 ? 0.5 : p.volume });

/**
 * Fullscreen for the lesson video. The whole player box goes fullscreen so the
 * design's own controls come with it; iPhone Safari can only fullscreen a
 * <video>, so it falls back to the native player there.
 */
export function toggleFullscreen(box: HTMLElement | null = document.getElementById("lesson-watch")) {
  if (document.fullscreenElement) { void document.exitFullscreen(); return; }
  const video = box?.querySelector("video") as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
  if (box?.requestFullscreen) box.requestFullscreen().catch(() => video?.webkitEnterFullscreen?.());
  else video?.webkitEnterFullscreen?.();
}

/** Whether the lesson video (or the player in `box`) is full screen right now, for the button's icon and label. */
export function useFullscreen(box?: RefObject<HTMLElement | null>) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () => setFull(box ? !!box.current && document.fullscreenElement === box.current : document.fullscreenElement?.id === "lesson-watch");
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [box]);
  return full;
}

/**
 * Player shortcuts while a lesson video is on screen: K plays or pauses, J/L
 * and ←/→ jump 10 seconds (a focused scrubber keeps its own arrows), C, M, F,
 * < > and 0 for subtitles, mute, full screen and speed. Space is handled with
 * the app's other keys.
 */
/** Keys that switch something on and off: a held one fires once. */
const TOGGLE_KEYS = ["k", "K", "c", "C", "m", "M", "f", "F", ">", ".", "<", ",", "0"];
/** Controls that use the arrow keys themselves. */
const ARROW_OWNERS = '[role="slider"], [role="tab"], [role="radio"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="listbox"], [role="radiogroup"], [role="menu"]';

/** What the controls and shortcuts do, whatever keeps the player's state. */
export interface PlayerActions {
  toggle: () => void; back: () => void; forward: () => void;
  /** Seek by these seconds, from the scrubber's own arrow keys. */
  nudge: (secs: number) => void;
  seek: (t: number) => void;
  mute: () => void; volume: (v: number) => void;
  speedStep: (dir: 1 | -1) => void; normalSpeed: () => void;
  captions: () => void; fullscreen: () => void;
}

const actionsFor = (act: Act): PlayerActions => ({
  toggle: () => act(togglePlay), back: () => act(back10), forward: () => act(fwd10),
  nudge: (secs) => act((p) => seekTo(p, p.t + secs)), seek: (t) => act((p) => seekTo(p, t)),
  mute: () => act(toggleMute), volume: (volume) => act((p) => ({ ...p, volume, muted: volume === 0 })),
  speedStep: (dir) => act((p) => stepSpeed(p, dir)), normalSpeed: () => act((p) => setSpeed(p, 1)),
  captions: () => act(toggleSubs), fullscreen: () => toggleFullscreen(),
});

/** The course's lesson: arrows seek only while its video is on screen, the other keys whenever the lesson is. */
const lessonOwns = (arrow: boolean) => !arrow || !!document.getElementById("lesson-watch");

export function usePlayerKeys(act: Act, active: boolean) {
  const on = useMemo(() => actionsFor(act), [act]);
  usePlayerShortcuts(on, active, lessonOwns);
}

/** `owns` says whether a key press (an arrow, or any other) is this player's to answer. */
export function usePlayerShortcuts(actions: PlayerActions, active: boolean, owns: (arrow: boolean) => boolean) {
  const latest = useRef({ on: actions, owns });
  useEffect(() => { latest.current = { on: actions, owns }; });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const { on, owns } = latest.current;
      const el = e.target instanceof HTMLElement ? e.target : null;
      const tag = el?.tagName ?? "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      const arrow = k === "ArrowLeft" || k === "ArrowRight";
      // Arrows seek only while the video is on screen, and leave arrow-driven controls (sliders, tabs, options) alone.
      if (!owns(arrow) || (arrow && el?.closest(ARROW_OWNERS))) return;
      // A held key repeats many times a second: seeking may repeat, but toggles fire once, or the video flickers between play and pause.
      if (e.repeat && !arrow && !"jJlL".includes(k)) { if (TOGGLE_KEYS.includes(k)) e.preventDefault(); return; }
      if (k === "k" || k === "K") on.toggle();
      else if (k === "j" || k === "J" || k === "ArrowLeft") on.back();
      else if (k === "l" || k === "L" || k === "ArrowRight") on.forward();
      else if (k === ">" || k === ".") on.speedStep(1);
      else if (k === "<" || k === ",") on.speedStep(-1);
      else if (k === "0") on.normalSpeed();
      else if (k === "c" || k === "C") on.captions();
      else if (k === "m" || k === "M") on.mute();
      else if (k === "f" || k === "F") on.fullscreen();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}

export type MenuKey = "speed" | "audio" | "subs";

/** Which player menu is open; a press anywhere outside the controls (marked data-sd-menu) closes it. */
export function useMenu() {
  const [menu, setMenu] = useState<MenuKey | null>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => { if (!(e.target as Element | null)?.closest?.("[data-sd-menu]")) setMenu(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(null); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [menu]);
  const toggle = (k: MenuKey) => setMenu((m) => (m === k ? null : k));
  return { menu, setMenu, toggle };
}

export interface Opt { key: string; label: string; on: boolean; pick: () => void }

/** The choices in each menu: speed presets, the lesson's voice-overs, and subtitles by language and size. */
function options(s: CourseState, act: Act, done: () => void): Record<MenuKey, Opt[][]> {
  const voice = audioTrack(s);
  const original = audioTracks(s.cur)[0]?.lang;
  const cc: "off" | SubLang = s.subs ? s.subLang : "off";
  return {
    speed: [SPEED_PRESETS.map((v) => ({ key: String(v), label: v === 1 ? "1× Normal" : speedLabel(v), on: s.speed === v, pick: () => { act((p) => setSpeed(p, v)); done(); } }))],
    audio: [audioTracks(s.cur).map((tr) => ({
      key: tr.lang, label: tr.lang === original ? `${tr.lang} (original)` : tr.lang, on: tr.lang === voice?.lang,
      pick: () => { act((p) => ({ ...p, audio: tr.lang, toast: `Audio: ${tr.lang}. Picking up at ${fmt(p.t)}`, toastUntil: Date.now() + 2200 })); done(); },
    }))],
    subs: [
      ([["off", "Off"], ...subtitleLangs(s.cur)] as ["off" | SubLang, string][]).map(([v, label]) => ({
        key: v, label, on: cc === v, pick: () => { act((p) => (v === "off" ? { ...p, subs: false } : { ...p, subs: true, subLang: v })); done(); },
      })),
      [
        { key: "s", label: "Small", on: s.subSize === "s", pick: () => { act((p) => ({ ...p, subSize: "s" as const })); done(); } },
        { key: "m", label: "Medium", on: s.subSize === "m", pick: () => { act((p) => ({ ...p, subSize: "m" as const })); done(); } },
        { key: "l", label: "Large", on: s.subSize === "l", pick: () => { act((p) => ({ ...p, subSize: "l" as const })); done(); } },
      ],
    ],
  };
}

const MENU_TITLE: Record<MenuKey, string> = { speed: "Speed", audio: "Audio", subs: "Subtitles" };
const MENU_GROUPS: Record<MenuKey, string[]> = { speed: [""], audio: [""], subs: ["Subtitles", "Size"] };

const barBase = "flex h-11 flex-none cursor-pointer items-center justify-center rounded-lg p-0 text-white hover:bg-white/16";
/** In a player under 360px wide the icon buttons narrow and the time drops its total, so the whole row, Fullscreen included, fits a 320px phone. */
const barBtn = `${barBase} w-9 @max-[359px]:w-8 sm:w-10`;

/** The course's lesson on the shared controls bar. */
export function VideoBar({ s, act, ui }: { s: CourseState; act: Act; ui: ReturnType<typeof useMenu> }) {
  const on = useMemo(() => actionsFor(act), [act]);
  return (
    <PlayerBar
      ui={ui} on={on} opts={options(s, act, () => ui.setMenu(null))}
      t={s.t} d={lesson(s.cur).secs} playing={s.playing} muted={s.muted} volume={s.volume} speed={s.speed}
      subs={canSubtitle(s) ? s.subs : null} full={useFullscreen()}
      marks={(s.notes[s.cur] ?? []).map((n) => n.t)}
      quickCheck={hasQuickCheck(s.cur) && !s.qcDone.includes(s.cur) ? quickCheckAt(s.cur) : null}
    />
  );
}

/**
 * The controls sit on the video, YouTube-style. A scrubber, then play,
 * ±10s and the time; speed, audio and captions open a row of chips above.
 * Shared by the course and every company course's player (LessonPlayer), so
 * they look and work the same (user, 22 Dec).
 */
export function PlayerBar({ ui, on, opts, t, d, playing, muted, volume, speed, subs, full, marks = [], quickCheck = null }: {
  ui: ReturnType<typeof useMenu>; on: PlayerActions;
  /** Each menu's choices; the audio button shows only when there is an audio menu. */
  opts: Partial<Record<MenuKey, Opt[][]>>;
  /** Now and the length, in seconds; the length is 0 until the video says. */
  t: number; d: number;
  playing: boolean; muted: boolean; volume: number; speed: number;
  /** Captions on or off; null when the video has none. */
  subs: boolean | null;
  full: boolean;
  /** Notes pinned on the scrubber, in seconds. */
  marks?: number[];
  quickCheck?: number | null;
}) {
  const at = (x: number) => `${(d > 0 ? (x / d) * 100 : 0).toFixed(2)}%`;
  const cur = at(t);
  const open = ui.menu;
  const quiet = muted || volume === 0;
  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    on.seek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * d);
  };
  return (
    <div data-sd-menu onClick={(e) => e.stopPropagation()} className="absolute inset-x-0 bottom-0 z-[2] flex cursor-default flex-col bg-gradient-to-b from-transparent to-black/82 to-42% px-1.5 pt-[26px] pb-1 text-white">
      {open && (
        <div role="menu" aria-label={MENU_TITLE[open]} className="sd-a-in absolute right-2 bottom-[calc(100%-22px)] flex w-[min(300px,calc(100%-16px))] flex-col gap-2.5 rounded-[10px] bg-[rgba(18,16,15,.94)] p-2.5" style={{ animationDuration: ".2s" }}>
          {(opts[open] ?? []).map((group, g) => (
            <div key={g} className="flex flex-col gap-1.5">
              {MENU_GROUPS[open][g] && <span className="text-[10px] font-extrabold tracking-[0.1em] text-white/72 uppercase">{MENU_GROUPS[open][g]}</span>}
              <div className="flex flex-wrap gap-1.5">
                {group.map((o) => (
                  <button key={o.key} type="button" role="menuitemradio" aria-checked={o.on} onClick={o.pick} className={clsx("cursor-pointer rounded-full border-[1.5px] px-3 py-[7px] text-xs font-bold", o.on ? "border-sd-accent-400 bg-sd-accent-400 text-sd-ink" : "border-white/35 bg-transparent text-white")}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div onClick={seek} role="slider" tabIndex={0} aria-label="Seek" aria-valuemin={0} aria-valuemax={d} aria-valuenow={Math.round(t)} aria-valuetext={`${fmt(t)} of ${fmt(d)}`}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") on.nudge(-5); else if (e.key === "ArrowRight") on.nudge(5); else return; e.preventDefault(); }}
        className="relative mx-2.5 flex h-[18px] cursor-pointer items-center">
        <div className="absolute inset-x-0 h-1 rounded-full bg-white/30" />
        <div className="absolute left-0 h-1 rounded-full bg-sd-accent-400" style={{ width: cur }} />
        {marks.filter((n) => n <= d).map((n, i) => <div key={i} className="absolute top-[3px] -ml-px h-3 w-[3px] rounded-sm bg-white" style={{ left: at(n) }} />)}
        {quickCheck !== null && (
          <div className="absolute top-[3px] -ml-[5px] size-[11px] rotate-45 border-[2.5px] border-sd-accent-400 bg-sd-ink" style={{ left: at(quickCheck) }} />
        )}
        <div className="absolute -ml-1.5 size-[13px] rounded-full border-2 border-white bg-sd-accent-400" style={{ left: cur }} />
      </div>
      <div className="flex items-center gap-0.5">
        <button type="button" onClick={on.toggle} aria-label={playing ? "Pause" : "Play"} className={barBtn}><Icon name={playing ? "pause" : "play"} size={22} /></button>
        <button type="button" onClick={on.back} aria-label="Back 10 seconds" className={barBtn}><Icon name="rotL" /></button>
        <button type="button" onClick={on.forward} aria-label="Forward 10 seconds" className={barBtn}><Icon name="rotR" /></button>
        <button type="button" onClick={on.mute} aria-label={quiet ? "Unmute" : "Mute"} title={quiet ? "Unmute (M)" : "Mute (M)"} className={barBtn}><Icon name={quiet ? "mute" : "volume"} /></button>
        <input
          type="range" min={0} max={1} step={0.05} value={quiet ? 0 : volume}
          onChange={(e) => on.volume(Number(e.target.value))}
          aria-label="Volume" aria-valuetext={`${Math.round((quiet ? 0 : volume) * 100)}%`}
          className="mr-1 hidden w-20 cursor-pointer accent-sd-accent-400 @xl:block"
        />
        <span className="pl-1 text-xs font-semibold whitespace-nowrap tabular-nums">{fmt(t)}<span className="max-[359px]:hidden"> / {fmt(d)}</span></span>
        <span className="flex-1" />
        <button type="button" onClick={() => ui.toggle("speed")} aria-label={`Playback speed ${speedLabel(speed)}`} aria-expanded={ui.menu === "speed"} className={clsx(barBase, "w-11 text-[13px] font-extrabold sm:w-10")}>{speedLabel(speed)}</button>
        {opts.audio && <button type="button" onClick={() => ui.toggle("audio")} aria-label="Audio language" aria-expanded={ui.menu === "audio"} className={barBtn}><Icon name="headphones" /></button>}
        {subs !== null && (
          <button type="button" onClick={() => ui.toggle("subs")} aria-label="Captions" aria-expanded={ui.menu === "subs"} className={clsx(barBtn, "text-xs font-extrabold")}>
            <span className={clsx("rounded border-[1.5px] border-white px-[5px] py-0.5", subs ? "border-sd-accent-400 bg-sd-accent-400 text-sd-ink" : "bg-transparent")}>CC</span>
          </button>
        )}
        <button type="button" onClick={on.fullscreen} aria-label={full ? "Exit full screen" : "Full screen"} className={barBtn}><Icon name={full ? "exitFullscreen" : "fullscreen"} /></button>
      </div>
    </div>
  );
}
