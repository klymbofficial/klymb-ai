"use client";

import { useEffect, useRef, useState } from "react";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import { useCompletion, type Tracking } from "@/components/company/learn/genai-rag/Completion";

export function CourseVideo({ base, slug, title, tracking, autoStart = true }: { base: string; slug: string; title: string; tracking?: Tracking; autoStart?: boolean }) {
  const source = `${base}/media/${slug}`;
  const { done, complete, error } = useCompletion(tracking, "video");
  const player = useRef<HTMLVideoElement>(null);
  const [mutedSource, setMutedSource] = useState<string | null>(null);

  useEffect(() => {
    const video = player.current;
    // Not while it is out of sight, such as a lesson opened on its lab.
    if (!video || !autoStart || window.location.hash === "#lab") return;
    let active = true;
    // Sound turned back on from the player's own controls: nothing left to offer.
    const heard = () => { if (!video.muted) setMutedSource(null); };
    video.addEventListener("volumechange", heard);
    // Direct visits may require a user gesture for sound. The player's controls
    // stay available even when the browser also disallows muted autoplay.
    video.play().catch(async (error: unknown) => {
      if (!active || !(error instanceof DOMException) || error.name !== "NotAllowedError" || !video.offsetParent) return;
      video.muted = true;
      try {
        await video.play();
        if (active && video.muted) setMutedSource(source);
      } catch {
        if (active) video.muted = false;
      }
    });
    return () => {
      active = false;
      video.removeEventListener("volumechange", heard);
      video.pause();
    };
  }, [source, autoStart]);

  return (
    <>
      <LessonPlayer
        key={source}
        videoRef={player}
        src={`${source}.mp4`}
        title={title}
        poster={`${source}.jpg`}
        captions={`${source}.vtt`}
        preload={autoStart ? "auto" : "none"}
        onEnded={complete}
      />
      {mutedSource === source && (
        <button type="button" className="w-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          onClick={() => { if (player.current) player.current.muted = false; }}>
          Turn on sound
        </button>
      )}
      {done && <p className="px-5 py-2 text-sm text-green-800">✓ Video watched</p>}
      {error && <button className="p-3 underline" onClick={complete}>Video progress wasn’t saved. Try again</button>}
    </>
  );
}
