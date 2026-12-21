import clsx from "clsx";
import Link from "next/link";
import { AI_ENG_DAYS, AI_ENG_UPCOMING, type AiEngDay } from "@/data/ai-engineering/course";
import { BTN_PRIMARY, Badge, PANEL, type Tone } from "@/components/company/HiringParts";
import { ProgressMeter } from "@/components/company/OrgCharts";
import { OutlineScroll } from "@/components/company/learn/OutlineScroll";
import { disconnectRepo, pickRepo } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";
import { STAGE_LABEL, type DayProgress, type DayStage } from "@/lib/company/ai-eng-progress";
import type { InstallationRepo } from "@/lib/github/app";
import type { GithubLink } from "@/lib/github/links";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";
import { GitHubMark } from "@/components/ui/BrandMarks";

/**
 * AI Engineering for Beginners in the workspace, laid out like System Design
 * in Upskill (user, 13 Dec): an Up next card with progress, the days as a
 * checklist, "How this course works" beside it, and on a day the video and
 * task tabs with the course outline at the side.
 *
 * Self-paced: every day is open, in any order. A day is complete once the
 * learner's push passes its GitHub check; the video is optional.
 */

export const aiEngHome = (slug: string) => `/org/${slug}/learning/${AI_ENGINEERING_COURSE}`;
export const aiEngDayHref = (slug: string, day: number) => `${aiEngHome(slug)}/days/${day}`;

const TONE: Record<DayStage, Tone> = { not_started: "grey", started: "blue", fix: "amber", complete: "green" };

/** Where a day stands, as one badge. */
export function DayBadge({ progress }: { progress: DayProgress }) {
  return <Badge tone={TONE[progress.stage]}>{STAGE_LABEL[progress.stage]}</Badge>;
}

/** What a day asks for, in a few words: "25 min · push day-01/prompts.md". */
export const dayMeta = (d: AiEngDay) => `${d.minutes} min · push ${d.rules.files.map((f) => f.path).join(" and ")}`;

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
  return <p role={f.tone === "ok" ? "status" : "alert"} className={clsx("mb-4 rounded-md border px-4 py-3 text-sm font-semibold", f.tone === "ok" ? "border-[#cfe8da] bg-[#e9f6ee] text-[#14532d]" : "border-[#f5c2c2] bg-[#fdecec] text-error")}>{text}</p>;
}

/** When the app was given several repositories: choose the one for this course. */
export function RepoPicker({ slug, repos, state, installation, pick = pickRepo }: {
  slug: string; repos: InstallationRepo[]; state: string; installation: number;
  /** The course's own action; AI Engineering's by default. */
  pick?: (slug: string, form: FormData) => Promise<void>;
}) {
  return (
    <section aria-labelledby="pick" className={clsx(PANEL, "mb-4 p-5")}>
      <h2 id="pick" className="text-lg font-bold">Which repository is for this course?</h2>
      <form action={pick.bind(null, slug)} className="mt-4 flex flex-col gap-2">
        <input type="hidden" name="state" value={state} />
        <input type="hidden" name="installation" value={installation} />
        {repos.map((r, i) => (
          <label key={r.id} className="flex min-h-11 items-center gap-3 rounded-md border border-line/50 px-3 text-sm has-[:checked]:border-red-strong has-[:checked]:bg-red-tint">
            <input type="radio" name="repo" value={r.id} defaultChecked={i === 0} required />
            {r.fullName}
          </label>
        ))}
        <button type="submit" className={clsx(BTN_PRIMARY, "mt-2 self-start")}>Use this repository</button>
      </form>
    </section>
  );
}

/** The repository in one line, or the way to connect one. */
export function GithubLine({ slug, link, installHref, disconnect = disconnectRepo }: {
  slug: string; link: GithubLink | null; installHref: string | null;
  /** The course's own action; AI Engineering's by default. */
  disconnect?: (slug: string) => Promise<void>;
}) {
  if (link) {
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted"><GitHubMark className="size-4 text-ink" />GitHub:</span>
        <a href={`https://github.com/${link.repoFullName}`} target="_blank" rel="noreferrer" className="break-all font-semibold underline-offset-4 hover:underline">{link.repoFullName}</a>
        <form action={disconnect.bind(null, slug)}><button type="submit" className="font-semibold text-red-strong underline-offset-4 hover:underline">Change</button></form>
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <span className="text-muted">Connect a GitHub repository of your own so your days can be checked.</span>
      {installHref ? <a href={installHref} className="inline-flex items-center gap-1.5 font-semibold text-red-strong underline-offset-4 hover:underline"><GitHubMark className="size-4" />Connect GitHub</a> : <span className="font-semibold">GitHub isn&apos;t switched on yet.</span>}
    </p>
  );
}

const ICON: Partial<Record<DayStage, string>> = { complete: "✓", fix: "!" };

/** One day in a list: every day is open, so every row is a link. */
function DayRow({ slug, d, p, current }: { slug: string; d: AiEngDay; p: DayProgress; current?: boolean }) {
  const right =
    p.complete ? <span className="text-sm text-[#14532d]">Complete</span>
    : p.stage === "fix" ? <span className="text-sm font-bold text-[#92400e]">Needs changes</span>
    : <span className="text-sm font-bold text-red-strong">{p.stage === "started" ? "Continue" : "Start"}</span>;
  return (
    <li className="border-t border-line/20 first:border-t-0">
      <Link href={aiEngDayHref(slug, d.day)} aria-current={current ? "page" : undefined} className={clsx("flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-slate-50", current && "bg-red-tint")}>
        <span aria-hidden="true" className={clsx(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          p.complete ? "bg-[#e4f2ec] text-[#14532d]" : p.stage === "fix" ? "bg-[#fef3c7] text-[#92400e]" : current ? "bg-red-strong text-white" : "border border-line/50 text-ink",
        )}>{ICON[p.stage] ?? d.day}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">{d.day}. {d.title}</span>
          <span className="block text-xs text-muted">{d.minutes} min</span>
        </span>
        {right}
      </Link>
    </li>
  );
}

function SoonRow({ no, title }: { no: number; title: string }) {
  return (
    <li className="flex min-h-14 items-center gap-3 border-t border-line/20 px-4 py-2 first:border-t-0">
      <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-line/60 text-xs font-bold text-muted">{no}</span>
      <span className="min-w-0 flex-1 truncate text-sm text-muted">{no}. {title}</span>
      <span className="text-sm text-muted">Coming soon</span>
    </li>
  );
}

const doneCount = (progress: Record<number, DayProgress>) => AI_ENG_DAYS.filter((d) => progress[d.day]?.complete).length;

/** The course beside a day, like System Design's lesson outline: every day, scrolling on its own, open at this one. */
export function DayOutline({ slug, progress, current }: { slug: string; progress: Record<number, DayProgress>; current: number }) {
  return (
    <nav aria-label="Course days" className={clsx(PANEL, "overflow-hidden")}>
      <header className="flex items-baseline justify-between gap-2 border-b border-line/25 px-4 py-3">
        <p className="font-bold">Course content</p>
        <p className="text-xs text-muted">{doneCount(progress)} of {AI_ENG_DAYS.length} complete</p>
      </header>
      <OutlineScroll className="max-h-[min(70vh,34rem)] overflow-y-auto overscroll-contain">
        <ol>
          {AI_ENG_DAYS.map((d) => <DayRow key={d.day} slug={slug} d={d} p={progress[d.day]} current={d.day === current} />)}
          {AI_ENG_UPCOMING.map((t, i) => <SoonRow key={t} no={AI_ENG_DAYS.length + i + 1} title={t} />)}
        </ol>
      </OutlineScroll>
    </nav>
  );
}

/** The learner's course page, laid out like System Design's in Upskill. */
export function AiEngLearnerHome({ slug, company, link, installHref, progress, lastCheckAt }: {
  slug: string; company: string; link: GithubLink | null; installHref: string | null; progress: Record<number, DayProgress>; lastCheckAt: string | null;
}) {
  const total = AI_ENG_DAYS.length;
  const done = doneCount(progress);
  const next = AI_ENG_DAYS.find((d) => !progress[d.day]?.complete);
  const started = !!next && progress[next.day].stage !== "not_started";
  return (
    <>
      <section aria-label="Up next" className={clsx(PANEL, "overflow-hidden")}>
        <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{next ? `Up next · Day ${next.day} of ${total}` : "You're up to date"}</p>
            <h2 className="mt-2 text-2xl font-bold text-balance">{next ? next.title : "Every day out so far is complete."}</h2>
            <p className="mt-1 text-sm text-muted">{next ? dayMeta(next) : "New days appear here as they come out."}</p>
            {next && <Link href={aiEngDayHref(slug, next.day)} className={clsx(BTN_PRIMARY, "mt-5 min-h-11 px-5")}>{started ? `Continue with day ${next.day}` : `Start day ${next.day}`} <span aria-hidden="true">→</span></Link>}
          </div>
          <div className="w-full shrink-0 rounded-md bg-slate-50 p-4 lg:w-72">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">Your progress</span>
              <span className="text-sm tabular-nums text-muted">{done} of {total} days</span>
            </div>
            <div className="mt-2"><ProgressMeter value={done} total={total} label="Days complete" color={done === total ? "#15803d" : "#83050b"} /></div>
            <p className="mt-3 text-sm text-muted">Self-paced: open any day, in any order.</p>
          </div>
        </div>
        <div className="border-t border-line/25 px-5 py-3 sm:px-6"><GithubLine slug={slug} link={link} installHref={installHref} /></div>
      </section>

      <dl className="mt-4 grid grid-cols-3 gap-3">
        {[
          ["Days complete", `${done} / ${total}`],
          ["GitHub", link ? "Linked" : "Not yet"],
          ["Last check", lastCheckAt ? new Date(lastCheckAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "—"],
        ].map(([k, v]) => (
          <div key={k} className={clsx(PANEL, "px-4 py-3")}>
            <dt className="text-xs font-semibold text-muted">{k === "GitHub" ? <span className="inline-flex items-center gap-1.5"><GitHubMark className="size-3.5" />{k}</span> : k}</dt>
            <dd className="mt-1 text-lg font-bold sm:text-xl">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="content-title" className="flex min-w-0 flex-col gap-4">
          <h2 id="content-title" className="text-lg font-bold">Course content</h2>
          <section aria-labelledby="days-title" className={PANEL}>
            <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/25 px-4 py-3">
              <h3 id="days-title" className="font-bold">Days</h3>
              <span className="text-sm text-muted">{done === total ? "All complete" : `${done} of ${total} complete`}</span>
            </header>
            <ol>
              {AI_ENG_DAYS.map((d) => <DayRow key={d.day} slug={slug} d={d} p={progress[d.day]} />)}
              {AI_ENG_UPCOMING.map((t, i) => <SoonRow key={t} no={total + i + 1} title={t} />)}
            </ol>
          </section>
        </section>
        <aside aria-labelledby="how-title" className={clsx(PANEL, "p-5 text-sm lg:sticky lg:top-6")}>
          <h2 id="how-title" className="font-bold">How this course works</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              ["Watch the video", "Optional. A few minutes, at any speed."],
              ["Do the task", "A small piece of work, in your own GitHub repository."],
              ["Push it", "We check your files in seconds. A passed check completes the day."],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-tint text-xs font-bold text-red-strong">{i + 1}</span>
                <span><strong className="block font-semibold">{t}</strong><span className="text-muted">{b}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line/25 pt-4 text-muted">Every day is open, so go at your own pace. {company} can see the days you complete.</p>
        </aside>
      </div>
    </>
  );
}
