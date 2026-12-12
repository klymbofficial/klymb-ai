import clsx from "clsx";
import Link from "next/link";
import { AI_ENG_DAYS, AI_ENG_SUMMARY, AI_ENG_UPCOMING, type AiEngDay } from "@/data/ai-engineering/course";
import { BTN_PRIMARY, BTN_SECONDARY, Badge, PANEL } from "@/components/company/HiringParts";
import { CopyText } from "@/components/company/learn/CopyText";
import { longDate } from "@/components/company/learn/LearnerParts";
import { checkAgain, disconnectRepo, pickRepo } from "@/app/org/[slug]/(workspace)/learning/[course]/github-actions";
import type { InstallationRepo } from "@/lib/github/app";
import type { GithubLink } from "@/lib/github/links";
import type { DayStatus, DayStatusMap } from "@/lib/github/status";
import { AI_ENGINEERING_COURSE } from "@/lib/company/upskill-course";

/**
 * AI Engineering for Beginners in the workspace (user, 12 Dec): each day is
 * read here, then done in the learner's own GitHub repository. A push to the
 * repo is checked straight away; the day is complete once a check passes.
 */

export const aiEngHome = (slug: string) => `/org/${slug}/learning/${AI_ENGINEERING_COURSE}`;
export const aiEngDayHref = (slug: string, day: number) => `${aiEngHome(slug)}/days/${day}`;

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Where a day stands, as one badge. */
export function DayBadge({ status }: { status: DayStatus | undefined }) {
  if (status?.completedAt) return <Badge tone="green">Complete</Badge>;
  if (status) return <Badge tone="amber">Needs changes</Badge>;
  return <Badge tone="grey">Not started</Badge>;
}

const FLASH: Record<string, { tone: "ok" | "bad"; text: string }> = {
  linked: { tone: "ok", text: "Your repository is connected. Every push to its main branch is checked." },
  checked: { tone: "ok", text: "Checked your latest commit." },
  disconnected: { tone: "ok", text: "Repository disconnected. Days you finished stay complete." },
  empty: { tone: "bad", text: "Your repository has no commits yet. Add the Day 1 file, then check again." },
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
  return <p role={f.tone === "ok" ? "status" : "alert"} className={clsx("mb-6 rounded-md px-4 py-3 text-sm font-semibold", f.tone === "ok" ? "bg-[#e9f6ee] text-[#14532d]" : "bg-[#fdecec] text-error")}>{text}</p>;
}

/** The GitHub card: connect, or the repo in use with Check again. */
export function GithubCard({ slug, link, installHref, back }: { slug: string; link: GithubLink | null; installHref: string | null; back?: "day" }) {
  if (link) {
    return (
      <section aria-labelledby="gh" className={clsx(PANEL, "p-5")}>
        <h2 id="gh" className="text-sm font-semibold text-muted">Your repository</h2>
        <p className="mt-1 text-lg font-bold"><a href={`https://github.com/${link.repoFullName}`} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">{link.repoFullName}</a></p>
        <p className="mt-1 text-sm text-muted">Each push to its main branch is checked within seconds.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <form action={checkAgain.bind(null, slug, back)}><button type="submit" className={BTN_SECONDARY}>Check again</button></form>
          {!back && <form action={disconnectRepo.bind(null, slug)}><button type="submit" className="text-sm font-semibold text-muted underline-offset-4 hover:underline">Use a different repository</button></form>}
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby="gh" className={clsx(PANEL, "p-5")}>
      <h2 id="gh" className="text-lg font-bold">Connect your GitHub repository</h2>
      <p className="mt-1 text-sm text-muted">Make a repository of your own on GitHub, then give Klymb read access to it. Only that one repository: Klymb reads its files, never changes them.</p>
      {installHref
        ? <a href={installHref} className={`${BTN_PRIMARY} mt-4`}>Connect GitHub</a>
        : <p className="mt-4 text-sm font-semibold">GitHub isn&apos;t switched on yet. Your admin can ask Klymb.</p>}
    </section>
  );
}

/** When the app was given several repositories: choose the one for this course. */
export function RepoPicker({ slug, repos, state, installation }: { slug: string; repos: InstallationRepo[]; state: string; installation: number }) {
  return (
    <section aria-labelledby="pick" className={clsx(PANEL, "mb-6 p-5")}>
      <h2 id="pick" className="text-lg font-bold">Which repository is for this course?</h2>
      <form action={pickRepo.bind(null, slug)} className="mt-4 flex flex-col gap-2">
        <input type="hidden" name="state" value={state} />
        <input type="hidden" name="installation" value={installation} />
        {repos.map((r, i) => (
          <label key={r.id} className="flex min-h-11 items-center gap-3 rounded-md border border-line/30 px-3 text-sm">
            <input type="radio" name="repo" value={r.id} defaultChecked={i === 0} required />
            {r.fullName}
          </label>
        ))}
        <button type="submit" className={`${BTN_PRIMARY} mt-2 self-start`}>Use this repository</button>
      </form>
    </section>
  );
}

/** The course home for a learner: GitHub, then the days. */
export function AiEngLearnerHome({ slug, link, installHref, status, due }: { slug: string; link: GithubLink | null; installHref: string | null; status: DayStatusMap; due: string | null }) {
  const done = AI_ENG_DAYS.filter((d) => status[d.day]?.completedAt).length;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">{AI_ENG_SUMMARY} {done} of {AI_ENG_DAYS.length} {AI_ENG_DAYS.length === 1 ? "day" : "days"} complete{due ? ` · due ${longDate(due)}` : ""}.</p>
        <ol className="flex flex-col gap-3">
          {AI_ENG_DAYS.map((d) => (
            <li key={d.day} className={clsx(PANEL, "flex flex-col gap-3 p-5 sm:flex-row sm:items-center")}>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Day {d.day} · {d.minutes} min</p>
                <h2 className="mt-1 text-lg font-bold"><Link href={aiEngDayHref(slug, d.day)} className="underline-offset-4 hover:underline">{d.title}</Link></h2>
                <div className="mt-2"><DayBadge status={status[d.day]} /></div>
              </div>
              <Link href={aiEngDayHref(slug, d.day)} className={BTN_PRIMARY}>{status[d.day]?.completedAt ? "Review" : "Start"} <span aria-hidden="true">→</span></Link>
            </li>
          ))}
          {AI_ENG_UPCOMING.map((t, i) => (
            <li key={t} className="flex items-center gap-3 rounded-lg border border-dashed border-line/40 px-5 py-3 text-sm text-muted">
              <span className="font-semibold">Day {AI_ENG_DAYS.length + i + 1}</span><span className="flex-1">{t}</span><span className="text-xs">Coming soon</span>
            </li>
          ))}
        </ol>
      </div>
      <GithubCard slug={slug} link={link} installHref={installHref} />
    </div>
  );
}

/** What the last check found, rule by rule. */
export function CheckResult({ status }: { status: DayStatus | undefined }) {
  if (!status) return <p className="text-sm text-muted">No check yet. Push your file and it shows here.</p>;
  const last = status.lastCheck;
  return (
    <div>
      {status.completedAt && <p className="text-sm font-semibold text-[#14532d]">Complete since {when(status.completedAt)}.</p>}
      <p className="mt-1 text-xs text-muted">Last checked {when(last.checkedAt)} · commit <code>{last.commitSha.slice(0, 7)}</code> · {last.trigger === "push" ? "on push" : "by hand"}</p>
      <ul className="mt-3 flex flex-col gap-1.5 text-sm">
        {last.results.map((r, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden="true" className={r.passed ? "text-[#15803d]" : "text-error"}>{r.passed ? "✓" : "✗"}</span>
            <span><span className="sr-only">{r.passed ? "Passed: " : "Missing: "}</span>{r.label}{!r.passed && r.detail ? <span className="block text-xs text-muted">{r.detail}</span> : null}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One day: the reading, then the task, then the check. */
export function AiEngDayView({ slug, day, status, link, installHref, preview = false }: { slug: string; day: AiEngDay; status: DayStatus | undefined; link: GithubLink | null; installHref: string | null; preview?: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <article className="flex max-w-3xl flex-col gap-8">
        <p className="text-base">{day.intro}</p>
        {day.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-xl font-bold">{s.heading}</h2>
            {s.body.map((p, i) => <p key={i} className="mt-3 text-[15px] leading-relaxed">{p}</p>)}
            {s.example && (
              <div className="mt-4 overflow-hidden rounded-lg border border-line/30">
                <p className="bg-paper px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted">{s.example.label}</p>
                <pre className="whitespace-pre-wrap px-4 py-3 font-mono text-[13px] leading-relaxed">{s.example.prompt}</pre>
                {s.example.answer && <><p className="border-t border-line/20 bg-paper px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Answer</p><pre className="whitespace-pre-wrap px-4 py-3 font-mono text-[13px] leading-relaxed">{s.example.answer}</pre></>}
              </div>
            )}
          </section>
        ))}
        <section aria-labelledby="task" className={clsx(PANEL, "p-5 sm:p-6")}>
          <h2 id="task" className="text-xl font-bold">Your task</h2>
          <p className="mt-2 text-[15px]">{day.task.summary}</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px]">{day.task.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <div className="mt-5 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">Starter file: <code>{day.rules.files[0]?.path}</code></h3>
            <CopyText text={day.task.fileTemplate} label="Copy template" />
          </div>
          <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-paper p-4 font-mono text-[13px] leading-relaxed">{day.task.fileTemplate}</pre>
        </section>
      </article>
      {preview ? (
        <aside className={clsx(PANEL, "p-5 text-sm text-muted")}>You&apos;re previewing this day. People you assign the course to connect their GitHub repository here, and their check shows in this spot.</aside>
      ) : <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
        <section aria-labelledby="check" className={clsx(PANEL, "p-5")}>
          <div className="flex items-center justify-between gap-2"><h2 id="check" className="text-lg font-bold">Day {day.day} check</h2><DayBadge status={status} /></div>
          <div className="mt-3"><CheckResult status={status} /></div>
        </section>
        <GithubCard slug={slug} link={link} installHref={installHref} back="day" />
      </aside>}
    </div>
  );
}
