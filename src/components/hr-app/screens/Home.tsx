"use client";

import clsx from "clsx";
import { Icon } from "@/components/course-app/icons";
import { Bar, LessonMark, parallax, stagger } from "@/components/course-app/ui";
import type { App } from "../HrApp";
import { heroDay, longDate, paceLine, quizOf, videoOf, type DayRow } from "../model";

const unitOf = (app: App) => app.course.unit ?? "Day";

/** A day row's trailing note: its length, score, when it opens, or "Soon". */
function RowMeta({ r, unit }: { r: DayRow; unit: string }) {
  const s = r.state.state;
  return (
    <span className="flex items-center gap-1 text-xs text-sd-n-700">
      {s === "soon" ? "Soon" : s === "tomorrow" ? `Opens ${longDate(r.state.state === "tomorrow" ? r.state.on : "")}` : s === "locked" ? `After ${unit} ${r.n - 1}` : `${r.mod?.minutes ?? ""} min`}
      {r.score && <span className={clsx("rounded-md px-1.5 py-px font-bold", r.done ? "bg-sd-n-300 text-sd-ink" : "bg-sd-accent-100 text-sd-accent-700")}>{r.score.score}/{r.score.total}</span>}
    </span>
  );
}

/**
 * The course, and where it opens: today's day (one tap into it), where the
 * learner stands, then every day of the course. As System Design's Course screen.
 */
export function Home({ app }: { app: App }) {
  const unit = unitOf(app);
  const rows = app.rows;
  const total = rows.length;
  const doneCount = rows.filter((r) => r.done).length;
  const pct = Math.round((doneCount / total) * 100);
  const hero = heroDay(rows);
  const heroIdx = hero.n - 1;
  const video = hero.mod ? videoOf(hero.mod) : null;
  const verb = `${hero.done ? "Revisit" : app.progress.quiz[hero.mod?.slug ?? ""] ? "Continue" : "Start"} ${unit} ${hero.n}`;
  const pace = paceLine(rows, unit);
  const scored = rows.filter((r) => r.score);
  const gate = app.course.modules[0] ? quizOf(app.course.modules[0]) : null;

  return (
    <div className="sd-a-screen flex w-full max-w-[1120px] flex-col gap-[22px] px-5 pt-2 pb-7 lg:gap-7 lg:px-0 lg:pt-0 lg:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:border-b-2 lg:border-sd-divider lg:pb-4">
        <h2 className="m-0 text-[30px] leading-[1.05] tracking-[-0.02em] lg:text-[42px] lg:tracking-[-0.03em]">AI for HR</h2>
        <span className="text-[13px] font-semibold text-sd-n-700 lg:text-sm">{doneCount} of {total} {unit.toLowerCase()}s · {pct}%</span>
      </div>

      <div role="status" className="sd-a-in flex flex-col gap-1 rounded-xl border-2 border-sd-divider px-4 py-3.5" style={{ animationDuration: ".5s", animationDelay: "40ms" }}>
        <span className="text-[17px] font-extrabold tracking-[-0.01em]">{pace.title}</span>
        <span className="text-sm text-pretty text-sd-n-800">{pace.body}</span>
      </div>

      <button
        type="button"
        onClick={() => app.go("player", { cur: heroIdx, ptab: "lessons" })}
        {...parallax}
        aria-label={`${verb}: ${hero.title}`}
        className="sd-grid sd-a-in relative flex min-h-[300px] w-full cursor-pointer flex-col justify-between gap-7 overflow-hidden rounded-2xl p-[22px] text-left text-sd-bg lg:min-h-[340px] lg:p-10"
        style={{ animationDuration: ".6s", animationDelay: "50ms" }}
      >
        <div className="sd-mid flex flex-col gap-3.5">
          <span className="text-xs font-extrabold tracking-[0.12em] text-sd-accent-400 uppercase">{unit} {hero.n} of {total}{video ? ` · ${video.minutes} min video` : ""}</span>
          <span className="sd-near max-w-[760px] text-[40px] leading-[.98] font-extrabold tracking-[-0.035em] text-balance lg:text-[64px]">{hero.title}</span>
        </div>
        <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex justify-between gap-3 text-[13px] text-sd-n-300">
              <span className="min-w-0 truncate">{hero.mod?.summary}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-white/18">
              <div className="h-full rounded-full bg-sd-accent-400 transition-[width] duration-600" style={{ width: hero.done ? "100%" : "0%" }} />
            </div>
          </div>
          <span className="flex h-[52px] w-full flex-none items-center justify-between gap-4 rounded-[10px] bg-sd-accent-400 px-[18px] text-base font-extrabold text-sd-ink lg:w-[240px]">
            {verb}
            <span className="flex"><Icon name="play" size={20} /></span>
          </span>
        </div>
      </button>

      <div className="flex flex-col gap-[18px] border-t-2 border-sd-divider pt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10 lg:pt-6">
        <section aria-labelledby="hr-syllabus" className="order-2 lg:order-none">
          <h3 id="hr-syllabus" className="sd-h6 mb-2">{total} {unit.toLowerCase()}s · one a day</h3>
          <div className="flex flex-col border-t-2 border-sd-divider">
            {rows.map((r, i) => {
              const open = r.state.state === "open" && !!r.mod;
              const cur = r === hero;
              return (
                <button
                  key={r.n}
                  type="button"
                  disabled={!open}
                  onClick={() => app.go("player", { cur: r.n - 1, ptab: "lessons" })}
                  className={clsx("sd-a-in grid min-h-14 grid-cols-[40px_24px_1fr_auto] items-center gap-2.5 border-b border-sd-divider px-1 py-3 text-left lg:grid-cols-[56px_24px_1fr_auto] lg:gap-3.5", open ? "cursor-pointer hover:bg-sd-accent-100" : "cursor-default", cur && "bg-sd-accent-100")}
                  style={stagger(i, 30, 100)}
                >
                  <span className={clsx("text-[20px] font-extrabold lg:text-[24px]", r.done || cur ? "text-sd-accent" : "text-sd-n-500")}>{String(r.n).padStart(2, "0")}</span>
                  <LessonMark done={r.done} cur={cur && !r.done} locked={!open} />
                  <span className={clsx("text-[15px] leading-[1.25]", cur && "font-extrabold", !open && "opacity-50")}>{r.title}</span>
                  <RowMeta r={r} unit={unit} />
                </button>
              );
            })}
          </div>
        </section>

        <div className="order-1 flex flex-col gap-3 lg:order-none">
          <div className="flex flex-col gap-1.5 lg:border-b-2 lg:border-sd-divider lg:pb-4">
            <span className="hidden text-[56px] leading-[0.9] font-extrabold tracking-[-0.04em] lg:block">{pct}%</span>
            <span className="text-[13px]">{doneCount} of {total} {unit.toLowerCase()}s</span>
            <Bar value={pct} grow className="h-1.5" style={{ animationDelay: "150ms", animationDuration: ".9s" }} />
          </div>
          <button type="button" onClick={() => app.go("progress")} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg bg-sd-surface p-3.5 text-left hover:bg-sd-n-300">
            <span className="flex size-9 flex-none items-center justify-center rounded-lg bg-sd-ink text-sd-bg"><Icon name="target" /></span>
            <span className="flex flex-1 flex-col">
              <span className="text-[15px] font-extrabold">{unit} quizzes</span>
              <span className="text-xs text-sd-n-700">{scored.filter((r) => r.done).length} passed{gate?.passMark ? ` · ${gate.passMark} of ${gate.questions.length} to pass` : ""}</span>
            </span>
            <span className="flex text-sd-n-600"><Icon name="chevR" size={16} /></span>
          </button>
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-sd-divider p-3.5">
            <span className="flex size-11 flex-none items-center justify-center rounded-[10px] bg-sd-ink/6 text-sd-n-600"><Icon name="award" size={20} /></span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[11px] font-extrabold tracking-[0.12em] text-sd-accent uppercase">Free course</span>
              <span className="text-[15px] leading-[1.25] font-extrabold">Beginner · no technical background</span>
              <span className="text-xs text-sd-n-700">Every example is fictional.</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** How far the learner is: days done, the streak, each day's quiz, and their promises. */
export function ProgressScreen({ app }: { app: App }) {
  const unit = unitOf(app);
  const rows = app.rows;
  const doneCount = rows.filter((r) => r.done).length;
  const pct = Math.round((doneCount / rows.length) * 100);
  const pace = paceLine(rows, unit);
  return (
    <div className="sd-a-screen flex w-full max-w-[1120px] flex-col gap-[22px] px-5 pt-2 pb-7 lg:gap-7 lg:px-0 lg:pt-0 lg:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:border-b-2 lg:border-sd-divider lg:pb-4">
        <h2 className="m-0 text-[30px] leading-[1.05] tracking-[-0.02em] lg:text-[42px] lg:tracking-[-0.03em]">Progress</h2>
        <span className="text-[13px] font-semibold text-sd-n-700 lg:text-sm">{pace.title}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="sd-a-in flex flex-col gap-1 rounded-xl bg-sd-accent p-4 text-sd-bg">
          <span className="flex items-start justify-between"><span className="text-[48px] leading-[0.9] font-extrabold tracking-[-0.04em]">{app.streak.current}</span><Icon name="flame" /></span>
          <span className="text-sm font-extrabold">{app.streak.current === 1 ? "day streak" : "days streak"}</span>
          <span className="text-xs text-sd-accent-100">{app.streak.today ? "Today's day is done." : "Do today's day to keep it going."}</span>
        </div>
        <div className="sd-a-in flex flex-col gap-1 rounded-xl border-2 border-sd-divider p-4" style={{ animationDelay: "60ms" }}>
          <span className="text-[48px] leading-[0.9] font-extrabold tracking-[-0.04em]">{pct}%</span>
          <span className="text-sm font-extrabold">{doneCount} of {rows.length} {unit.toLowerCase()}s</span>
          <Bar value={pct} grow className="mt-1 h-1.5" />
        </div>
        {app.signed && (
          <div className="sd-a-in col-span-2 flex flex-col gap-1 rounded-xl border-2 border-dashed border-sd-divider p-4 lg:col-span-1" style={{ animationDelay: "120ms" }}>
            <span className="sd-kicker text-sd-accent-700">Your promises</span>
            <span className="text-lg font-extrabold italic">{app.signed.name}</span>
            <span className="text-xs text-sd-n-700">Learn honestly · one day at a time · signed {new Date(`${app.signed.date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}</span>
          </div>
        )}
      </div>

      <section aria-labelledby="hr-quizzes">
        <h3 id="hr-quizzes" className="sd-h6 mb-2">{unit} by {unit.toLowerCase()}</h3>
        <div className="flex flex-col border-t-2 border-sd-divider">
          {rows.map((r) => (
            <div key={r.n} className="grid min-h-12 grid-cols-[40px_1fr_auto] items-center gap-2.5 border-b border-sd-divider py-2.5 lg:grid-cols-[56px_1fr_200px_auto]">
              <span className={clsx("text-[18px] font-extrabold", r.done ? "text-sd-accent" : "text-sd-n-500")}>{String(r.n).padStart(2, "0")}</span>
              <span className={clsx("text-sm leading-[1.25]", r.state.state !== "open" && !r.done && "opacity-50")}>{r.title}</span>
              <Bar value={r.score ? (r.score.score / r.score.total) * 100 : 0} className="hidden h-1.5 lg:block" fillClass={r.done ? "bg-sd-accent" : "bg-sd-n-500"} />
              <span className={clsx("flex items-center gap-1 text-xs font-semibold", r.done ? "text-sd-ink" : "text-sd-n-600")}>
                {r.done && <Icon name="check" size={14} />}
                {r.done ? `Passed · ${r.score?.score}/${r.score?.total}` : r.score ? `Best ${r.score.score}/${r.score.total}` : r.state.state === "soon" ? "Coming soon" : "Not started"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
