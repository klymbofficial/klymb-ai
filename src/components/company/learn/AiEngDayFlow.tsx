"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import type { AiEngDay } from "@/data/ai-engineering/course";
import { checkAgain } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";
import { AiEngPlayer } from "@/components/company/learn/AiEngPlayer";
import { CopyText } from "@/components/company/learn/CopyText";
import type { DayProgress } from "@/lib/company/ai-eng-progress";
import type { LastCheck } from "@/lib/github/status";

/**
 * One day as a three-step flow (user, 13 Dec: less text, a clear flow, Apple
 * calm): Watch, Try it, Submit. One screen and one button at a time; the
 * longer notes and help are tucked away. Opens on the first step not done.
 */

type Step = 0 | 1 | 2;
const STEPS = ["Watch", "Try it", "Submit"] as const;

/** Apple's restraint: one primary action, black pill, lots of air. */
const PRIMARY = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-7 text-[15px] font-semibold text-white transition hover:bg-black active:scale-[0.98] disabled:opacity-40";
const QUIET = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold text-ink hover:bg-black/[0.05]";
const SURFACE = "rounded-3xl bg-white ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_20px_40px_-24px_rgba(0,0,0,0.12)]";

const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function AiEngDayFlow({ slug, day, progress, lastCheck, repo, installHref, courseHref, preview = false }: {
  slug: string; day: AiEngDay; progress: DayProgress; lastCheck: LastCheck | null; repo: string | null; installHref: string | null; courseHref: string;
  /** An admin looking at the day: nothing is saved, and there is nothing to submit. */
  preview?: boolean;
}) {
  const done = [!!progress.watchedAt, !!progress.passedAt, !!progress.passedAt];
  const first: Step = !progress.watchedAt ? 0 : progress.passedAt ? 2 : 1;
  const [step, setStep] = useState<Step>(first);
  const [watched, setWatched] = useState(!!progress.watchedAt);
  const [review, setReview] = useState(false);
  const go = (s: Step) => { setStep(s); window.scrollTo({ top: 0, behavior: "smooth" }); };

  if (progress.complete && !review) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center py-10 text-center">
        <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-[#15803d] text-4xl text-white shadow-[0_12px_30px_-10px_rgba(21,128,61,0.6)]">✓</span>
        <h2 className="mt-6 text-4xl font-semibold tracking-tight">Day {day.day} complete</h2>
        <p className="mt-3 text-[17px] text-muted">{progress.completedAt ? time(progress.completedAt) : ""}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link href={courseHref} className={PRIMARY}>Back to course</Link>
          <button type="button" onClick={() => { setReview(true); go(0); }} className={QUIET}>Go through it again</button>
        </div>
        <div className="mt-12 w-full text-left"><Notes day={day} /></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Stepper step={step} done={[watched || done[0], done[1], done[2]]} onPick={go} />

      {step === 0 && (
        <section aria-labelledby="s0" className="mt-10">
          <Heading id="s0" title="Watch the video" sub="To the end, at any speed." />
          <div className="mt-8">
            {preview
              ? <div className="overflow-hidden rounded-2xl bg-black ring-1 ring-black/5"><video className="aspect-video w-full" controls playsInline preload="metadata" src={day.video.src}>{day.video.captions && <track kind="captions" src={day.video.captions} srcLang="en" label="English" />}</video></div>
              : <AiEngPlayer slug={slug} day={day.day} src={day.video.src} captions={day.video.captions} watched={watched} onWatched={() => setWatched(true)} />}
            {day.video.standIn && <p className="mt-3 text-center text-xs text-muted">Today&apos;s own video is on its way. A Klymb lesson stands in until then.</p>}
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {day.keyIdeas.map((k, i) => (
              <li key={k} className={clsx(SURFACE, "flex gap-4 p-5")}>
                <span aria-hidden="true" className="text-2xl font-semibold tabular-nums text-red-strong">{i + 1}</span>
                <span className="text-[15px] font-medium leading-snug">{k}</span>
              </li>
            ))}
          </ul>
          <Footer>
            <button type="button" onClick={() => go(1)} className={PRIMARY}>{watched ? "Next" : "Skip to Try it"} <span aria-hidden="true">→</span></button>
          </Footer>
        </section>
      )}

      {step === 1 && (
        <section aria-labelledby="s1" className="mt-10">
          <Heading id="s1" title={day.tryTitle} sub={day.trySub} />
          <div className="mt-8 grid gap-3">
            {day.tryIt.map((t, i) => (
              <details key={t.name} className={clsx(SURFACE, "group p-5 sm:p-6")}>
                <summary className="flex cursor-pointer list-none items-center gap-4 [&::-webkit-details-marker]:hidden">
                  <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-base font-semibold">{i + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block text-lg font-semibold">{t.name}</span><span className="block text-[15px] text-muted">{t.hint}</span></span>
                  <span className="shrink-0 text-sm font-semibold text-red-strong group-open:hidden">Example</span>
                  <span aria-hidden="true" className="hidden shrink-0 text-xl text-muted group-open:inline">×</span>
                </summary>
                <div className="mt-4 rounded-2xl bg-[#f5f5f7] p-4">
                  <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed">{t.example}</pre>
                  <div className="mt-3 flex justify-end"><CopyText text={t.example} label="Copy" /></div>
                </div>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center text-sm font-semibold text-muted">{day.task.templates.length > 1 ? "Your starter files" : "Your starter file"}</p>
          <ul className="mt-3 grid gap-3">
            {day.task.templates.map((t) => (
              <li key={t.path} className={clsx(SURFACE, "flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6")}>
                <span className="break-all font-mono text-[15px] font-semibold">{t.path}</span>
                <CopyText text={t.text} label="Copy" />
              </li>
            ))}
          </ul>
          <Footer>
            <button type="button" onClick={() => go(0)} className={QUIET}><span aria-hidden="true">←</span> Back</button>
            <button type="button" onClick={() => go(2)} className={PRIMARY}>Next <span aria-hidden="true">→</span></button>
          </Footer>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="s2" className="mt-10">
          <Heading id="s2" title="Submit on GitHub" sub={repo ? "Push your file. We check it in seconds." : "Connect a repository of your own first."} />
          <div className={clsx(SURFACE, "mt-8 p-6 sm:p-8")}>
            {preview ? (
              <p className="py-4 text-center text-[15px] text-muted">People you assign connect their own repository here and push their file. The day is complete once they&apos;ve watched the video and the check passes.</p>
            ) : repo ? (
              <>
                <p className="text-sm text-muted">Your repository</p>
                <a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xl font-semibold underline-offset-4 hover:underline">{repo}</a>
                <ol className="mt-6 flex flex-col gap-3">
                  {day.quickSteps.map((q, i) => (
                    <li key={q} className="flex items-center gap-4 text-[15px]"><span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-xs font-semibold">{i + 1}</span>{q}</li>
                  ))}
                </ol>
                <details className="mt-5 text-sm">
                  <summary className="cursor-pointer font-semibold text-muted hover:text-ink">Need help with GitHub?</summary>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">{day.task.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                </details>
              </>
            ) : (
              <div className="flex flex-col items-center py-4 text-center">
                <p className="max-w-sm text-[15px] text-muted">Klymb only reads the one repository you choose. It never changes it.</p>
                {installHref ? <a href={installHref} className={clsx(PRIMARY, "mt-6")}>Connect GitHub</a> : <p className="mt-6 text-sm font-semibold">GitHub isn&apos;t switched on yet. Ask your admin.</p>}
              </div>
            )}
          </div>

          {repo && !preview && (
            <div className={clsx(SURFACE, "mt-4 p-6 sm:p-8")} aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <p className="text-lg font-semibold">Check</p>
                <form action={checkAgain.bind(null, slug, "day")}><button type="submit" className="text-sm font-semibold text-red-strong hover:underline">Check again</button></form>
              </div>
              {lastCheck ? (
                <>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {lastCheck.results.map((r, i) => (
                      <li key={i} className="flex items-center gap-3 text-[15px]">
                        <span aria-hidden="true" className={clsx("flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white", r.passed ? "bg-[#15803d]" : "bg-black/20")}>{r.passed ? "✓" : ""}</span>
                        <span className={r.passed ? "" : "text-muted"}><span className="sr-only">{r.passed ? "Done: " : "Missing: "}</span>{r.label}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs text-muted">{time(lastCheck.checkedAt)} · {lastCheck.commitSha.slice(0, 7)}</p>
                </>
              ) : (
                <p className="mt-2 text-[15px] text-muted">Waiting for your first push.</p>
              )}
              {progress.passedAt && !progress.watchedAt && (
                <p className="mt-5 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[15px]">Passed. <button type="button" onClick={() => go(0)} className="font-semibold text-red-strong hover:underline">Watch the video</button> to finish the day.</p>
              )}
            </div>
          )}
          <Footer>
            <button type="button" onClick={() => go(1)} className={QUIET}><span aria-hidden="true">←</span> Back</button>
          </Footer>
        </section>
      )}

      <div className="mt-16"><Notes day={day} /></div>
    </div>
  );
}

function Stepper({ step, done, onPick }: { step: Step; done: boolean[]; onPick: (s: Step) => void }) {
  return (
    <nav aria-label="Steps" className="flex justify-center">
      <ol className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] p-1">
        {STEPS.map((label, i) => (
          <li key={label}>
            <button type="button" onClick={() => onPick(i as Step)} aria-current={step === i ? "step" : undefined} className={clsx("inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition sm:px-5", step === i ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink")}>
              <span aria-hidden="true" className={clsx("flex size-5 items-center justify-center rounded-full text-[11px]", done[i] ? "bg-[#15803d] text-white" : step === i ? "bg-ink text-white" : "bg-black/10")}>{done[i] ? "✓" : i + 1}</span>
              {label}<span className="sr-only">{done[i] ? " (done)" : ""}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Heading({ id, title, sub }: { id: string; title: string; sub: string }) {
  return (
    <div className="text-center">
      <h2 id={id} className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
      <p className="mt-3 text-[17px] text-muted">{sub}</p>
    </div>
  );
}

function Footer({ children }: { children: React.ReactNode }) {
  return <div className="mt-10 flex items-center justify-center gap-2">{children}</div>;
}

/** The full lesson text, out of the way: for anyone who wants to read. */
function Notes({ day }: { day: AiEngDay }) {
  return (
    <details className="group border-t border-black/[0.08] pt-6">
      <summary className="flex cursor-pointer list-none items-center justify-center gap-2 text-sm font-semibold text-muted hover:text-ink [&::-webkit-details-marker]:hidden">
        Read the lesson notes <span aria-hidden="true" className="transition group-open:rotate-180">⌄</span>
      </summary>
      <div className="mx-auto mt-8 max-w-2xl">
        {day.sections.map((s) => (
          <section key={s.heading} className="mt-8 first:mt-0">
            <h3 className="text-xl font-semibold tracking-tight">{s.heading}</h3>
            {s.body.map((p, j) => <p key={j} className="mt-3 text-[15px] leading-relaxed text-ink/80">{p}</p>)}
          </section>
        ))}
      </div>
    </details>
  );
}
