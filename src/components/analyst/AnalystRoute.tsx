"use client";

import { useState } from "react";

export interface RouteTile { n: string; title: string; part: string }

/**
 * The course as a row of tiles ending in the interview. Hovering, focusing or
 * tapping a tile says what it is; the paragraph beside it says what finishing
 * means. The tiles are buttons so the map works from a keyboard and on a phone.
 */
export function AnalystRoute({ tiles, partWords, finishing, notAJob }: { tiles: RouteTile[]; partWords: Record<string, string>; finishing: string; notAJob: string }) {
  const [focus, setFocus] = useState(Math.min(4, tiles.length - 1));
  const f = tiles[focus];
  return (
    <section aria-label={`The ${tiles.length} modules`} className="grid gap-4 pb-[clamp(48px,6vw,88px)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t-2 border-ink pt-3.5">
        <span className="text-xs uppercase tracking-[0.12em]">{tiles.length} modules → 1 interview</span>
        <span className="text-sm text-muted">About 8 hours. Hover or tap a module to see it.</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,150px),1fr))] gap-1.5">
        {tiles.map((t, i) => (
          <button
            key={t.n}
            type="button"
            onMouseEnter={() => setFocus(i)}
            onFocus={() => setFocus(i)}
            onClick={() => setFocus(i)}
            aria-pressed={i === focus}
            className={`flex min-h-28 cursor-default flex-col justify-between gap-2 rounded-2xl px-3.5 py-3 text-left transition-colors duration-200 ${i === focus ? "bg-ink text-paper" : "bg-surface text-ink"}`}
          >
            <span className="flex justify-between text-xs uppercase tracking-[0.08em] opacity-80"><span>{t.n}</span><span>{t.part}</span></span>
            <span className="display text-base leading-[1.1]">{t.title}</span>
          </button>
        ))}
        <a href="#join" className="flex min-h-28 flex-col justify-between gap-2 rounded-2xl bg-red-strong px-3.5 py-3 text-white transition-colors hover:bg-red-press">
          <span className="text-xs uppercase tracking-[0.08em]">Finish line</span>
          <span className="display text-xl italic leading-none">Your interview</span>
        </a>
      </div>
      <div className="grid gap-x-12 gap-y-3 pt-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))]">
        <p className="text-[15px] leading-relaxed" aria-live="polite">
          <strong>{`Module ${focus + 1}: ${f.title}.`}</strong>{" "}
          <span className="text-ink/75">{`Part of ${partWords[f.part] ?? "the course"}.`}</span>
        </p>
        <p className="text-[15px] leading-relaxed">{finishing} <strong>{notAJob}</strong></p>
      </div>
    </section>
  );
}
