"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { markWatched } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";

/**
 * A day's video (user, 12 Dec: watch, then push). Counts as watched once the
 * viewer has played through 90% of it without skipping ahead, or reached the
 * end that way; then it is saved once on the server. Where they left off and
 * their speed are kept in this browser.
 */

const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;
const DONE_AT = 0.9;
/** Forward jumps bigger than this (seconds) are a skip, not playback. */
const SKIP = 3;

export function AiEngPlayer({ slug, day, src, captions, watched: initiallyWatched, onWatched }: {
  slug: string; day: number; src: string; captions?: string; watched: boolean; onWatched?: () => void;
}) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const reached = useRef(0);
  const last = useRef(0);
  const saving = useRef(false);
  const key = `klymb.ai-eng.day-${day}`;
  const [watched, setWatched] = useState(initiallyWatched);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null") as { at?: number; reached?: number; speed?: number } | null;
      if (saved?.reached) reached.current = saved.reached;
      // After this render, so the saved speed doesn't cascade a second one.
      if (saved?.speed && SPEEDS.includes(saved.speed as (typeof SPEEDS)[number])) queueMicrotask(() => setSpeed(saved.speed!));
      const v = video.current;
      if (v && saved?.at) {
        const seek = () => { v.currentTime = saved.at!; last.current = saved.at!; };
        if (v.readyState >= 1) seek(); else v.addEventListener("loadedmetadata", seek, { once: true });
      }
    } catch { /* nothing kept */ }
  }, [key]);

  useEffect(() => { if (video.current) video.current.playbackRate = speed; }, [speed]);

  const save = useCallback((extra: Record<string, number> = {}) => {
    try { localStorage.setItem(key, JSON.stringify({ at: video.current?.currentTime ?? 0, reached: reached.current, speed, ...extra })); } catch { /* private mode */ }
  }, [key, speed]);

  const finish = useCallback(async () => {
    if (watched || saving.current) return;
    saving.current = true;
    const ok = await markWatched(slug, day).catch(() => false);
    saving.current = false;
    if (ok) { setWatched(true); onWatched?.(); router.refresh(); } else setFailed(true);
  }, [watched, slug, day, onWatched, router]);

  const onTime = () => {
    const v = video.current;
    if (!v || !v.duration) return;
    const t = v.currentTime;
    // Only steady playback that carries on from the furthest point watched
    // moves it forward; playing from a spot skipped ahead to doesn't count.
    const steady = t >= last.current && t - last.current <= SKIP;
    const fromReached = last.current <= reached.current + SKIP;
    if (t > reached.current && steady && fromReached) reached.current = t;
    last.current = t;
    setProgress(Math.min(1, reached.current / v.duration));
    if (reached.current / v.duration >= DONE_AT) finish();
  };

  return (
    <div>
      <div className="overflow-hidden rounded-2xl bg-black shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5">
        <video
          ref={video}
          className="aspect-video w-full bg-black"
          controls
          playsInline
          preload="metadata"
          controlsList="nodownload"
          onTimeUpdate={onTime}
          onPause={() => save()}
          onSeeked={() => { last.current = video.current?.currentTime ?? 0; save(); }}
          onEnded={() => { save({ at: 0 }); if (reached.current / (video.current?.duration || 1) >= DONE_AT - 0.05) finish(); }}
        >
          <source src={src} type="video/mp4" />
          {captions && <track kind="captions" src={captions} srcLang="en" label="English" />}
        </video>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Playback speed" className="inline-flex rounded-full bg-black/[0.04] p-1 text-xs font-semibold">
          {SPEEDS.map((s) => (
            <button key={s} type="button" aria-pressed={speed === s} onClick={() => setSpeed(s)} className={clsx("min-h-8 min-w-11 rounded-full px-2.5 tabular-nums transition", speed === s ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink")}>
              {s}×
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2 text-sm" aria-live="polite">
          {watched ? (
            <><span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-[#15803d] text-[11px] text-white">✓</span><span className="font-semibold text-[#14532d]">Video watched</span></>
          ) : failed ? (
            <span className="font-semibold text-error">Couldn&apos;t save that you watched it. Reload and play the last part again.</span>
          ) : (
            <><span className="relative h-1.5 w-24 overflow-hidden rounded-full bg-black/10"><span className="absolute inset-y-0 left-0 rounded-full bg-red-strong" style={{ width: `${Math.min(100, Math.round((progress / DONE_AT) * 100))}%` }} /></span><span className="text-muted">Watch to the end to count it</span></>
          )}
        </p>
      </div>
    </div>
  );
}

/**
 * Video and task as two tabs, like a System Design lesson's Video and Lesson
 * check. Both stay mounted, so the video keeps its place.
 */
export function LessonTabs({ video, task, taskDone }: { video: ReactNode; task: ReactNode; taskDone: boolean }) {
  const [tab, setTab] = useState<"video" | "task">("video");
  const tabs = [
    { key: "video" as const, label: "Video", icon: "▶" },
    { key: "task" as const, label: "Your task", icon: taskDone ? "✓" : null },
  ];
  return (
    <div>
      <div role="tablist" aria-label="Day" className="mb-4 inline-flex rounded-full bg-black/[0.05] p-1 text-sm font-semibold">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 transition", tab === t.key ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink")}>
            {t.icon && <span aria-hidden="true" className="text-xs">{t.icon}</span>}{t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className={clsx(tab !== "video" && "hidden")}>{video}</div>
      <div role="tabpanel" className={clsx(tab !== "task" && "hidden")}>{task}</div>
    </div>
  );
}
