import clsx from "clsx";
import Link from "next/link";
import { AI_ENG_DAYS, AI_ENG_UPCOMING } from "@/data/ai-engineering/course";
import { BTN_PRIMARY, Badge, type Tone } from "@/components/company/HiringParts";
import { longDate } from "@/components/company/learn/LearnerParts";
import { disconnectRepo, pickRepo } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";
import { STAGE_LABEL, type DayProgress, type DayStage } from "@/lib/company/ai-eng-progress";
import type { InstallationRepo } from "@/lib/github/app";
import type { GithubLink } from "@/lib/github/links";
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

/** The course home (user, 13 Dec: less text, Apple calm): what's next, the days, and the repo in one line. */
export function AiEngLearnerHome({ slug, link, installHref, progress, due }: { slug: string; link: GithubLink | null; installHref: string | null; progress: Record<number, DayProgress>; due: string | null }) {
  const done = AI_ENG_DAYS.filter((d) => progress[d.day]?.complete).length;
  const next = AI_ENG_DAYS.find((d) => !progress[d.day]?.complete);
  const pct = Math.round((done / AI_ENG_DAYS.length) * 100);
  const started = next && progress[next.day] && progress[next.day].stage !== "not_started";
  return (
    <div className="mx-auto max-w-3xl">
      <section className={clsx(CARD, "overflow-hidden rounded-3xl text-center")}>
        <div className="bg-[radial-gradient(100%_100%_at_50%_0%,#fff_0%,#f5f5f7_80%)] px-6 py-12 sm:px-12 sm:py-16">
          <p className="text-sm font-semibold text-red-strong">{next ? `Day ${next.day}` : "All caught up"}</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{next ? next.title : "Every day is complete."}</h2>
          <p className="mt-3 text-[17px] text-muted">{next ? `${next.minutes} min · Watch, try, submit` : "New days appear here."}</p>
          {next && <Link href={aiEngDayHref(slug, next.day)} className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 text-[15px] font-semibold text-white transition hover:bg-black active:scale-[0.98]">{started ? "Continue" : "Start"} <span aria-hidden="true">→</span></Link>}
        </div>
        <div className="flex items-center gap-4 border-t border-black/[0.06] px-6 py-4 sm:px-12">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.06]"><div className="h-full rounded-full bg-[#15803d]" style={{ width: `${pct}%` }} /></div>
          <p className="text-sm tabular-nums text-muted">{done}/{AI_ENG_DAYS.length} days{due ? ` · due ${longDate(due)}` : ""}</p>
        </div>
      </section>

      <ol className={clsx(CARD, "mt-6 divide-y divide-black/[0.06] rounded-3xl")}>
        {AI_ENG_DAYS.map((d) => {
          const p = progress[d.day];
          return (
            <li key={d.day}>
              <Link href={aiEngDayHref(slug, d.day)} className="flex items-center gap-4 px-6 py-4 hover:bg-black/[0.02]">
                <span aria-hidden="true" className={clsx("flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold", p?.complete ? "bg-[#15803d] text-white" : "bg-black/[0.05]")}>{p?.complete ? "✓" : d.day}</span>
                <span className="min-w-0 flex-1 text-[15px] font-semibold">{d.title}</span>
                <span className="shrink-0 text-sm text-muted">{p ? STAGE_LABEL[p.stage] : "Not started"}</span>
              </Link>
            </li>
          );
        })}
        {AI_ENG_UPCOMING.map((t, i) => (
          <li key={t} className="flex items-center gap-4 px-6 py-4 text-muted">
            <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full text-sm ring-1 ring-black/10">{AI_ENG_DAYS.length + i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-[15px]">{t}</span>
            <span className="shrink-0 text-sm">Soon</span>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-center text-sm text-muted">
        {link ? (
          <>GitHub: <a href={`https://github.com/${link.repoFullName}`} target="_blank" rel="noreferrer" className="font-semibold text-ink hover:underline">{link.repoFullName}</a>
            <form action={disconnectRepo.bind(null, slug)} className="inline"> · <button type="submit" className="font-semibold hover:text-ink hover:underline">Change</button></form></>
        ) : installHref ? <>You&apos;ll connect GitHub in the Submit step.</> : null}
      </p>
    </div>
  );
}
