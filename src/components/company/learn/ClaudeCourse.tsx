import clsx from "clsx";
import Link from "next/link";
import type { ClaudeCompanyDay } from "@/data/claude-company/course";
import { BTN_PRIMARY, PANEL } from "@/components/company/HiringParts";
import { ProgressMeter } from "@/components/company/OrgCharts";
import { GithubLine } from "@/components/company/learn/AiEngCourse";
import { OutlineScroll } from "@/components/company/learn/OutlineScroll";
import { disconnectClaudeRepo } from "@/app/org/[slug]/(workspace)/learning/claude-actions";
import { GitHubMark } from "@/components/ui/BrandMarks";
import type { DayProgress, DayStage } from "@/lib/company/ai-eng-progress";
import type { GithubLink } from "@/lib/github/links";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";

/**
 * The Claude AI Bootcamp in the workspace (user, 21 Dec), laid out like
 * System Design and AI Engineering in Upskill: an Up next card with progress
 * and the GitHub repository, the days as a checklist, "How this course works"
 * beside it, and on a day its outline at the side.
 *
 * Day 0 is set-up and doesn't count; Days 1 on are complete once a push
 * passes the day's check. Self-paced: every day out is open.
 */

export const claudeHome = (slug: string) => `/org/${slug}/learning/${CLAUDE_COURSE}`;
export const claudeDayHref = (slug: string, day: number) => `${claudeHome(slug)}/days/${day}`;

/** "Set-up" for Day 0, "Day 3" otherwise. */
export const dayName = (n: number) => (n === 0 ? "Set-up" : `Day ${n}`);

/** What a day asks for, in a few words: "45 min · push day02/chatbot.py". */
export const claudeDayMeta = (d: ClaudeCompanyDay) =>
  `${d.minutes} min · ${d.day === 0 ? "push the starter kit" : `push ${d.rules.files.map((f) => f.path).join(", ")}`}`;

const ICON: Partial<Record<DayStage, string>> = { complete: "✓", fix: "!" };

function DayRow({ slug, d, p, current }: { slug: string; d: ClaudeCompanyDay; p: DayProgress; current?: boolean }) {
  const right =
    p.complete ? <span className="text-sm text-[#14532d]">Complete</span>
    : p.stage === "fix" ? <span className="text-sm font-bold text-[#92400e]">Needs changes</span>
    : <span className="text-sm font-bold text-red-strong">Start</span>;
  return (
    <li className="border-t border-line/20 first:border-t-0">
      <Link href={claudeDayHref(slug, d.day)} aria-current={current ? "page" : undefined} className={clsx("flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-slate-50", current && "bg-red-tint")}>
        <span aria-hidden="true" className={clsx(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          p.complete ? "bg-[#e4f2ec] text-[#14532d]" : p.stage === "fix" ? "bg-[#fef3c7] text-[#92400e]" : current ? "bg-red-strong text-white" : "border border-line/50 text-ink",
        )}>{ICON[p.stage] ?? d.day}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">{d.day === 0 ? `Set-up: ${d.title}` : `${d.day}. ${d.title}`}</span>
          <span className="block text-xs text-muted">{d.minutes} min{d.day === 0 ? " · doesn't count towards progress" : ""}</span>
        </span>
        {right}
      </Link>
    </li>
  );
}

function SoonRow({ from, to }: { from: number; to: number }) {
  return (
    <li className="flex min-h-14 items-center gap-3 border-t border-line/20 px-4 py-2 first:border-t-0">
      <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-line/60 text-xs font-bold text-muted">…</span>
      <span className="min-w-0 flex-1 truncate text-sm text-muted">Days {from}–{to}</span>
      <span className="text-sm text-muted">Coming soon</span>
    </li>
  );
}

type Course = { days: readonly ClaudeCompanyDay[]; counted: number; upcoming: { from: number; to: number } | null };

const doneOf = (days: readonly ClaudeCompanyDay[], progress: Record<number, DayProgress>) => days.filter((d) => d.day >= 1 && progress[d.day]?.complete).length;

/** The course beside a day, like System Design's lesson outline. */
export function ClaudeOutline({ slug, course, progress, current }: { slug: string; course: Course; progress: Record<number, DayProgress>; current: number }) {
  return (
    <nav aria-label="Course days" className={clsx(PANEL, "overflow-hidden")}>
      <header className="flex items-baseline justify-between gap-2 border-b border-line/25 px-4 py-3">
        <p className="font-bold">Course content</p>
        <p className="text-xs text-muted">{doneOf(course.days, progress)} of {course.counted} complete</p>
      </header>
      <OutlineScroll className="max-h-[min(70vh,34rem)] overflow-y-auto overscroll-contain">
        <ol>
          {course.days.map((d) => <DayRow key={d.day} slug={slug} d={d} p={progress[d.day]} current={d.day === current} />)}
        </ol>
      </OutlineScroll>
    </nav>
  );
}

/** The learner's course page. */
export function ClaudeLearnerHome({ slug, company, course, link, installHref, progress, lastCheckAt }: {
  slug: string; company: string; course: Course; link: GithubLink | null; installHref: string | null; progress: Record<number, DayProgress>; lastCheckAt: string | null;
}) {
  const total = course.counted;
  const done = doneOf(course.days, progress);
  const next = course.days.find((d) => !progress[d.day]?.complete);
  const begun = !!next && progress[next.day].stage !== "not_started";
  return (
    <>
      <section aria-label="Up next" className={clsx(PANEL, "overflow-hidden")}>
        <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{!next ? "You're up to date" : next.day === 0 ? "Start here · Set-up" : `Up next · Day ${next.day} of ${total}`}</p>
            <h2 className="mt-2 text-2xl font-bold text-balance">{next ? next.title : "Every day out so far is complete."}</h2>
            <p className="mt-1 text-sm text-muted">{next ? claudeDayMeta(next) : "New days appear here as they come out."}</p>
            {next && <Link href={claudeDayHref(slug, next.day)} className={clsx(BTN_PRIMARY, "mt-5 min-h-11 px-5")}>{next.day === 0 ? "Start set-up" : begun ? `Continue with day ${next.day}` : `Start day ${next.day}`} <span aria-hidden="true">→</span></Link>}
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
        <div className="border-t border-line/25 px-5 py-3 sm:px-6"><GithubLine slug={slug} link={link} installHref={installHref} disconnect={disconnectClaudeRepo} /></div>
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
              {course.days.map((d) => <DayRow key={d.day} slug={slug} d={d} p={progress[d.day]} />)}
              {course.upcoming && <SoonRow {...course.upcoming} />}
            </ol>
          </section>
        </section>
        <aside aria-labelledby="how-title" className={clsx(PANEL, "p-5 text-sm lg:sticky lg:top-6")}>
          <h2 id="how-title" className="font-bold">How this course works</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              ["Set up once", "Install Python and the starter kit, then connect a GitHub repository for it."],
              ["Watch, then build", "A short video, then the day's task in your course folder. python check.py tells you when it works."],
              ["Push it", "Every push is checked in seconds. A passed check completes the day."],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-tint text-xs font-bold text-red-strong">{i + 1}</span>
                <span><strong className="block font-semibold">{t}</strong><span className="text-muted">{b}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line/25 pt-4 text-muted">Every day is open, so go at your own pace. {company} sees the days you complete and your check results, never your API key.</p>
        </aside>
      </div>
    </>
  );
}
