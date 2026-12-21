"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { checkClaudeAgain } from "@/app/org/[slug]/(workspace)/learning/claude-actions";
import { GitHubMark } from "@/components/ui/BrandMarks";
import type { DayProgress } from "@/lib/company/ai-eng-progress";
import type { LastCheck } from "@/lib/github/status";

/**
 * One day of the Claude bootcamp in the workspace (user, 21 Dec), laid out
 * like an AI Engineering day: Video and Your task as tabs. The task tab holds
 * the day's guide, what the GitHub check looks for, and the latest check.
 * The video is optional; a passed check completes the day.
 */

type View = "video" | "task";
const BTN_RED = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-red-strong px-4 text-sm font-bold text-white hover:bg-red-press";
const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export interface ClaudeDayInfo {
  day: number;
  title: string;
  video: string | null;
  /** What the check reads: each file, and what it looks for in it. */
  checks: { path: string; items: string[] }[];
  /** Day 0's downloads. */
  downloads: { label: string; href: string; note: string; primary: boolean }[];
}

export function ClaudeDayView({ slug, day, guide, progress, lastCheck, repo, installHref, nextHref, preview = false }: {
  slug: string; day: ClaudeDayInfo;
  /** The day's guide, rendered on the server. */
  guide: ReactNode;
  progress: DayProgress; lastCheck: LastCheck | null; repo: string | null; installHref: string | null;
  nextHref: string | null;
  /** Someone who assigns, reading the day: nothing to push or check. */
  preview?: boolean;
}) {
  const [view, setView] = useState<View>(!day.video || (progress.stage !== "not_started" && !preview) ? "task" : "video");
  const stage = useRef<HTMLDivElement>(null);
  const show = (v: View) => {
    setView(v);
    const top = stage.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const label = day.day === 0 ? "Set-up" : `Day ${day.day}`;

  return (
    <div ref={stage} className="flex min-w-0 flex-col gap-6 scroll-mt-4">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          {day.video ? (
            <div role="tablist" aria-label={label} className="inline-flex rounded-md border border-line/50 bg-white p-0.5 text-sm font-semibold">
              <button type="button" role="tab" aria-selected={view === "video"} onClick={() => show("video")} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded px-3", view === "video" ? "bg-red-strong text-white" : "text-ink hover:bg-slate-100")}>
                <span aria-hidden="true">▶</span>Video
              </button>
              <button type="button" role="tab" aria-selected={view === "task"} onClick={() => show("task")} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded px-3", view === "task" ? "bg-red-strong text-white" : "text-ink hover:bg-slate-100")}>
                {progress.complete && <span aria-hidden="true">✓</span>}Your task
              </button>
            </div>
          ) : <span />}
          {progress.complete && progress.completedAt && <span className="text-sm font-semibold text-[#14532d]">{label} complete · {time(progress.completedAt)}</span>}
        </div>

        {day.video && (
          <div className={clsx(view !== "video" && "hidden")}>
            <div className="overflow-hidden rounded-lg bg-black">
              {/* Signed links expire, so the browser asks the route each time it loads the video. */}
              <video className="aspect-video w-full" controls playsInline preload="metadata" controlsList="nodownload" src={day.video} title={day.title}>
                Your browser can&apos;t play this video.
              </video>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">The video is optional.</p>
              <button type="button" onClick={() => show("task")} className={BTN_RED}>Go to your task <span aria-hidden="true">→</span></button>
            </div>
          </div>
        )}

        <div className={clsx(view !== "task" && "hidden", "rounded-lg border border-line/30 bg-white")}>
          {progress.complete && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#cfe8da] bg-[#e9f6ee] px-5 py-4">
              <p className="flex items-center gap-2 font-bold text-[#14532d]"><span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-[#15803d] text-xs text-white">✓</span>{label} complete</p>
              {nextHref ? <Link href={nextHref} className={BTN_RED}>Next day <span aria-hidden="true">→</span></Link> : <span className="text-sm text-[#14532d]">You&apos;re up to date. New days appear soon.</span>}
            </div>
          )}

          {day.downloads.length > 0 && (
            <section aria-labelledby="downloads" className="border-b border-line/25 p-5">
              <h2 id="downloads" className="text-lg font-bold">Downloads</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {day.downloads.map((d) => (
                  <li key={d.href} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-50 px-4 py-3">
                    <span className="min-w-0"><span className="block text-sm font-semibold">{d.label}</span><span className="block text-xs text-muted">{d.note}</span></span>
                    <a href={d.href} className={d.primary ? BTN_RED : "text-sm font-semibold text-red-strong underline-offset-4 hover:underline"}>Download</a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-label="Guide" className="p-5">{guide}</section>

          <section aria-labelledby="submit" className="border-t border-line/25 p-5">
            <h2 id="submit" className="flex items-center gap-2 text-lg font-bold"><GitHubMark className="size-5" />Push to GitHub</h2>
            {preview ? (
              <p className="mt-2 text-sm text-muted">People you assign push their course folder to their own repository. The day is complete when the check passes.</p>
            ) : repo ? (
              <p className="mt-1 text-sm text-muted">
                Push your course folder to <a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer" className="break-all font-semibold text-ink underline-offset-4 hover:underline">{repo}</a>. Leave out <code>.env</code> and <code>.venv</code>: the starter kit&apos;s <code>.gitignore</code> already does.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">Make a new repository for your course folder (the one with <code>check.py</code>), then connect it. Klymb only reads it, never changes it.</p>
                {installHref ? <a href={installHref} className={BTN_RED}><GitHubMark className="size-4" />Connect GitHub</a> : <span className="text-sm font-semibold">GitHub isn&apos;t switched on yet. Ask your admin.</span>}
              </div>
            )}
            <h3 className="mt-4 text-sm font-bold">What we check</h3>
            <ul className="mt-2 flex flex-col gap-2 text-sm">
              {day.checks.map((c) => (
                <li key={c.path} className="rounded-md bg-slate-50 px-4 py-3">
                  <span className="break-all font-mono text-xs font-semibold">{c.path}</span>
                  {c.items.length > 0 && <ul className="mt-1 list-disc pl-5 text-muted">{c.items.map((i) => <li key={i}>{i}</li>)}</ul>}
                </li>
              ))}
            </ul>
            {day.day > 0 && <p className="mt-2 text-xs text-muted">Run <code>python check.py day{day.day}</code> on your machine first: it also tests that your code works with Claude.</p>}
          </section>

          {repo && !preview && (
            <section aria-labelledby="check" className="border-t border-line/25 p-5" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <h2 id="check" className="text-lg font-bold">Check</h2>
                <form action={checkClaudeAgain.bind(null, slug, day.day)}><button type="submit" className="text-sm font-semibold text-red-strong underline-offset-4 hover:underline">Check again</button></form>
              </div>
              {lastCheck ? (
                <>
                  <ul className="mt-3 flex flex-col gap-2 text-sm">
                    {lastCheck.results.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span aria-hidden="true" className={clsx("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", r.passed ? "bg-[#e4f2ec] text-[#14532d]" : "bg-[#fdecec] text-error")}>{r.passed ? "✓" : "✕"}</span>
                        <span><span className="sr-only">{r.passed ? "Done: " : "Missing: "}</span><span className={r.passed ? "" : "font-semibold"}>{r.label}</span>{!r.passed && r.detail && r.detail !== r.label && <span className="block text-muted">{r.detail}</span>}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-muted">Checked {time(lastCheck.checkedAt)} · commit {lastCheck.commitSha.slice(0, 7)}</p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">Waiting for your push. It&apos;s checked in seconds.</p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
