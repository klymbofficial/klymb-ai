"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ADVANCED_LANGUAGE, ADVANCED_MODULES, ADVANCED_TITLE } from "@/data/system-design/advanced";
import type { AdvancedLessonView } from "@/lib/advanced-course";
import { PASS_MARK, pad } from "@/lib/course-app";
import { Icon } from "../icons";
import { Bar, Duration, LessonMark, parallax, stagger } from "../ui";
import { coursePct } from "./AdvancedShell";

/** A row's trailing info, in the shape Essentials' own rows use. */
export const durationOf = (l: AdvancedLessonView) => ({ soon: false, dur: `${l.minutes} min`, practice: l.done && l.parts < l.of, score: l.score, failed: l.score !== undefined && !l.done });

export const modulesOf = (lessons: AdvancedLessonView[]) => ADVANCED_MODULES.map((m, mi) => {
  const mine = lessons.filter((l) => l.module === mi);
  return { mi, title: m.title, lessons: mine, n: mine.filter((l) => l.done).length, minutes: mine.reduce((n, l) => n + l.minutes, 0) };
});

/** The lesson to do now: the first one started but not passed, else the first not passed, else the first. */
export const nextLesson = (lessons: AdvancedLessonView[]) => lessons.find((l) => !l.done && l.parts > 0) ?? lessons.find((l) => !l.done) ?? lessons[0];

/** The course page, laid out as Essentials' is. `gate`: this viewer can't open the lessons, and this says why. */
export function AdvancedHome({ lessons, unread, gate }: { lessons: AdvancedLessonView[]; /** Their progress couldn't be read. */ unread: boolean; gate?: ReactNode }) {
  const hero = nextLesson(lessons);
  const [openMod, setOpenMod] = useState(gate ? 0 : hero.module);
  const done = lessons.filter((l) => l.done).length;
  const pct = coursePct(lessons);
  const scored = lessons.filter((l) => l.score !== undefined);
  const avg = scored.length ? `${Math.round(scored.reduce((n, l) => n + l.score!, 0) / scored.length)}%` : "—";
  const parts = lessons.reduce((n, l) => n + l.parts, 0);
  const allParts = lessons.reduce((n, l) => n + l.of, 0);
  const verb = `${hero.done ? "Revisit" : hero.parts ? "Continue" : "Start"} lesson ${hero.id}`;
  const card = "flex min-h-14 items-center gap-3 rounded-lg bg-sd-surface p-3.5 text-left no-underline";

  return (
    <div className="sd-a-screen flex w-full max-w-[1120px] flex-col gap-[22px] px-5 pt-2 pb-7 lg:gap-7 lg:p-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:border-b-2 lg:border-sd-divider lg:pb-4">
        <h1 className="m-0 text-[30px] leading-[1.05] tracking-[-0.02em] lg:text-[42px] lg:tracking-[-0.03em]">{ADVANCED_TITLE}</h1>
        {!gate && <span className="text-[13px] font-semibold text-sd-n-700 lg:text-sm">{done} of {lessons.length} lessons · {pct}%</span>}
      </div>

      {unread && <p role="alert" className="m-0 rounded-xl border-2 border-sd-accent bg-sd-accent-100 px-4 py-3.5 text-sm font-semibold">Your progress couldn’t be loaded. Reload the page to see it.</p>}
      {gate ?? (
        <>
          <div className="sd-a-in flex flex-col gap-1 rounded-xl border-2 border-sd-divider px-4 py-3.5" style={{ animationDuration: ".5s", animationDelay: "40ms" }}>
            <span className="text-[17px] font-extrabold tracking-[-0.01em]">Learn at your own pace.</span>
            <span className="text-sm text-pretty text-sd-n-800">Every lesson is open. Take them in any order. {ADVANCED_LANGUAGE}</span>
          </div>

          <Link
            href={hero.href}
            {...parallax}
            aria-label={`${verb}: ${hero.title}`}
            className="sd-grid sd-a-in relative flex min-h-[300px] w-full flex-col justify-between gap-7 overflow-hidden rounded-2xl p-[22px] text-sd-bg no-underline lg:min-h-[340px] lg:p-10"
            style={{ animationDuration: ".6s", animationDelay: "50ms" }}
          >
            <div className="sd-mid flex flex-col gap-3.5">
              <span className="text-xs font-extrabold tracking-[0.12em] text-sd-accent-400 uppercase">Lesson {hero.id} · Module {pad(hero.module + 1)} · {hero.minutes} min</span>
              <span className="sd-near max-w-[760px] text-[40px] leading-[.98] font-extrabold tracking-[-0.035em] text-balance lg:text-[64px]">{hero.title}</span>
            </div>
            <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex justify-between gap-3 text-[13px] text-sd-n-300">
                  <span className="min-w-0 truncate">{ADVANCED_MODULES[hero.module].title}</span>
                  <span className="flex-none font-bold whitespace-nowrap text-sd-bg">{hero.parts} / {hero.of} practice parts</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/18"><div className="h-full rounded-full bg-sd-accent-400" style={{ width: `${(hero.parts / hero.of) * 100}%` }} /></div>
              </div>
              <span className="flex h-[52px] w-full flex-none items-center justify-between gap-4 rounded-[10px] bg-sd-accent-400 px-[18px] text-base font-extrabold text-sd-ink lg:w-[240px]">{verb}<Icon name="play" size={20} /></span>
            </div>
          </Link>
        </>
      )}

      <div className={clsx("flex flex-col gap-[18px] border-t-2 border-sd-divider pt-5 lg:pt-6", !gate && "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10")}>
        <section aria-labelledby="adv-syllabus" className="order-2 lg:order-none">
          <h2 id="adv-syllabus" className="sd-h6 mb-2">{lessons.length} lessons · {ADVANCED_MODULES.length} modules</h2>
          <div className="border-t-2 border-sd-divider">
            {modulesOf(lessons).map((m) => {
              const open = openMod === m.mi;
              const complete = m.n === m.lessons.length;
              return (
                <div key={m.mi} className="sd-a-in border-b border-sd-divider" style={stagger(m.mi, 40, 120)}>
                  <button type="button" aria-expanded={open} onClick={() => setOpenMod(open ? -1 : m.mi)} className="grid w-full cursor-pointer grid-cols-[40px_1fr_auto_20px] items-center gap-2.5 py-3.5 text-left lg:grid-cols-[56px_1fr_140px_auto_20px] lg:gap-3.5 lg:py-4 lg:hover:bg-sd-ink/4">
                    <span className={clsx("text-[22px] font-extrabold lg:text-[28px]", m.n ? "text-sd-accent" : "text-sd-n-500")}>{pad(m.mi + 1)}</span>
                    <span className="flex min-w-0 flex-col"><span className="text-[15px] leading-[1.2] font-extrabold lg:text-[17px]">{m.title}</span><span className="text-xs text-sd-n-700">{m.lessons.length} {m.lessons.length === 1 ? "lesson" : "lessons"} · {m.minutes} min</span></span>
                    <Bar value={(m.n / m.lessons.length) * 100} grow className="hidden h-1.5 lg:block" style={stagger(m.mi, 40, 120)} />
                    <span className={clsx("flex items-center gap-1 text-xs font-semibold lg:min-w-12 lg:text-[13px]", complete ? "text-sd-ink" : m.n ? "text-sd-accent-700" : "text-sd-n-600")}>{complete && <Icon name="check" size={16} />}{complete ? "Done" : `${m.n}/${m.lessons.length}`}</span>
                    <span className="flex text-sd-n-600"><Icon name={open ? "chevU" : "chevD"} size={16} /></span>
                  </button>
                  {open && (
                    <div className="sd-a-in-fast flex flex-col pb-3 pl-[50px] lg:grid lg:grid-cols-3 lg:gap-2 lg:pb-4 lg:pl-[70px]">
                      {m.lessons.map((l) => {
                        const cur = !gate && l.id === hero.id;
                        const row = clsx(
                          "grid min-h-11 grid-cols-[24px_1fr_auto] items-center gap-2.5 rounded-lg px-2 py-[9px] text-sm no-underline",
                          "lg:min-h-24 lg:grid-cols-[auto_1fr] lg:grid-rows-[auto_1fr] lg:items-start lg:p-3 lg:outline lg:-outline-offset-1 lg:outline-sd-divider",
                          cur && "bg-sd-accent-100",
                        );
                        const inside = (
                          <>
                            <LessonMark done={l.done} cur={cur} locked={!!gate} />
                            <span className={clsx("lg:order-3 lg:col-span-2 lg:leading-[1.3]", cur && "font-extrabold", gate && "opacity-60")}>{l.id} · {l.title}</span>
                            <span className="lg:order-2 lg:justify-self-end"><Duration v={durationOf(l)} /></span>
                          </>
                        );
                        return gate ? <div key={l.id} className={row}>{inside}</div> : <Link key={l.id} prefetch={false} href={l.href} className={`${row} hover:bg-sd-accent-100`}>{inside}</Link>;
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {!gate && (
          <div className="order-1 flex flex-col gap-3 lg:order-none">
            <div className="flex flex-col gap-1.5 lg:border-b-2 lg:border-sd-divider lg:pb-4">
              <span className="hidden text-[56px] leading-[0.9] font-extrabold tracking-[-0.04em] lg:block">{pct}%</span>
              <span className="text-[13px]">{done} of {lessons.length} lessons</span>
              <Bar value={pct} grow className="h-1.5" style={{ animationDelay: "150ms", animationDuration: ".9s" }} />
            </div>
            <Link href={hero.href} className={`${card} hover:bg-sd-n-300`}>
              <span className="flex size-9 flex-none items-center justify-center rounded-lg bg-sd-ink text-sd-bg"><Icon name="target" /></span>
              <span className="flex flex-1 flex-col"><span className="text-[15px] font-extrabold">Lesson quizzes</span><span className="text-xs text-sd-n-700">{done} passed · {Math.round(PASS_MARK * 100)}% to pass</span></span>
              <span className="sd-tag sd-tag-neutral rounded-md">{avg} avg</span>
            </Link>
            <div className={card}>
              <span className="flex size-9 flex-none items-center justify-center rounded-lg bg-sd-accent text-sd-bg"><Icon name="trending" /></span>
              <span className="flex flex-1 flex-col"><span className="text-[15px] font-extrabold">Practice</span><span className="text-xs text-sd-n-700">{parts} of {allParts} parts done</span></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
