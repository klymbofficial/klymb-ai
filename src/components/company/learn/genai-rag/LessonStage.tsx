"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { BTN_PRIMARY } from "@/components/company/HiringParts";

/**
 * A lesson on System Design's stage (user, 22 Dec): "Lesson" and "Lab" switch
 * in the same spot at the top, so nobody scrolls past the reading to find the
 * lab. Both stay mounted: the video keeps its place, and so do typed notes.
 * A link ending in #lab opens on the lab. Only the opening reads the address:
 * saving progress refreshes the page and drops the #lab from it.
 */

export function LessonStage({ lab, done, lesson, children }: { lab: string; done: boolean; lesson: React.ReactNode; children: React.ReactNode }) {
  const [onLab, setOnLab] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => { if (window.location.hash === "#lab") setOnLab(true); };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  function show(toLab: boolean) {
    setOnLab(toLab);
    const el = stage.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.4) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => { if (onLab) stage.current?.querySelector("video")?.pause(); }, [onLab]);

  const tab = (active: boolean) => clsx("inline-flex min-h-9 items-center gap-1.5 rounded px-3", active ? "bg-red-strong text-white" : "text-ink hover:bg-slate-100");
  return (
    <div ref={stage} id="lab" className="scroll-mt-4">
      <div role="tablist" aria-label="Lesson" className="mb-3 inline-flex rounded-md border border-line/50 bg-white p-0.5 text-sm font-semibold">
        <button type="button" role="tab" id="tab-lesson" aria-controls="panel-lesson" aria-selected={!onLab} onClick={() => show(false)} className={tab(!onLab)}><span aria-hidden="true">▶</span>Lesson</button>
        <button type="button" role="tab" id="tab-lab" aria-controls="panel-lab" aria-selected={onLab} data-walk="lesson-lab" onClick={() => show(true)} className={tab(onLab)}>{done && <span aria-hidden="true">✓</span>}Lab {lab}</button>
      </div>
      <div role="tabpanel" id="panel-lesson" aria-labelledby="tab-lesson" className={clsx("flex flex-col gap-6", onLab && "hidden")}>
        {lesson}
        {!done && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line/30 bg-white p-5">
            <div><p className="font-bold">Now try it yourself</p><p className="mt-1 text-sm text-muted">Do the exercise, then answer five questions to finish this lesson.</p></div>
            <button type="button" onClick={() => show(true)} className={BTN_PRIMARY}>Open Lab {lab} <span aria-hidden="true">→</span></button>
          </div>
        )}
      </div>
      <div role="tabpanel" id="panel-lab" aria-labelledby="tab-lab" className={clsx("flex flex-col gap-6", !onLab && "hidden")}>{children}</div>
    </div>
  );
}
