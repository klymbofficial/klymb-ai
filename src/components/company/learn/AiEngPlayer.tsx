"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import { markWatched } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";

/**
 * A day's video (user, 12 Dec: watch, then push). Counts as watched once the
 * viewer has played through 90% of it without skipping ahead, or reached the
 * end that way; then it is saved once on the server. Where they left off is
 * kept in this browser, separately for each language.
 */

const DONE_AT = 0.9;
/** Forward jumps bigger than this (seconds) are a skip, not playback. */
const SKIP = 3;

export function AiEngPlayer({ slug, day, title, lang, src, captions, active, watched: initiallyWatched, onWatched }: {
  slug: string; day: number; title: string;
  /** False while the task is up: the video pauses. */
  active: boolean;
  /** The video's language, when the day has more than one: each keeps its own place. */
  lang?: string;
  src: string; captions?: string; watched: boolean; onWatched?: () => void;
}) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const reached = useRef(0);
  const last = useRef(0);
  const saving = useRef(false);
  const key = `klymb.ai-eng.day-${day}${lang ? `.${lang.toLowerCase()}` : ""}`;
  const [watched, setWatched] = useState(initiallyWatched);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null") as { at?: number; reached?: number } | null;
      if (saved?.reached) reached.current = saved.reached;
      const v = video.current;
      if (v && saved?.at) {
        const seek = () => { v.currentTime = saved.at!; last.current = saved.at!; };
        if (v.readyState >= 1) seek(); else v.addEventListener("loadedmetadata", seek, { once: true });
      }
    } catch { /* nothing kept */ }
  }, [key]);

  const save = useCallback((extra: Record<string, number> = {}) => {
    try { localStorage.setItem(key, JSON.stringify({ at: video.current?.currentTime ?? 0, reached: reached.current, ...extra })); } catch { /* private mode */ }
  }, [key]);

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
      <div className="overflow-hidden rounded-lg bg-black">
        <LessonPlayer
          videoRef={video}
          src={src}
          title={title}
          captions={captions}
          active={active}
          onTime={onTime}
          onPause={() => save()}
          onSeeked={() => { last.current = video.current?.currentTime ?? 0; save(); }}
          onEnded={() => { save({ at: 0 }); if (reached.current / (video.current?.duration || 1) >= DONE_AT - 0.05) finish(); }}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <p className="flex items-center gap-2 text-sm" aria-live="polite">
          {watched ? (
            <><span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-[#15803d] text-[11px] text-white">✓</span><span className="font-semibold text-[#14532d]">Video watched</span></>
          ) : failed ? (
            <span className="font-semibold text-error">Couldn&apos;t save that you watched it. Reload and play the last part again.</span>
          ) : (
            <><span className="relative h-1.5 w-24 overflow-hidden rounded-full bg-black/10"><span className="absolute inset-y-0 left-0 rounded-full bg-red-strong" style={{ width: `${Math.min(100, Math.round((progress / DONE_AT) * 100))}%` }} /></span><span className="text-muted">Watched {Math.min(100, Math.round((progress / DONE_AT) * 100))}%</span></>
          )}
        </p>
      </div>
    </div>
  );
}
