"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AiEngDay } from "@/data/ai-engineering/course";
import { checkAgain } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";
import { AiEngPlayer } from "@/components/company/learn/AiEngPlayer";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import { CopyText } from "@/components/company/learn/CopyText";
import { GitHubMark } from "@/components/ui/BrandMarks";
import type { DayProgress } from "@/lib/company/ai-eng-progress";
import type { LastCheck } from "@/lib/github/status";

/**
 * One day, laid out like a System Design lesson in Upskill (user, 13 Dec):
 * Video and Your task as tabs, key ideas and lesson notes under them. The
 * video is optional, so the task tab is always open; a day is complete once
 * the push passes its check, and the next day is one tap away.
 */

type View = "video" | "task";
const BTN_RED = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-red-strong px-4 text-sm font-bold text-white hover:bg-red-press";
/** The language last picked for the videos, kept in this browser for every day. */
const LANG_KEY = "klymb.ai-eng.lang";
const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function AiEngDayView({ slug, day, progress, lastCheck, repo, installHref, nextHref, preview = false }: {
  slug: string; day: AiEngDay; progress: DayProgress; lastCheck: LastCheck | null; repo: string | null; installHref: string | null;
  /** The next day, once there is one. */
  nextHref: string | null;
  /** An admin looking at the day: nothing is saved, and there is nothing to submit. */
  preview?: boolean;
}) {
  // Straight to the task once they've begun it; the video first otherwise.
  const [view, setView] = useState<View>(progress.stage === "not_started" || preview ? "video" : "task");
  const [watched, setWatched] = useState(!!progress.watchedAt);
  // The same lesson in each language it was made in; the first is the default.
  const langs = [{ lang: day.video.lang ?? "", src: day.video.src }, ...(day.video.other ?? [])];
  const [lang, setLang] = useState(langs[0].lang);
  const video = langs.find((l) => l.lang === lang) ?? langs[0];
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      // After this render, so the saved choice doesn't cascade a second one.
      if (saved) queueMicrotask(() => setLang(saved));
    } catch { /* nothing kept */ }
  }, []);
  const pickLang = (l: string) => {
    setLang(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { /* private mode */ }
  };
  const stage = useRef<HTMLDivElement>(null);
  const show = (v: View) => {
    setView(v);
    const top = stage.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div ref={stage} className="scroll-mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Day" className="inline-flex rounded-md border border-line/50 bg-white p-0.5 text-sm font-semibold">
            <button type="button" role="tab" aria-selected={view === "video"} onClick={() => show("video")} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded px-3", view === "video" ? "bg-red-strong text-white" : "text-ink hover:bg-slate-100")}>
              <span aria-hidden="true">{watched ? "✓" : "▶"}</span>Video
            </button>
            <button type="button" role="tab" aria-selected={view === "task"} onClick={() => show("task")} className={clsx("inline-flex min-h-9 items-center gap-1.5 rounded px-3", view === "task" ? "bg-red-strong text-white" : "text-ink hover:bg-slate-100")}>
              {progress.complete && <span aria-hidden="true">✓</span>}Your task
            </button>
          </div>
          {progress.complete && <span className="text-sm font-semibold text-[#14532d]">Day complete · {time(progress.completedAt!)}</span>}
        </div>

        {/* Both stay mounted, so the video keeps its place while the task is up. */}
        <div className={clsx(view !== "video" && "hidden")}>
          {langs.length > 1 && (
            <div role="group" aria-label="Video language" className="mb-3 inline-flex rounded-md border border-line/50 bg-white p-0.5 text-xs font-semibold">
              {langs.map((l) => (
                <button key={l.lang} type="button" aria-pressed={video.lang === l.lang} onClick={() => pickLang(l.lang)} className={clsx("min-h-8 rounded px-3", video.lang === l.lang ? "bg-red-strong text-white" : "text-ink hover:bg-slate-100")}>
                  {l.lang}
                </button>
              ))}
            </div>
          )}
          {/* Keyed by the file, so a new language loads afresh and keeps its own place. */}
          {preview ? (
            <div className="overflow-hidden rounded-lg bg-black"><LessonPlayer key={video.src} src={video.src} title={day.title} captions={video.src === day.video.src ? day.video.captions : undefined} active={view === "video"} /></div>
          ) : (
            <AiEngPlayer key={video.src} slug={slug} day={day.day} title={day.title} active={view === "video"} lang={video.lang} src={video.src} captions={video.src === day.video.src ? day.video.captions : undefined} watched={watched} onWatched={() => setWatched(true)} />
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">{day.video.standIn ? "This day's own video is on its way; a Klymb lesson stands in. " : ""}The video is optional.</p>
            <button type="button" onClick={() => show("task")} className={BTN_RED}>Go to your task <span aria-hidden="true">→</span></button>
          </div>
        </div>
        <div className={clsx(view !== "task" && "hidden")}>
          <Task slug={slug} day={day} progress={progress} lastCheck={lastCheck} repo={repo} installHref={installHref} nextHref={nextHref} preview={preview} />
        </div>
      </div>

      <section aria-labelledby="ideas" className="rounded-lg border border-line/30 bg-white p-5">
        <h2 id="ideas" className="text-lg font-bold">Key ideas</h2>
        <p className="mt-3 rounded-md border-l-4 border-red-strong bg-red-tint px-4 py-3 text-sm font-semibold">{day.keyIdeas[0]}</p>
        <ul className="mt-4 flex flex-col gap-2 text-sm">
          {day.keyIdeas.slice(1).map((p) => (
            <li key={p} className="flex gap-2"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-red-strong" />{p}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="notes" className="rounded-lg border border-line/30 bg-white p-5">
        <h2 id="notes" className="text-lg font-bold">Lesson notes</h2>
        <div className="mt-2 divide-y divide-line/25">
          {day.sections.map((s) => (
            <details key={s.heading} className="py-3 text-sm">
              <summary className="cursor-pointer font-semibold">{s.heading}</summary>
              <div className="mt-2 flex flex-col gap-2 text-muted">{s.body.map((p, i) => <p key={i}>{p}</p>)}</div>
              {s.example && (
                <div className="mt-3 rounded-md bg-slate-50 p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{s.example.label}</p>
                  <pre className="mt-2 whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink">{s.example.prompt}</pre>
                  {s.example.answer && <pre className="mt-2 whitespace-pre-wrap border-t border-line/25 pt-2 font-mono text-xs leading-relaxed text-muted">{s.example.answer}</pre>}
                </div>
              )}
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

/** The task tab: what to try, the starter files, then GitHub and the check. */
function Task({ slug, day, progress, lastCheck, repo, installHref, nextHref, preview }: {
  slug: string; day: AiEngDay; progress: DayProgress; lastCheck: LastCheck | null; repo: string | null; installHref: string | null; nextHref: string | null; preview: boolean;
}) {
  return (
    <div className="rounded-lg border border-line/30 bg-white">
      {progress.complete && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#cfe8da] bg-[#e9f6ee] px-5 py-4">
          <p className="flex items-center gap-2 font-bold text-[#14532d]"><span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-[#15803d] text-xs text-white">✓</span>Day {day.day} complete</p>
          {nextHref ? <Link href={nextHref} className={BTN_RED}>Next day <span aria-hidden="true">→</span></Link> : <span className="text-sm text-[#14532d]">You&apos;re up to date. New days appear soon.</span>}
        </div>
      )}

      <section aria-labelledby="try" className="p-5">
        <h2 id="try" className="text-lg font-bold">{day.tryTitle}</h2>
        <p className="mt-1 text-sm text-muted">{day.trySub}</p>
        <ol className="mt-4 flex flex-col gap-2">
          {day.tryIt.map((t, i) => (
            <li key={t.name}>
              <details className="group rounded-md border border-line/40">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-red-tint text-xs font-bold text-red-strong">{i + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{t.name}</span><span className="block text-sm text-muted">{t.hint}</span></span>
                  <span className="shrink-0 text-sm font-semibold text-red-strong"><span className="group-open:hidden">Example</span><span className="hidden group-open:inline">Hide</span></span>
                </summary>
                <div className="border-t border-line/25 bg-slate-50 px-4 py-3">
                  <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{t.example}</pre>
                  <div className="mt-2 flex justify-end"><CopyText text={t.example} label="Copy" /></div>
                </div>
              </details>
            </li>
          ))}
        </ol>

        <h3 className="mt-6 text-sm font-bold">{day.task.templates.length > 1 ? "Starter files" : "Starter file"}</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {day.task.templates.map((t) => (
            <li key={t.path} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-50 px-4 py-3">
              <span className="break-all font-mono text-sm font-semibold">{t.path}</span>
              <CopyText text={t.text} label="Copy" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="submit" className="border-t border-line/25 p-5">
        <h2 id="submit" className="flex items-center gap-2 text-lg font-bold"><GitHubMark className="size-5" />Push to GitHub</h2>
        {preview ? (
          <p className="mt-2 text-sm text-muted">People you assign push these files to their own repository. The day is complete when the check passes.</p>
        ) : repo ? (
          <>
            <p className="mt-1 text-sm text-muted">To <a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer" className="break-all font-semibold text-ink underline-offset-4 hover:underline">{repo}</a></p>
            <ol className="mt-3 flex flex-col gap-2 text-sm">
              {day.quickSteps.map((q, i) => (
                <li key={q} className="flex gap-3"><span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line/50 text-xs font-bold">{i + 1}</span><span className="pt-0.5">{q}</span></li>
              ))}
            </ol>
            <details className="mt-3 text-sm">
              <summary className="w-fit cursor-pointer font-semibold text-red-strong">Step-by-step help</summary>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-muted">{day.task.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
            </details>
          </>
        ) : (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Connect a repository of your own. Klymb only reads it, never changes it.</p>
            {installHref ? <a href={installHref} className={BTN_RED}><GitHubMark className="size-4" />Connect GitHub</a> : <span className="text-sm font-semibold">GitHub isn&apos;t switched on yet. Ask your admin.</span>}
          </div>
        )}
      </section>

      {repo && !preview && (
        <section aria-labelledby="check" className="border-t border-line/25 p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h2 id="check" className="text-lg font-bold">Check</h2>
            <form action={checkAgain.bind(null, slug, day.day)}><button type="submit" className="text-sm font-semibold text-red-strong underline-offset-4 hover:underline">Check again</button></form>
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
  );
}
