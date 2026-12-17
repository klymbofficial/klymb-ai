"use client";

import clsx from "clsx";
import { useRef, useState } from "react";
import type { CaseFile } from "@/data/trust-ops/types";
import { mediaOf } from "@/lib/trust-ops/media";

const SPEEDS = [0.25, 0.5, 1] as const;

/** A clip or recording with speed buttons: most clues only show at a quarter speed (Module 1). */
function Playable({ kind, src, alt, small, stage }: { kind: "video" | "audio"; src: string; alt: string; small?: boolean; stage?: boolean }) {
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [rate, setRate] = useState(1);
  const speed = (r: number) => { setRate(r); if (ref.current) ref.current.playbackRate = r; };
  return (
    <div className="flex flex-col gap-1.5">
      {kind === "video"
        ? <video ref={ref} src={src} controls controlsList="nodownload" preload="metadata" playsInline aria-label={alt} onContextMenu={(e) => e.preventDefault()} className={clsx("w-full rounded border border-line/40 bg-black", stage ? "h-52 sm:h-80" : small ? "max-h-64 max-w-md" : "max-h-[28rem] max-w-2xl")} />
        : <audio ref={ref} src={src} controls controlsList="nodownload" preload="metadata" aria-label={alt} className="w-full max-w-xl" />}
      <div role="group" aria-label="Playback speed" className="flex items-center gap-1 text-xs">
        <span className="mr-1 text-muted">Speed</span>
        {SPEEDS.map((r) => <button key={r} type="button" aria-pressed={rate === r} onClick={() => speed(r)} className={clsx("rounded border px-2 py-0.5 font-semibold tabular-nums", rate === r ? "border-ink bg-ink text-white" : "border-line/60 bg-white hover:bg-slate-50")}>{r}×</button>)}
      </div>
    </div>
  );
}

/** The case's own photo, clip or recording, from the private media route. Large enough to inspect; a photo opens full size. */
/** `stage`: one question per screen. A photo gets a fixed box, so answers below don't jump when it loads. */
export function CaseMediaView({ files, href, small, stage }: { files: NonNullable<CaseFile["files"]>; href: (name: string) => string; small?: boolean; stage?: boolean }) {
  return (
    <div className={clsx("flex gap-3", small ? "flex-wrap items-start" : "mt-3 flex-col")}>
      {files.map((f) => {
        const kind = mediaOf(f.name)?.kind;
        const src = href(f.name);
        if (kind === "image") {
          return (
            <a key={f.name} href={src} target="_blank" rel="noopener" className={clsx("group block", stage ? "w-full" : "w-fit")} title="Open full size">
              {/* eslint-disable-next-line @next/next/no-img-element -- a private, per-person file: next/image would cache it publicly */}
              <img src={src} alt={f.alt} loading={stage ? "eager" : "lazy"} onContextMenu={(e) => e.preventDefault()} className={clsx("max-w-full rounded border border-line/40 object-contain", stage ? "h-52 w-full bg-slate-50 sm:h-80" : small ? "max-h-64 bg-white" : "max-h-[28rem] bg-white")} />
              <span className="mt-1 block text-xs text-muted group-hover:underline">Open full size to inspect</span>
            </a>
          );
        }
        if (kind === "video" || kind === "audio") return <Playable key={f.name} kind={kind} src={src} alt={f.alt} small={small} stage={stage} />;
        return null;
      })}
    </div>
  );
}

