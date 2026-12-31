"use client";

import "@/components/course-app/course-app.css";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { saveSettings, readPlayer } from "@/components/company/learn/player-store";
import { PlayerBar, toggleFullscreen, useFullscreen, useMenu, usePlayerShortcuts, type Opt, type PlayerActions } from "@/components/course-app/screens/PlayerControls";
import { CaptionLine, PausedMark, VideoError, useTouchBar } from "@/components/course-app/screens/PlayerParts";
import { VideoWatermark } from "@/components/course-app/lesson/VideoWatermark";
import { SPEED_PRESETS, speedLabel, type SubSize } from "@/lib/course-app";

/**
 * System Design's lesson player for any video file (user, 22 Dec): the same
 * controls bar, shortcuts, captions, play mark and error screen, without
 * the viewer's email on the picture (user, 22 Dec) unless a course passes it. What a course counts as watched stays with the course,
 * through the callbacks. Speed, volume and captions are kept in this browser
 * and shared with the workspace's System Design player.
 *
 * Give it a `key` when `src` can change, so each video starts afresh.
 */
interface Props {
  src: string; title: string; poster?: string;
  /** A WebVTT file. */
  captions?: string;
  preload?: "metadata" | "auto" | "none";
  /** The course's own handle on the video, to resume or autoplay it. */
  videoRef?: RefObject<HTMLVideoElement | null>;
  /** False while something else has the stage: the video pauses and the shortcuts rest. */
  active?: boolean;
  /** The viewer's email, faint over the picture. */
  watermark?: string;
  /** The captions are part of the picture, under the controls: while it plays the controls fade for a mouse as well as for touch. */
  fadeControls?: boolean;
  onTime?: (v: HTMLVideoElement) => void;
  onPause?: (v: HTMLVideoElement) => void;
  onSeeked?: (v: HTMLVideoElement) => void;
  onEnded?: (v: HTMLVideoElement) => void;
}

/** With several players on a page, the shortcuts belong to the one played last (the first one until then). */
let keysOwner: HTMLElement | null = null;

export function LessonPlayer({ src, title, poster, captions, preload = "metadata", videoRef, active = true, watermark, fadeControls = false, onTime, onPause, onSeeked, onEnded }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? own;
  const track = useRef<HTMLTrackElement>(null);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [err, setErr] = useState<"offline" | "failed" | null>(null);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [subs, setSubs] = useState(false);
  const [size, setSize] = useState<SubSize>("m");
  const [line, setLine] = useState("");
  // Where to carry on from, and whether to play, once a failed video has loaded again.
  const resume = useRef<number | null>(null);
  const ui = useMenu();
  const full = useFullscreen(box);
  const { barHidden, poke, tapped } = useTouchBar(playing, !!ui.menu, fadeControls);

  // The settings this browser kept, after the first render so the server's page and this one match.
  useEffect(() => {
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      const s = readPlayer().settings ?? {};
      if (s.speed) setSpeed(s.speed);
      if (s.subs) setSubs(true);
      if (s.subSize) setSize(s.subSize);
      const v = ref.current;
      // The page arrives with the video in it, so it may have loaded, failed or started before React was listening.
      if (v) {
        if (v.readyState > 0) { setD(v.duration); setT(v.currentTime); }
        if (v.error) setErr(navigator.onLine ? "failed" : "offline");
        setPlaying(!v.paused);
      }
      // The video reports both back through onVolumeChange.
      if (v && typeof s.volume === "number") v.volume = Math.min(1, Math.max(0, s.volume));
      if (v && s.muted) v.muted = true;
    });
    return () => { live = false; };
  }, [ref]);

  useEffect(() => { if (ref.current) ref.current.playbackRate = speed; }, [ref, speed]);
  useEffect(() => { if (!active) ref.current?.pause(); }, [ref, active]);
  useEffect(() => {
    const el = box.current;
    keysOwner ??= el;
    return () => { if (keysOwner === el) keysOwner = null; };
  }, []);

  // The captions file loads hidden and its line is drawn here, in the course's own style. iPhone's full screen is its own player, so there the browser draws them.
  useEffect(() => {
    const tt = track.current?.track;
    const v = ref.current;
    if (!tt || !v) return;
    tt.mode = "hidden";
    const onCue = () => setLine([...(tt.activeCues ?? [])].map((c) => (c as VTTCue).text.replace(/<[^>]+>/g, "")).join(" "));
    const enter = () => { if (subs) tt.mode = "showing"; };
    const leave = () => { tt.mode = "hidden"; };
    tt.addEventListener("cuechange", onCue);
    v.addEventListener("webkitbeginfullscreen", enter);
    v.addEventListener("webkitendfullscreen", leave);
    return () => {
      tt.removeEventListener("cuechange", onCue);
      v.removeEventListener("webkitbeginfullscreen", enter);
      v.removeEventListener("webkitendfullscreen", leave);
    };
  }, [ref, captions, subs]);

  const play = (v: HTMLVideoElement) => { v.play().catch(() => setPlaying(false)); };
  const seek = (to: number) => { const v = ref.current; if (v && v.duration) { v.currentTime = Math.min(v.duration, Math.max(0, to)); setT(v.currentTime); } };
  const pickSpeed = (x: number) => { setSpeed(x); saveSettings({ speed: x }); };
  const pickSubs = (x: boolean) => { setSubs(x); saveSettings({ subs: x }); };
  const setSound = (vol: number, off: boolean) => { const v = ref.current; if (v) { v.volume = vol; v.muted = off; } saveSettings({ volume: vol, muted: off }); };
  const on: PlayerActions = {
    toggle: () => { const v = ref.current; if (!v || err) return; if (v.paused) play(v); else v.pause(); },
    back: () => seek((ref.current?.currentTime ?? 0) - 10),
    forward: () => seek((ref.current?.currentTime ?? 0) + 10),
    nudge: (secs) => seek((ref.current?.currentTime ?? 0) + secs),
    seek,
    mute: () => setSound(muted && volume === 0 ? 0.5 : volume, !muted),
    volume: (v) => setSound(v, v === 0),
    speedStep: (dir) => { const next = dir > 0 ? SPEED_PRESETS.find((p) => p > speed) : SPEED_PRESETS.findLast((p) => p < speed); if (next) pickSpeed(next); },
    normalSpeed: () => pickSpeed(1),
    captions: () => { if (captions) pickSubs(!subs); },
    fullscreen: () => toggleFullscreen(box.current),
  };
  // Ours only when we were played last and are on screen (a hidden tab's player has no box).
  const owns = useCallback(() => keysOwner === box.current && !!box.current?.offsetParent || (!!box.current && document.fullscreenElement === box.current), []);
  usePlayerShortcuts(on, active, owns);

  const pick = (fn: () => void) => () => { fn(); ui.setMenu(null); };
  const SIZES: [SubSize, string][] = [["s", "Small"], ["m", "Medium"], ["l", "Large"]];
  const opts: { speed: Opt[][]; subs?: Opt[][] } = {
    speed: [SPEED_PRESETS.map((v) => ({ key: String(v), label: v === 1 ? "1× Normal" : speedLabel(v), on: speed === v, pick: pick(() => pickSpeed(v)) }))],
    ...(captions && {
      subs: [
        [{ key: "off", label: "Off", on: !subs, pick: pick(() => pickSubs(false)) }, { key: "en", label: "English", on: subs, pick: pick(() => pickSubs(true)) }],
        SIZES.map(([k, label]) => ({ key: k, label, on: size === k, pick: pick(() => { setSize(k); saveSettings({ subSize: k }); }) })),
      ],
    }),
  };

  return (
    <div className="sd-app bg-transparent!">
      <div ref={box} onPointerDownCapture={poke} onPointerMove={fadeControls ? (e) => { if (e.pointerType === "mouse") poke(); } : undefined} onFocusCapture={fadeControls ? poke : undefined} className="sd-watch @container relative flex items-center justify-center overflow-hidden bg-black">
        {err && (
          <VideoError offline={err === "offline"} t={t} retry={() => { resume.current = t; setErr(null); ref.current?.load(); }} />
        )}
        <video
          ref={ref}
          src={src}
          poster={poster}
          aria-label={title}
          playsInline
          preload={preload}
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => tapped(on.toggle)}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setD(v.duration);
            v.playbackRate = speed;
            if (resume.current !== null) { v.currentTime = resume.current; resume.current = null; play(v); }
          }}
          onDurationChange={(e) => { if (Number.isFinite(e.currentTarget.duration)) setD(e.currentTarget.duration); }}
          onTimeUpdate={(e) => { setT(e.currentTarget.currentTime); onTime?.(e.currentTarget); }}
          onSeeked={(e) => { setT(e.currentTarget.currentTime); onSeeked?.(e.currentTarget); }}
          onPlay={() => { keysOwner = box.current; setPlaying(true); }}
          onPause={(e) => { setPlaying(false); onPause?.(e.currentTarget); }}
          onEnded={(e) => { setPlaying(false); onEnded?.(e.currentTarget); }}
          onVolumeChange={(e) => { setVolume(e.currentTarget.volume); setMuted(e.currentTarget.muted); }}
          onError={() => { setPlaying(false); setErr(navigator.onLine ? "failed" : "offline"); }}
          className="block aspect-video w-full cursor-pointer bg-black"
        >
          {captions && <track ref={track} kind="captions" src={captions} srcLang="en" label="English" />}
        </video>
        {captions && subs && line && !err && <CaptionLine text={line} lang="en" size={size} />}
        {watermark && !err && <VideoWatermark text={watermark} />}
        {!playing && !err && <PausedMark />}
        <div className={clsx("transition-opacity duration-300", barHidden && "pointer-events-none opacity-0")}>
          <PlayerBar ui={ui} on={on} opts={opts} t={t} d={d} playing={playing} muted={muted} volume={volume} speed={speed} subs={captions ? subs : null} full={full} />
        </div>
      </div>
    </div>
  );
}
