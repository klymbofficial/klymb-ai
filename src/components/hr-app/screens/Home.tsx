"use client";

import clsx from "clsx";
import { useState } from "react";
import { fmt } from "@/lib/course-app";
import { Icon } from "@/components/course-app/icons";
import { Bar, LessonMark, parallax, stagger } from "@/components/course-app/ui";
import type { App } from "../HrApp";
import { groupsOf, heroDay, longDate, paceLine, percent, quizOf, videoMinutes, videosOf, type DayRow, type Group } from "../model";
import { partKey, readSpot } from "../spots";
import { Score, TestRow } from "./Player";

const unitOf = (app: App) => app.course.unit ?? "Day";

/** A day row's trailing note: its length, score, when it opens, or "Soon". */
function RowMeta({ r, unit }: { r: DayRow; unit: string }) {
  const s = r.state.state;
  return (
    <span className="flex items-center gap-1 text-xs text-sd-n-700">
      {s === "soon" ? "Soon" : s === "tomorrow" ? `Opens ${longDate(r.state.state === "tomorrow" ? r.state.on : "")}` : s === "locked" ? `After ${unit} ${r.day - 1}` : `${r.mod?.minutes ?? ""} min`}
      <Score r={r} />
    </span>
  );
}

/** The course's modules, as System Design's syllabus folds them: the one being done now is open. */
function Modules({ app, groups, hero }: { app: App; groups: Group[]; hero: DayRow }) {
  const unit = unitOf(app);
  const [open, setOpen] = useState(() => groups.find((g) => g.rows.includes(hero))?.n ?? 1);
  return (
    <div className="border-t-2 border-sd-divider">
      {groups.map((g, gi) => {
        const on = open === g.n;
        const complete = g.done === g.rows.length;
        return (
          <div key={g.n} className="sd-a-in border-b border-sd-divider" style={stagger(gi, 40, 120)}>
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(on ? 0 : g.n)}
              className="grid w-full cursor-pointer grid-cols-[40px_1fr_auto_20px] items-center gap-2.5 py-3.5 text-left lg:grid-cols-[56px_1fr_auto_20px] lg:gap-3.5 xl:grid-cols-[56px_1fr_140px_auto_20px] lg:py-4 lg:hover:bg-sd-ink/4"
            >
              <span className={clsx("text-[22px] font-extrabold lg:text-[28px]", g.done ? "text-sd-accent" : "text-sd-n-500")}>{String(g.label).padStart(2, "0")}</span>
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] leading-[1.2] font-extrabold lg:text-[17px]">{g.title}</span>
                {/* The days it holds go on the small line: beside a long title they left too little room on a laptop. */}
                <span className="text-xs text-sd-n-700">{g.rows.length === 1 ? `${unit} ${g.rows[0].day}` : `${unit}s ${g.rows[0].day}–${g.rows[g.rows.length - 1].day}`} · {g.minutes} min{g.assessment ? " · assessment" : ""}</span>
              </span>
              <Bar value={(g.done / g.rows.length) * 100} grow className="hidden h-1.5 xl:block" style={stagger(gi, 40, 120)} />
              <span className={clsx("flex items-center gap-1 text-xs font-semibold lg:min-w-12 lg:text-[13px]", complete ? "text-sd-ink" : g.done ? "text-sd-accent-700" : "text-sd-n-600")}>
                {complete && <Icon name="check" size={16} />}{complete ? "Done" : `${g.done}/${g.rows.length}`}
              </span>
              <span className="flex text-sd-n-600"><Icon name={on ? "chevU" : "chevD"} size={16} /></span>
            </button>
            {on && (
              <div className="sd-a-in-fast flex flex-col pb-3 pl-[50px] lg:grid lg:grid-cols-3 lg:gap-2 lg:pb-4 lg:pl-[70px]">
                {g.rows.map((r) => {
                  const can = r.state.state === "open" && !!r.mod;
                  const cur = r === hero;
                  return (
                    <button
                      key={r.n}
                      type="button"
                      disabled={!can}
                      onClick={() => app.go("player", { cur: r.n - 1, ptab: "lessons" })}
                      className={clsx(
                        "grid min-h-11 grid-cols-[24px_1fr_auto] items-center gap-2.5 rounded-lg px-2 py-[9px] text-left text-sm",
                        "lg:min-h-24 lg:grid-cols-[auto_1fr] lg:grid-rows-[auto_1fr] lg:items-start lg:p-3 lg:outline lg:-outline-offset-1 lg:outline-sd-divider",
                        can ? "cursor-pointer hover:bg-sd-accent-100" : "cursor-default",
                        cur ? "bg-sd-accent-100" : "bg-transparent",
                      )}
                    >
                      <LessonMark done={r.done} cur={cur && !r.done} locked={!can} />
                      <span className={clsx("lg:order-3 lg:col-span-2 lg:leading-[1.3]", cur && "font-extrabold", !can && "opacity-45")}>{r.title}</span>
                      <span className="flex items-center gap-1 text-xs text-sd-n-700 lg:order-2 lg:justify-self-end">{r.mod ? `${videoMinutes(r.mod) || r.mod.minutes} min` : "Soon"}<Score r={r} /></span>
                    </button>
                  );
                })}
                {g.assessment && <TestRow app={app} g={g} className="min-h-11 rounded-lg lg:col-span-3 lg:min-h-0 lg:p-3 lg:outline lg:-outline-offset-1 lg:outline-sd-divider" />}
              </div>
            )}
          </div>
        );
      })}
    </div>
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
  const minutes = hero.mod ? videoMinutes(hero.mod) : 0;
  // The app draws only in the browser, so what this browser kept can be read here: the part left half-watched.
  const [spot] = useState(() => {
    const mod = hero.mod;
    if (!mod) return null;
    for (const [k, v] of videosOf(mod).entries()) {
      const s = readSpot(app.course.slug, app.user.email, partKey(mod.slug, k, v.file));
      if (s) return s;
    }
    return null;
  });
  const verb = `${hero.done ? "Revisit" : spot || app.progress.quiz[hero.mod?.slug ?? ""] ? "Continue" : "Start"} ${unit} ${hero.day}`;
  const pace = paceLine(rows, unit);
  const scored = rows.filter((r) => r.score);
  const average = scored.length ? Math.round(scored.reduce((sum, r) => sum + percent(r.score!), 0) / scored.length) : null;
  const groups = groupsOf(app.course, rows, app.progress);
  const group = groups.find((g) => g.rows.includes(hero));
  const gate = app.course.modules[0] ? quizOf(app.course.modules[0]) : null;

  return (
    <div className="sd-a-screen flex w-full max-w-[1120px] flex-col gap-[22px] px-5 pt-2 pb-7 lg:gap-7 lg:px-0 lg:pt-0 lg:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:border-b-2 lg:border-sd-divider lg:pb-4">
        <h2 className="m-0 text-[30px] leading-[1.05] tracking-[-0.02em] lg:text-[42px] lg:tracking-[-0.03em]">{app.course.appHome?.name ?? app.course.title}</h2>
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
          <span className="text-xs font-extrabold tracking-[0.12em] text-sd-accent-400 uppercase">{unit} {hero.day} {group ? `· Module ${String(group.label).padStart(2, "0")}` : `of ${total}`}{minutes ? ` · ${minutes} min video` : ""}</span>
          <span className="sd-near max-w-[760px] text-[40px] leading-[.98] font-extrabold tracking-[-0.035em] text-balance lg:text-[64px]">{hero.title}</span>
        </div>
        <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex justify-between gap-3 text-[13px] text-sd-n-300">
              <span className="min-w-0 truncate">{hero.mod?.summary}</span>
              {minutes > 0 && <span className="flex-none font-bold whitespace-nowrap text-sd-bg">{spot ? `${fmt(spot.t)} / ${fmt(spot.d)}` : `${minutes} min`}</span>}
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-white/18">
              <div className="h-full rounded-full bg-sd-accent-400 transition-[width] duration-600" style={{ width: `${spot ? Math.min(100, (spot.t / spot.d) * 100) : hero.done ? 100 : 0}%` }} />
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
          <h3 id="hr-syllabus" className="sd-h6 mb-2">{total} {unit.toLowerCase()}s · {groups.length ? `${groups.length} modules` : "one a day"}</h3>
          {groups.length > 0 ? <Modules app={app} groups={groups} hero={hero} /> : <div className="flex flex-col border-t-2 border-sd-divider">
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
                  <span className={clsx("text-[20px] font-extrabold lg:text-[24px]", r.done || cur ? "text-sd-accent" : "text-sd-n-500")}>{String(r.day).padStart(2, "0")}</span>
                  <LessonMark done={r.done} cur={cur && !r.done} locked={!open} />
                  <span className={clsx("text-[15px] leading-[1.25]", cur && "font-extrabold", !open && "opacity-50")}>{r.title}</span>
                  <RowMeta r={r} unit={unit} />
                </button>
              );
            })}
          </div>}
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
            {average === null ? <span className="flex text-sd-n-600"><Icon name="chevR" size={16} /></span> : <span className="sd-tag sd-tag-neutral rounded-md">{average}% avg</span>}
          </button>
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-sd-divider p-3.5">
            <span className="flex size-11 flex-none items-center justify-center rounded-[10px] bg-sd-ink/6 text-sd-n-600"><Icon name="award" size={20} /></span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[11px] font-extrabold tracking-[0.12em] text-sd-accent uppercase">{app.course.appHome?.tag ?? "Free course"}</span>
              <span className="text-[15px] leading-[1.25] font-extrabold">{app.course.appHome?.level ?? app.course.level}</span>
              <span className="text-xs text-sd-n-700">{app.course.appHome?.note ?? "Every example is fictional."}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
