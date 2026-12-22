"use client";

import { useEffect, useRef, useState } from "react";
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
    // Direct visits may require a user gesture for sound. Keep native controls
    // available even when the browser also disallows muted autoplay.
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
      video.pause();
    };
  }, [source, autoStart]);

  return (
    <>
      <video
        key={source}
        ref={player}
        aria-label={title}
        className="block aspect-video w-full bg-black"
        controls
        playsInline
        preload={autoStart ? "auto" : "none"}
        poster={`${source}.jpg`}
        src={`${source}.mp4`}
        onEnded={complete}
        onVolumeChange={event => {
          if (!event.currentTarget.muted) setMutedSource(null);
        }}
      >
        <track kind="captions" srcLang="en" label="English" src={`${source}.vtt`} />
        <a href={`${source}.mp4`}>Open the video</a>
      </video>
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
