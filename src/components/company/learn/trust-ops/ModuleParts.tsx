"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { markModuleStep } from "@/app/org/[slug]/(workspace)/learning/[course]/module-actions";
import type { CourseWhere } from "@/lib/trust-ops/where";

/**
 * The module video (user, 17 Dec). It ticks "Watch the video" the first time
 * it plays to 90% or to the end. A preview, or a video already watched,
 * records nothing.
 */

function useMark(at: CourseWhere, module: number, step: "video", done: boolean, record: boolean, onDone: () => void) {
  const router = useRouter();
  // Only a learner in a company workspace has a checklist to tick; the preview link has none.
  const sent = useRef(done || !record || !("company" in at));
  return () => {
    if (sent.current || !("company" in at)) return;
    sent.current = true;
    void markModuleStep(at.company, module, step).then((r) => {
      if (r.ok) { onDone(); router.refresh(); }
      else sent.current = false;
    });
  };
}

/**
 * `next` (user, 17 Dec: a clear "what next" after every step): once the video
 * is ticked, a line under it says so, with one button to the next thing.
 */
export function ModuleVideo({ at, module, src, poster, title, done, record, next }: { at: CourseWhere; module: number; src: string; poster: string; title: string; done: boolean; record: boolean; next?: { label: string; href: string } | null }) {
  const [justDone, setJustDone] = useState(false);
  const mark = useMark(at, module, "video", done, record, () => setJustDone(true));
  return (
    <>
      <video
        src={src}
        poster={poster}
        controls
        controlsList="nodownload"
        preload="metadata"
        playsInline
        className="aspect-video w-full bg-black"
        aria-label={title}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration && v.currentTime / v.duration >= 0.9) mark();
        }}
        onEnded={mark}
      />
      {justDone && next && (
        <div role="status" className="flex flex-col gap-2 border-t border-[#bfe5cc] bg-[#e7f6ec] px-5 py-3 text-sm text-[#14532d] sm:flex-row sm:items-center sm:justify-between">
          <p><strong>Video done ✓</strong> It&rsquo;s ticked in Course contents.</p>
          <Link href={next.href} className="inline-flex min-h-10 items-center gap-1.5 font-bold underline-offset-4 hover:underline">{next.label} <span aria-hidden="true">→</span></Link>
        </div>
      )}
    </>
  );
}
