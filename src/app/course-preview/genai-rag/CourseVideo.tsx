"use client";

import { useCompletion, type Tracking } from "@/components/company/learn/genai-rag/Completion";

export function CourseVideo({ base, slug, title, tracking }: { base: string; slug: string; title: string; tracking?: Tracking }) {
  const source = `${base}/media/${slug}`;
  const { done, complete, error } = useCompletion(tracking, "video");
  return (
    <>
      <video
        key={source}
        aria-label={title}
        className="block aspect-video w-full bg-black"
        controls
        playsInline
        preload="metadata"
        poster={`${source}.jpg`}
        src={`${source}.mp4`}
        onEnded={complete}
      >
        <track kind="captions" srcLang="en" label="English" src={`${source}.vtt`} />
        <a href={`${source}.mp4`}>Open the video</a>
      </video>
      {done && <p className="px-5 py-2 text-sm text-green-800">✓ Video watched</p>}
      {error && <button className="p-3 underline" onClick={complete}>Video progress wasn’t saved. Try again</button>}
    </>
  );
}
