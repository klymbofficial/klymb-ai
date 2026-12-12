import clsx from "clsx";
import Link from "next/link";
import { AI_ENG_DAYS, AI_ENG_SUMMARY, AI_ENG_UPCOMING, type AiEngDay } from "@/data/ai-engineering/course";
import { BTN_PRIMARY, BTN_SECONDARY, Badge, type Tone } from "@/components/company/HiringParts";
import { AiEngPlayer, LessonTabs } from "@/components/company/learn/AiEngPlayer";
import { CopyText } from "@/components/company/learn/CopyText";
import { longDate } from "@/components/company/learn/LearnerParts";
import { checkAgain, disconnectRepo, pickRepo } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";
import { STAGE_LABEL, type DayProgress, type DayStage } from "@/lib/company/ai-eng-progress";
import type { InstallationRepo } from "@/lib/github/app";
import type { GithubLink } from "@/lib/github/links";
import type { DayStatus } from "@/lib/github/status";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";

/**
 * AI Engineering for Beginners in the workspace (user, 12 Dec), laid out
 * like a System Design lesson: the video first, key ideas and notes under
 * it, the course outline at the side. Each day is done in the learner's own
 * GitHub repository, and is complete once its video is watched and a check
 * of their push has passed.
 */

export const aiEngHome = (slug: string) => `/org/${slug}/learning/${AI_ENGINEERING_COURSE}`;
export const aiEngDayHref = (slug: string, day: number) => `${aiEngHome(slug)}/days/${day}`;

/** The calm, Apple-like surface every block sits on. */
export const CARD = "rounded-2xl bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]";

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
const TONE: Record<DayStage, Tone> = { not_started: "grey", push: "blue", fix: "amber", watch: "blue", complete: "green" };

/** Where a day stands, as one badge. */
export function DayBadge({ progress }: { progress: DayProgress }) {
  return <Badge tone={TONE[progress.stage]}>{STAGE_LABEL[progress.stage]}</Badge>;
}

const FLASH: Record<string, { tone: "ok" | "bad"; text: string }> = {
  linked: { tone: "ok", text: "Your repository is connected. Every push to its main branch is checked." },
  checked: { tone: "ok", text: "Checked your latest commit." },
  disconnected: { tone: "ok", text: "Repository disconnected. Days you finished stay complete." },
  empty: { tone: "bad", text: "Your repository has no commits yet. Add the day's file, then check again." },
  none: { tone: "bad", text: "Connect a repository first." },
  error: { tone: "bad", text: "That didn't work. Try again in a minute." },
};
const REASON: Record<string, string> = {
  "repo-taken": "Someone else in Klymb already uses that repository. Make a new one of your own.",
  "no-repos": "The app wasn't given any repository. Install it again and choose one.",
  "bad-state": "That link expired. Click Connect GitHub again.",
  "not-configured": "GitHub isn't switched on for Klymb yet.",
};

export function GithubFlash({ code, reason }: { code?: string; reason?: string }) {
  const f = code ? FLASH[code] : undefined;
  if (!f) return null;
  const text = code === "error" && reason && REASON[reason] ? REASON[reason] : f.text;
  return <p role={f.tone === "ok" ? "status" : "alert"} className={clsx("mb-6 rounded-xl px-4 py-3 text-sm font-semibold", f.tone === "ok" ? "bg-[#e9f6ee] text-[#14532d]" : "bg-[#fdecec] text-error")}>{text}</p>;
}

/** The GitHub card: connect, or the repo in use with Check again. */
export function GithubCard({ slug, link, installHref, back }: { slug: string; link: GithubLink | null; installHref: string | null; back?: "day" }) {
  return (
    <section aria-labelledby="gh" className={clsx(CARD, "p-5")}>
      <h2 id="gh" className="text-xs font-semibold uppercase tracking-wider text-muted">GitHub</h2>
      {link ? (
        <>
          <p className="mt-2 break-all text-base font-semibold"><a href={`https://github.com/${link.repoFullName}`} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">{link.repoFullName}</a></p>
          <p className="mt-1 text-sm text-muted">Each push to its main branch is checked within seconds.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <form action={checkAgain.bind(null, slug, back)}><button type="submit" className={clsx(BTN_SECONDARY, "rounded-full")}>Check again</button></form>
            {!back && <form action={disconnectRepo.bind(null, slug)}><button type="submit" className="text-sm font-semibold text-muted underline-offset-4 hover:underline">Use a different repository</button></form>}
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-base font-semibold">Connect your repository</p>
          <p className="mt-1 text-sm text-muted">Make a repository of your own, then give Klymb read access to just that one. Klymb reads its files, never changes them.</p>
          {installHref
            ? <a href={installHref} className={clsx(BTN_PRIMARY, "mt-4 rounded-full")}>Connect GitHub</a>
            : <p className="mt-4 text-sm font-semibold">GitHub isn&apos;t switched on yet. Your admin can ask Klymb.</p>}
        </>
      )}
    </section>
  );
}

/** When the app was given several repositories: choose the one for this course. */
export function RepoPicker({ slug, repos, state, installation }: { slug: string; repos: InstallationRepo[]; state: string; installation: number }) {
  return (
    <section aria-labelledby="pick" className={clsx(CARD, "mb-6 p-6")}>
      <h2 id="pick" className="text-lg font-bold">Which repository is for this course?</h2>
      <form action={pickRepo.bind(null, slug)} className="mt-4 flex flex-col gap-2">
        <input type="hidden" name="state" value={state} />
        <input type="hidden" name="installation" value={installation} />
        {repos.map((r, i) => (
          <label key={r.id} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm ring-1 ring-black/10 has-[:checked]:ring-2 has-[:checked]:ring-red-strong">
            <input type="radio" name="repo" value={r.id} defaultChecked={i === 0} required />
            {r.fullName}
          </label>
        ))}
        <button type="submit" className={clsx(BTN_PRIMARY, "mt-2 self-start rounded-full")}>Use this repository</button>
      </form>
    </section>
  );
}

/** The two things a day needs, ticked off as they happen. */
export function DaySteps({ day, progress }: { day: AiEngDay; progress: DayProgress }) {
  const steps = [
    { done: !!progress.watchedAt, title: "Watch the video", note: progress.watchedAt ? `Watched ${when(progress.watchedAt)}` : "To the end, at any speed" },
    { done: !!progress.passedAt, title: `Push ${day.rules.files[0]?.path ?? "your work"}`, note: progress.passedAt ? `Passed ${when(progress.passedAt)}` : progress.stage === "fix" ? "Last check needs changes" : "To your connected repository" },
  ];
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-3">
          <span aria-hidden="true" className={clsx("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold", s.done ? "bg-[#15803d] text-white" : "bg-black/[0.06] text-muted")}>{s.done ? "✓" : i + 1}</span>
          <span><span className="block text-sm font-semibold">{s.title}<span className="sr-only">{s.done ? ": done" : ": to do"}</span></span><span className="block text-xs text-muted">{s.note}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** Every day, with where it stands; the current one marked. Days not written yet are listed as coming soon. */
export function CourseOutline({ slug, progress, current }: { slug: string; progress: Record<number, DayProgress>; current?: number }) {
  return (
    <nav aria-label="Course outline" className={clsx(CARD, "p-2")}>
      <ol>
        {AI_ENG_DAYS.map((d) => {
          const p = progress[d.day];
          const here = d.day === current;
          return (
            <li key={d.day}>
              <Link href={aiEngDayHref(slug, d.day)} aria-current={here ? "page" : undefined} className={clsx("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm", here ? "bg-black/[0.04]" : "hover:bg-black/[0.03]")}>
                <span aria-hidden="true" className={clsx("flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", p?.complete ? "bg-[#15803d] text-white" : here ? "bg-red-strong text-white" : "bg-black/[0.06] text-muted")}>{p?.complete ? "✓" : d.day}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{d.title}</span><span className="block text-xs text-muted">{p ? STAGE_LABEL[p.stage] : "Not started"}</span></span>
              </Link>
            </li>
          );
        })}
        {AI_ENG_UPCOMING.map((t, i) => (
          <li key={t} className="flex items-center gap-3 px-3 py-2.5 text-sm text-muted">
            <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ring-1 ring-black/10">{AI_ENG_DAYS.length + i + 1}</span>
            <span className="min-w-0 flex-1"><span className="block truncate">{t}</span><span className="block text-xs">Coming soon</span></span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The course home for a learner: the next day up front, the outline, and GitHub. */
export function AiEngLearnerHome({ slug, link, installHref, progress, due }: { slug: string; link: GithubLink | null; installHref: string | null; progress: Record<number, DayProgress>; due: string | null }) {
  const done = AI_ENG_DAYS.filter((d) => progress[d.day]?.complete).length;
  const next = AI_ENG_DAYS.find((d) => !progress[d.day]?.complete);
  const pct = Math.round((done / AI_ENG_DAYS.length) * 100);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-6">
        <section className={clsx(CARD, "overflow-hidden")}>
          <div className="bg-[radial-gradient(120%_120%_at_0%_0%,#fff_0%,#f5f5f7_70%)] p-6 sm:p-8">
            <p className="text-sm font-semibold text-red-strong">{next ? `Up next · Day ${next.day}` : "You're up to date"}</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{next ? next.title : "Every day out so far is complete."}</h2>
            <p className="mt-3 max-w-xl text-[15px] text-muted">{next ? next.intro : "New days appear here as they come out."}</p>
            {next && (
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link href={aiEngDayHref(slug, next.day)} className={clsx(BTN_PRIMARY, "min-h-11 rounded-full px-6")}>{progress[next.day] && progress[next.day].stage !== "not_started" ? "Continue" : "Start"} Day {next.day} <span aria-hidden="true">→</span></Link>
                <span className="text-sm text-muted">{next.minutes} min · video, then push to GitHub</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-black/[0.06] px-6 py-4 sm:px-8">
            <div className="h-1.5 min-w-32 flex-1 overflow-hidden rounded-full bg-black/[0.06]"><div className="h-full rounded-full bg-[#15803d]" style={{ width: `${pct}%` }} /></div>
            <p className="text-sm tabular-nums text-muted">{done} of {AI_ENG_DAYS.length} {AI_ENG_DAYS.length === 1 ? "day" : "days"} complete{due ? ` · due ${longDate(due)}` : ""}</p>
          </div>
        </section>
        <section aria-labelledby="about">
          <h2 id="about" className="text-xs font-semibold uppercase tracking-wider text-muted">About this course</h2>
          <p className="mt-2 max-w-2xl text-[15px]">{AI_ENG_SUMMARY} Each day has a short video and a small piece of work you push to your own GitHub repository. A day is complete when you&apos;ve watched its video and your push passes its check.</p>
        </section>
      </div>
      <aside className="flex flex-col gap-4">
        <GithubCard slug={slug} link={link} installHref={installHref} />
        <CourseOutline slug={slug} progress={progress} />
      </aside>
    </div>
  );
}

/** What the last check found, rule by rule. */
export function CheckResult({ status }: { status: DayStatus | undefined }) {
  if (!status) return <p className="text-sm text-muted">No check yet. Push your file and the result shows here.</p>;
  const last = status.lastCheck;
  return (
    <div>
      <p className="text-xs text-muted">Last checked {when(last.checkedAt)} · commit <code>{last.commitSha.slice(0, 7)}</code> · {last.trigger === "push" ? "on push" : "by hand"}</p>
      <ul className="mt-3 flex flex-col gap-2 text-sm">
        {last.results.map((r, i) => (
          <li key={i} className="flex gap-2.5">
            <span aria-hidden="true" className={clsx("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white", r.passed ? "bg-[#15803d]" : "bg-error")}>{r.passed ? "✓" : "✕"}</span>
            <span><span className="sr-only">{r.passed ? "Passed: " : "Missing: "}</span>{r.label}{!r.passed && r.detail && !r.detail.endsWith(r.label) ? <span className="block text-xs text-muted">{r.detail}</span> : null}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The day's task: what to do, the starter file, and the latest check. */
function TaskPanel({ day, status, progress }: { day: AiEngDay; status: DayStatus | undefined; progress: DayProgress }) {
  return (
    <div className="flex flex-col gap-6">
      <section className={clsx(CARD, "p-6 sm:p-8")}>
        <h2 className="text-2xl font-bold tracking-tight">Your task</h2>
        <p className="mt-2 text-[15px] text-muted">{day.task.summary}</p>
        <ol className="mt-5 flex flex-col gap-3">
          {day.task.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-[15px]"><span aria-hidden="true" className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-xs font-bold text-muted">{i + 1}</span><span>{s}</span></li>
          ))}
        </ol>
      </section>
      <section className={clsx(CARD, "overflow-hidden")}>
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3">
          <h3 className="text-sm font-semibold">Starter file <code className="ml-1 rounded-md bg-black/[0.04] px-1.5 py-0.5 text-xs">{day.rules.files[0]?.path}</code></h3>
          <CopyText text={day.task.fileTemplate} label="Copy" />
        </div>
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap bg-[#fbfbfd] p-5 font-mono text-[13px] leading-relaxed">{day.task.fileTemplate}</pre>
      </section>
      <section aria-labelledby="check" className={clsx(CARD, "p-6")}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="check" className="text-lg font-bold">Day {day.day} check</h2><DayBadge progress={progress} /></div>
        <div className="mt-4"><CheckResult status={status} /></div>
      </section>
    </div>
  );
}

/** One day, like a System Design lesson: video (or task) up top, key ideas and notes below, progress at the side. */
export function AiEngDayView({ slug, day, status, progress, link, installHref, allProgress, preview = false }: {
  slug: string; day: AiEngDay; status: DayStatus | undefined; progress: DayProgress; link: GithubLink | null; installHref: string | null; allProgress: Record<number, DayProgress>; preview?: boolean;
}) {
  const video = (
    <div>
      {preview
        ? <div className="overflow-hidden rounded-2xl bg-black ring-1 ring-black/5"><video className="aspect-video w-full" controls playsInline preload="metadata" src={day.video.src}>{day.video.captions && <track kind="captions" src={day.video.captions} srcLang="en" label="English" />}</video></div>
        : <AiEngPlayer slug={slug} day={day.day} src={day.video.src} captions={day.video.captions} watched={!!progress.watchedAt} />}
      {day.video.standIn && <p className="mt-2 text-xs text-muted">This day&apos;s own video is on its way. Until then, this introduction stands in.</p>}
    </div>
  );
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <LessonTabs video={video} task={<TaskPanel day={day} status={status} progress={progress} />} taskDone={!!progress.passedAt} />

        <section aria-labelledby="ideas" className={clsx(CARD, "p-6 sm:p-8")}>
          <h2 id="ideas" className="text-2xl font-bold tracking-tight">Key ideas</h2>
          <p className="mt-2 text-[15px] text-muted">{day.intro}</p>
          <ul className="mt-5 flex flex-col gap-3">
            {day.keyIdeas.map((k) => <li key={k} className="flex gap-3 text-[15px]"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-red-strong" />{k}</li>)}
          </ul>
        </section>

        <section aria-labelledby="notes" className={clsx(CARD, "p-2")}>
          <h2 id="notes" className="px-4 pb-1 pt-4 text-2xl font-bold tracking-tight sm:px-6">Lesson notes</h2>
          <p className="px-4 text-sm text-muted sm:px-6">Read along with the video, or come back to them later.</p>
          <div className="mt-2 divide-y divide-black/[0.06]">
            {day.sections.map((s, i) => (
              <details key={s.heading} open={i === 0} className="group px-4 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                  {s.heading}<span aria-hidden="true" className="text-muted transition group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 max-w-2xl">
                  {s.body.map((p, j) => <p key={j} className="mt-3 text-[15px] leading-relaxed first:mt-0">{p}</p>)}
                  {s.example && (
                    <div className="mt-4 overflow-hidden rounded-xl ring-1 ring-black/[0.08]">
                      <p className="bg-[#fbfbfd] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{s.example.label}</p>
                      <pre className="whitespace-pre-wrap px-4 py-3 font-mono text-[13px] leading-relaxed">{s.example.prompt}</pre>
                      {s.example.answer && <><p className="border-t border-black/[0.06] bg-[#fbfbfd] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Answer</p><pre className="whitespace-pre-wrap px-4 py-3 font-mono text-[13px] leading-relaxed">{s.example.answer}</pre></>}
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
        {preview ? (
          <p className={clsx(CARD, "p-5 text-sm text-muted")}>You&apos;re previewing this day. People you assign the course to watch the video and connect their GitHub repository here; the day is complete when both are done.</p>
        ) : (
          <>
            <section aria-labelledby="progress" className={clsx(CARD, "p-5")}>
              <div className="flex items-center justify-between gap-2"><h2 id="progress" className="text-xs font-semibold uppercase tracking-wider text-muted">Day {day.day}</h2><DayBadge progress={progress} /></div>
              <div className="mt-4"><DaySteps day={day} progress={progress} /></div>
              {progress.complete && progress.completedAt && <p className="mt-4 rounded-xl bg-[#e9f6ee] px-3 py-2 text-sm font-semibold text-[#14532d]">Complete since {when(progress.completedAt)}</p>}
            </section>
            <GithubCard slug={slug} link={link} installHref={installHref} back="day" />
          </>
        )}
        <CourseOutline slug={slug} progress={allProgress} current={day.day} />
      </aside>
    </div>
  );
}
