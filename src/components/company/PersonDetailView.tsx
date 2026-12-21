"use client";

import clsx from "clsx";
import { useState } from "react";
import { Badge } from "@/components/company/HiringParts";
import {
  activityCalendar, currentStreak, istDate, timeToStart, triesToPass, unitWord,
  type DetailCheck, type DetailUnit, type Pace, type PaceKey, type PersonDetail,
} from "@/lib/company/person-detail";
import { GitHubMark } from "@/components/ui/BrandMarks";

/**
 * The detailed half of the admin's person panel (user, 13 Dec), the same for
 * every Upskill course: headline numbers, an activity calendar, every lesson
 * or day with its tries (and for AI Engineering each GitHub check's list and
 * commit), the final's tries, and a dated timeline.
 */

const dayText = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const stamp = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const H2 = "text-sm font-bold";

export const PACE_STYLE: Record<PaceKey, string> = {
  done: "bg-[#e4f2ec] text-[#14532d]",
  ahead: "bg-[#e4f2ec] text-[#14532d]",
  on_track: "bg-[#eef2fd] text-[#1f4fd1]",
  behind: "bg-[#fdf1e7] text-[#6b3300]",
  overdue: "bg-error-tint text-error",
  no_due: "bg-paper text-muted",
};

export function PaceChip({ pace }: { pace: Pace }) {
  return <span className={clsx("inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold", PACE_STYLE[pace.key])}>{pace.label}</span>;
}

function Stat({ label, value, note, children }: { label: string; value: React.ReactNode; note?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="bg-white p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
      {children}
      {note && <dd className="mt-1 text-xs text-muted">{note}</dd>}
    </div>
  );
}

/** Headline numbers: progress, pace, last active, and the course's own measure (final or tries). */
export function DetailStats({ detail, pace, lastActive, assignedAt }: { detail: PersonDetail; pace: Pace; lastActive: string; assignedAt: string | null }) {
  const total = detail.units.length;
  const done = detail.units.filter((u) => u.state === "done").length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const started = timeToStart(assignedAt, detail.activity);
  const tries = triesToPass(detail.units);
  const best = detail.final?.attempts.length ? Math.max(...detail.final.attempts.map((a) => a.score)) : null;
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line/30 bg-line/20 sm:grid-cols-4">
      <Stat label={`${unitWord(detail.unit, 2).replace(/^./, (c) => c.toUpperCase())} done`} value={<>{done}<span className="text-sm text-muted">/{total}</span></>}>
        <dd aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e8e6e5]"><span className={clsx("block h-full rounded-full", done === total && total ? "bg-[#15803d]" : "bg-[#1f4fd1]")} style={{ width: `${pct}%` }} /></dd>
      </Stat>
      <Stat label="Pace" value={<PaceChip pace={pace} />} note={pace.detail} />
      <Stat label="Last active" value={<span className="text-base">{lastActive}</span>} note={started ? `Started: ${started.toLowerCase()} after assigning` : "Hasn't started yet"} />
      {detail.final ? (
        <Stat label="Final assessment" value={best === null ? "—" : `${best}%`} note={best === null ? `Not taken · ${detail.final.mark}% to pass` : `${best >= detail.final.mark ? "Passed" : "Not passed yet"} · ${detail.final.attempts.length} of ${detail.final.tries} tries`} />
      ) : detail.submitted ? (
        <Stat label="Left to do" value={total - done} note={total - done ? unitWord(detail.unit, total - done) : "Every open day is done"} />
      ) : (
        <Stat label={detail.unit === "module" ? "Tries to pass a module check" : `Checks to pass a ${detail.unit}`} value={tries === null ? "—" : tries} note={tries === null ? "None passed yet" : detail.unit === "module" ? "Average attempts until it passed" : "Average pushes until it passed"} />
      )}
    </dl>
  );
}

const SHADE = (n: number) => (n === 0 ? "bg-[#ecebea]" : n === 1 ? "bg-[#b9c8f3]" : n <= 3 ? "bg-[#6f8fe4]" : "bg-[#1f4fd1]");
const DOW = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

/** The last eight weeks, a square a day, darker the more they did. */
export function ActivityCalendar({ times, now }: { times: string[]; now: Date }) {
  const cal = activityCalendar(times, now);
  const streak = currentStreak(times, now);
  return (
    <section aria-labelledby="pd-activity" className="rounded-lg border border-line/30 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="pd-activity" className={H2}>Activity, last 8 weeks</h3>
        <p className="text-xs text-muted">Active on <strong className="text-ink tabular-nums">{cal.activeDays}</strong> of {cal.spanDays} days{streak > 1 && <> · <strong className="text-ink tabular-nums">{streak}</strong>-day streak</>}</p>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto">
        <div aria-hidden="true" className="grid shrink-0 grid-rows-[auto_repeat(7,0.875rem)] gap-1 pr-1 text-[10px] leading-[0.875rem] text-muted">
          <span className="h-3.5" />
          {DOW.map((d, i) => <span key={i}>{d}</span>)}
        </div>
        {cal.weeks.map((week, w) => {
          const firstOfMonth = week.find((d) => d.date.endsWith("-01")) ?? (w === 0 ? week[0] : null);
          return (
            <div key={week[0].date} className="grid shrink-0 grid-rows-[auto_repeat(7,0.875rem)] gap-1">
              <span aria-hidden="true" className="h-3.5 whitespace-nowrap text-[10px] leading-[0.875rem] text-muted">{firstOfMonth ? new Date(`${firstOfMonth.date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }) : ""}</span>
              {week.map((d) => (
                <span
                  key={d.date}
                  title={d.future ? undefined : `${new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}: ${d.count ? `${d.count} ${d.count === 1 ? "thing" : "things"} done` : "nothing"}`}
                  className={clsx("size-3.5 rounded-[3px]", d.future ? "bg-transparent" : SHADE(d.count), d.date === istDate(now) && "ring-1 ring-ink ring-offset-1")}
                />
              ))}
            </div>
          );
        })}
      </div>
      <p className="sr-only">Active on {cal.activeDays} of the last {cal.spanDays} days.</p>
      <div aria-hidden="true" className="mt-2 flex items-center justify-end gap-1 text-[10px] text-muted">Less{[0, 1, 2, 4].map((n) => <span key={n} className={clsx("size-2.5 rounded-[2px]", SHADE(n))} />)}More</div>
    </section>
  );
}

const STATE_ICON = (u: DetailUnit) =>
  u.state === "done" ? "bg-[#15803d] text-white" : u.state === "tried" ? "bg-[#fdf1e7] text-[#6b3300]" : "border border-line/50 text-muted";

/** System Design: module by module, each lesson with its score, tries and when it passed. */
export function LessonList({ detail }: { detail: PersonDetail }) {
  const groups = [...new Set(detail.units.map((u) => u.group ?? ""))];
  return (
    <section aria-labelledby="pd-lessons" className="flex flex-col gap-3">
      <h3 id="pd-lessons" className={H2}>{detail.unit === "module" ? "Module by module" : "Lesson by lesson"}</h3>
      {groups.map((g) => {
        const list = detail.units.filter((u) => (u.group ?? "") === g);
        const done = list.filter((u) => u.state === "done").length;
        return (
          <div key={g} className="overflow-hidden rounded-lg border border-line/30">
            <div className="flex items-center justify-between gap-3 bg-paper px-4 py-2.5">
              <h4 className="text-sm font-semibold">{g}</h4>
              <span className="text-xs tabular-nums text-muted">{done}/{list.length}</span>
            </div>
            <table className="w-full text-sm">
              <thead className="sr-only"><tr><th>{detail.unit === "module" ? "Module" : "Lesson"}</th><th>Best score</th><th>Tries</th><th>Passed</th></tr></thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id} className="border-t border-line/15">
                    <td className="py-2 pl-4 pr-2">
                      <span className="flex min-w-0 items-center gap-3">
                        <span aria-hidden="true" className={clsx("flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold", STATE_ICON(u))}>{u.state === "done" ? "✓" : u.no}</span>
                        <span className="truncate" title={u.title}>{u.title}</span>
                        <span className="sr-only">{u.state === "done" ? "passed" : u.state === "tried" ? "tried, not passed" : "not started"}</span>
                      </span>
                    </td>
                    <td className={clsx("w-14 px-2 text-right text-xs tabular-nums", u.state === "tried" ? "font-semibold text-[#6b3300]" : "text-muted")}>{u.score === null ? "—" : `${u.score}%`}</td>
                    <td className="w-16 px-2 text-right text-xs tabular-nums text-muted">{u.tries ? `${u.tries} ${u.tries === 1 ? "try" : "tries"}` : ""}</td>
                    <td className="w-24 whitespace-nowrap py-2 pl-2 pr-4 text-right text-xs tabular-nums text-muted">{u.doneAt ? dayText(u.doneAt) : u.lastAt ? <span className="text-[#6b3300]">Not passed</span> : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </section>
  );
}

function CheckItems({ check }: { check: DetailCheck }) {
  return (
    <ul className="flex flex-col gap-1">
      {check.items.map((i, n) => (
        <li key={`${i.path}-${i.label}-${n}`} className="flex gap-2 text-sm">
          <span aria-hidden="true" className={clsx("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold", i.passed ? "bg-[#15803d] text-white" : "bg-error text-white")}>{i.passed ? "✓" : "✕"}</span>
          <span className="min-w-0">
            <span className={i.passed ? "" : "font-semibold"}>{i.label}</span>
            <span className="sr-only">{i.passed ? ": passed" : ": missing"}</span>
            <span className="ml-1.5 font-mono text-[11px] text-muted">{i.path}</span>
            {!i.passed && i.detail && <span className="block text-xs text-muted">{i.detail}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

function CommitLink({ check }: { check: DetailCheck }) {
  const sha = check.commit.slice(0, 7);
  return check.commitUrl ? (
    <a href={check.commitUrl} target="_blank" rel="noreferrer" className="font-mono text-xs font-semibold text-[#1f4fd1] hover:underline">{sha}<span aria-hidden="true"> ↗</span><span className="sr-only"> (opens GitHub in a new tab)</span></a>
  ) : <span className="font-mono text-xs text-muted">{sha}</span>;
}

const DAY_BADGE = { done: { tone: "green", text: "Complete" }, tried: { tone: "amber", text: "Needs changes" }, todo: { tone: "grey", text: "Not started" } } as const;

/** AI Engineering: each day as a card with the latest check's list, then every earlier check. */
export function DayCards({ detail }: { detail: PersonDetail }) {
  return (
    <section aria-labelledby="pd-days" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="pd-days" className={H2}>Day by day</h3>
        {detail.repo ? (
          <a href={detail.repo.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f4fd1] hover:underline"><GitHubMark className="size-3.5 shrink-0 text-ink" />Repository: {detail.repo.name} ↗<span className="sr-only"> (opens GitHub in a new tab)</span></a>
        ) : <span className="inline-flex items-center gap-1 text-xs text-muted"><GitHubMark className="size-3.5 shrink-0" />No GitHub repository connected</span>}
      </div>
      {detail.units.map((u) => {
        const latest = u.checks[0];
        const earlier = u.checks.slice(1);
        const badge = u.state === "tried" && !latest ? { tone: "blue" as const, text: "Video watched" } : DAY_BADGE[u.state];
        return (
          <article key={u.id} className="overflow-hidden rounded-lg border border-line/30">
            <header className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-paper px-4 py-2.5">
              <h4 className="mr-auto text-sm font-semibold">Day {u.no} · {u.title}</h4>
              <Badge tone={badge.tone}>{badge.text}</Badge>
            </header>
            <dl className={clsx("grid gap-3 border-b border-line/15 px-4 py-3 text-xs", detail.videos === false ? "grid-cols-2" : "grid-cols-3")}>
              {detail.videos !== false && <div><dt className="text-muted">Video</dt><dd className="mt-0.5 font-semibold">{u.watchedAt ? dayText(u.watchedAt) : <span className="font-normal text-muted">Not watched (optional)</span>}</dd></div>}
              <div><dt className="text-muted">Checks</dt><dd className="mt-0.5 font-semibold tabular-nums">{u.tries || <span className="font-normal text-muted">None yet</span>}</dd></div>
              <div><dt className="text-muted">Completed</dt><dd className="mt-0.5 font-semibold">{u.doneAt ? stamp(u.doneAt) : <span className="font-normal text-muted">—</span>}</dd></div>
            </dl>
            {latest ? (
              <div className="flex flex-col gap-2 px-4 py-3">
                <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                  <span className={clsx("font-bold", latest.passed ? "text-[#14532d]" : "text-error")}>Latest check {latest.passed ? "passed" : "failed"}</span>
                  <span>· {stamp(latest.at)} · {latest.trigger === "push" ? "on push" : "checked by hand"} ·</span>
                  <CommitLink check={latest} />
                </p>
                <CheckItems check={latest} />
                {earlier.length > 0 && (
                  <details className="group mt-1">
                    <summary className="cursor-pointer text-xs font-semibold text-[#1f4fd1] hover:underline">Earlier checks ({earlier.length})</summary>
                    <ol className="mt-2 flex flex-col gap-3 border-l-2 border-line/30 pl-3">
                      {earlier.map((c) => (
                        <li key={`${c.commit}-${c.at}`} className="flex flex-col gap-1.5">
                          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                            <span className={clsx("font-bold", c.passed ? "text-[#14532d]" : "text-error")}>{c.passed ? "Passed" : "Failed"}</span>
                            <span>· {stamp(c.at)} ·</span>
                            <CommitLink check={c} />
                          </p>
                          {!c.passed && <CheckItems check={{ ...c, items: c.items.filter((i) => !i.passed) }} />}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            ) : (
              <p className="px-4 py-3 text-xs text-muted">Nothing pushed for this day yet.</p>
            )}
          </article>
        );
      })}
    </section>
  );
}

/** The Claude bootcamp: each open day, and when its work was submitted. */
export function SubmittedDays({ detail }: { detail: PersonDetail }) {
  return (
    <section aria-labelledby="pd-days" className="flex flex-col gap-3">
      <h3 id="pd-days" className={H2}>Day by day</h3>
      <ol className="overflow-hidden rounded-lg border border-line/30">
        {detail.units.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line/15 px-4 py-2.5 text-sm last:border-0">
            <span className="mr-auto font-semibold">Day {u.no} · {u.title}</span>
            {u.doneAt ? <span className="text-xs text-muted">Submitted {stamp(u.doneAt)}</span> : null}
            <Badge tone={u.doneAt ? "green" : "grey"}>{u.doneAt ? "Complete" : "Not submitted"}</Badge>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** System Design's final: every try against the pass mark. */
export function FinalTries({ detail }: { detail: PersonDetail }) {
  const f = detail.final;
  if (!f) return null;
  return (
    <section aria-labelledby="pd-final" className="rounded-lg border border-line/30 p-4">
      <h3 id="pd-final" className={H2}>Final assessment</h3>
      {f.attempts.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Not taken yet. {f.mark}% to pass, {f.tries} tries.</p>
      ) : (
        <ol className="mt-3 flex flex-col gap-2">
          {f.attempts.map((a) => (
            <li key={a.no} className="grid grid-cols-[4rem_minmax(0,1fr)_3rem] items-center gap-3 text-sm">
              <span className="text-xs text-muted">Try {a.no}</span>
              <span className="relative h-2.5 rounded-full bg-[#e8e6e5]" aria-hidden="true">
                <span className={clsx("block h-full rounded-full", a.score >= f.mark ? "bg-[#15803d]" : "bg-[#d97706]")} style={{ width: `${a.score}%` }} />
                <span className="absolute -top-1 h-4.5 w-0.5 bg-ink" style={{ left: `${f.mark}%` }} title={`${f.mark}% to pass`} />
              </span>
              <span className={clsx("text-right font-semibold tabular-nums", a.score >= f.mark && "text-[#14532d]")}>{a.score}%</span>
              <span className="col-start-2 -mt-1 text-xs text-muted">{stamp(a.at)} · {a.score >= f.mark ? "Passed" : "Not passed"}</span>
            </li>
          ))}
        </ol>
      )}
      {f.attempts.length > 0 && <p className="mt-2 text-xs text-muted">The black line is the {f.mark}% pass mark.</p>}
    </section>
  );
}

const TONE_DOT = { good: "bg-[#15803d]", bad: "bg-error", neutral: "bg-line" } as const;

/** Every dated thing, newest first: the first 12, then all on request. */
export function Timeline({ detail }: { detail: PersonDetail }) {
  const [all, setAll] = useState(false);
  const shown = all ? detail.events : detail.events.slice(0, 12);
  return (
    <section aria-labelledby="pd-timeline" className="rounded-lg border border-line/30 p-4">
      <h3 id="pd-timeline" className={H2}>Timeline</h3>
      {detail.events.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Nothing yet.</p>
      ) : (
        <ol className="mt-3">
          {shown.map((e, i) => (
            <li key={`${e.at}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
              {i < shown.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-4 h-full w-px bg-line/40" />}
              <span aria-hidden="true" className={clsx("relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-white", TONE_DOT[e.tone])} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{e.text}</span>
                {e.sub && <span className="block break-words text-xs text-muted">{e.sub}</span>}
              </span>
              <time dateTime={e.at} className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted">{stamp(e.at)}</time>
            </li>
          ))}
        </ol>
      )}
      {detail.events.length > 12 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-3 text-xs font-semibold text-[#1f4fd1] hover:underline">{all ? "Show fewer" : `Show all ${detail.events.length}`}</button>
      )}
    </section>
  );
}

/** While the record loads. */
export function DetailSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-4">
      <div className="h-24 rounded-lg bg-paper" />
      <div className="h-36 rounded-lg bg-paper" />
      <div className="h-64 rounded-lg bg-paper" />
    </div>
  );
}
