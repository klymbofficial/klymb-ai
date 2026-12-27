"use client";

import "@/components/course/course.css";
import "../hr-app.css";
import clsx from "clsx";
import { useEffect, useRef } from "react";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import { BlockRenderer } from "@/components/course/block-renderer";
import { CourseProgressProvider } from "@/components/course/course-progress";
import { Icon } from "@/components/course-app/icons";
import { BackButton, LessonMark } from "@/components/course-app/ui";
import type { CourseModule } from "@/data/courses/types";
import type { App } from "../HrApp";
import { groupsOf, notesOf, percent, quizOf, videoOf, type DayRow, type PlayerTab } from "../model";
import { readSpot, saveSpot } from "../spots";
import { AssessmentHeader, QuizIntro } from "./Quiz";

/** Back, and where this is: "Day 4 · Question the first answer". */
export function DayHeader({ app, mod, onBack }: { app: App; mod: CourseModule; onBack: () => void }) {
  const group = app.course.groups?.find((g) => mod.number >= g.from && mod.number <= g.to);
  return (
    <div className="flex items-center gap-2 px-3 pt-1 pb-2.5 lg:p-0">
      <BackButton onClick={onBack} />
      <span className="min-w-0 flex-1 truncate text-xs font-semibold tracking-[0.08em] uppercase">{app.course.unit ?? "Day"} {mod.number} · {group?.title ?? app.course.title}</span>
    </div>
  );
}

/** The day's video in System Design's own player, carrying on from where it was left. The quiz follows when it ends. */
function DayVideo({ app, mod }: { app: App; mod: CourseModule }) {
  const video = videoOf(mod)!;
  const course = app.course.slug;
  const email = app.user.email;
  const ref = useRef<HTMLVideoElement>(null);
  const saved = useRef(0);

  useEffect(() => {
    const v = ref.current;
    const spot = readSpot(course, email, mod.slug);
    if (!v || !spot) return;
    const resume = () => { if (spot.t < v.duration - 5) v.currentTime = spot.t; };
    if (v.readyState > 0) return resume();
    v.addEventListener("loadedmetadata", resume, { once: true });
    return () => v.removeEventListener("loadedmetadata", resume);
  }, [course, email, mod.slug]);

  const keep = (v: HTMLVideoElement) => {
    if (!v.duration || v.ended) return;
    saved.current = v.currentTime;
    saveSpot(course, email, mod.slug, { t: v.currentTime, d: v.duration });
  };

  return (
    <div className="overflow-hidden lg:rounded-xl">
      <LessonPlayer
        videoRef={ref}
        src={`/api/courses/${course}/video/${video.file}`}
        title={video.title}
        poster={video.poster}
        captions={video.captions}
        onTime={(v) => { if (Math.abs(v.currentTime - saved.current) >= 3) keep(v); }}
        onPause={keep}
        onEnded={() => {
          saveSpot(course, email, mod.slug, null);
          // A day already passed just ends, as in System Design.
          if (!app.progress.done.includes(mod.slug)) app.openQuiz();
        }}
      />
    </div>
  );
}

/**
 * One day: the video, then the quiz that completes it. Beside it (below on a
 * phone), the panel System Design's player has: every day, and this day's notes.
 */
export function Player({ app, mod }: { app: App; mod: CourseModule }) {
  const unit = app.course.unit ?? "Day";
  const video = videoOf(mod);
  const quiz = quizOf(mod);
  const done = app.progress.done.includes(mod.slug);
  const best = app.progress.quiz[mod.slug];
  const asking = app.asking && !!quiz;
  const quizLabel = done ? `Retake the ${unit} ${mod.number} quiz` : `Take the ${unit} ${mod.number} quiz`;
  const tabs: [PlayerTab, string][] = [["lessons", `${unit}s`], ["notes", "Notes"]];

  return (
    <div className="sd-a-screen flex flex-1 max-w-[1200px] flex-col lg:flex-none lg:gap-4">
      <DayHeader app={app} mod={mod} onBack={() => app.go("home")} />

      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-8">
        <div className="flex flex-col lg:col-start-1 lg:row-start-1">
          {asking ? (
            <div className="flex flex-col px-5 pt-1 lg:px-0">
              <AssessmentHeader label={`${unit} quiz`} />
              <div className="pt-4"><QuizIntro app={app} quiz={quiz} retake={!!best} /></div>
            </div>
          ) : (
            <>
              {video && <DayVideo key={video.file} app={app} mod={mod} />}
              <div className="mt-2.5 flex flex-wrap items-center gap-2 px-5 lg:px-0">
                {video && <span className="sd-tag sd-tag-neutral rounded-md">{video.minutes} min</span>}
                <span className="sd-tag sd-tag-neutral rounded-md">English audio</span>
                {done && <span className="sd-tag sd-tag-accent gap-1 rounded-md"><Icon name="check" size={12} stroke={3} />Completed</span>}
              </div>
            </>
          )}
          <div className="px-5 lg:px-0">
            <h3 className="m-0 mt-4 mb-0.5 text-[22px] tracking-[-0.02em] lg:hidden">{mod.title}</h3>
            <div className="mt-5 hidden flex-wrap items-end justify-between gap-4 border-t-2 border-sd-divider pt-4 lg:flex">
              <h2 className="m-0 text-[30px] tracking-[-0.02em]">{mod.title}</h2>
              {quiz && !asking && <button type="button" onClick={app.openQuiz} className="sd-btn sd-btn-primary h-11 gap-2"><Icon name="target" size={16} />{quizLabel}</button>}
            </div>
            <p className="m-0 mt-2 max-w-[640px] text-[15px] text-pretty text-sd-n-800">
              {mod.summary} Watch the video, read the notes, then pass the quiz{quiz?.passMark ? ` (${quiz.passMark} of ${quiz.questions.length})` : ""} to complete {unit} {mod.number}.
              {best && !done ? ` Your best so far: ${best.score}/${best.total}.` : ""}
            </p>
            {video?.credit && <p className="m-0 mt-1.5 text-xs text-sd-n-700">{video.credit}</p>}
          </div>
        </div>

        <div className="mt-4 flex flex-col lg:col-start-2 lg:row-start-1 lg:mt-0 lg:overflow-hidden lg:rounded-xl lg:border-2 lg:border-sd-divider">
          <div role="tablist" aria-label={`${unit} panel`} className="mx-5 grid grid-cols-2 gap-0.5 rounded-xl bg-[#ebe5db] p-1 shadow-[inset_0_1px_2px_rgba(32,30,29,.08)] lg:mx-0">
            {tabs.map(([v, label]) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={app.ptab === v}
                onClick={() => app.setPtab(v)}
                className={clsx(
                  "h-9 cursor-pointer rounded-[9px] px-1 text-[13px] transition-colors duration-200",
                  app.ptab === v ? "bg-[#fffdf9] font-extrabold text-sd-ink shadow-[0_1px_2px_rgba(32,30,29,.12),0_2px_8px_-2px_rgba(32,30,29,.12)]" : "font-semibold text-sd-n-700 hover:text-sd-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div role="tabpanel" data-day-panel className="h-[440px] overflow-y-auto overscroll-contain lg:h-[560px]">
            {app.ptab === "lessons" ? <DayList key={mod.slug} app={app} /> : <Notes app={app} mod={mod} />}
          </div>
        </div>
      </div>

      {quiz && !asking && (
        <div className="sticky bottom-0 mt-auto border-t-2 border-sd-divider bg-sd-bg px-5 pt-2 pb-4 lg:hidden">
          <button type="button" onClick={app.openQuiz} className="sd-btn sd-btn-primary sd-btn-block h-12"><Icon name="target" size={16} />{done ? "Retake the quiz" : quizLabel}</button>
        </div>
      )}
    </div>
  );
}

/** Every day of the course, by module when it has them, with the current one scrolled into view. */
function DayList({ app }: { app: App }) {
  const here = useRef<HTMLButtonElement>(null);
  // Inside the panel only: scrollIntoView would also move the page behind it.
  useEffect(() => {
    const row = here.current;
    const panel = row?.closest<HTMLElement>("[data-day-panel]");
    if (!row || !panel) return;
    const top = row.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    if (top < 0 || top + row.offsetHeight > panel.clientHeight) panel.scrollTop += top;
  }, []);
  const row = (r: DayRow) => {
    const open = r.state.state === "open" && !!r.mod;
    const cur = r.n - 1 === app.cur;
    return (
      <button
        key={r.n}
        ref={cur ? here : undefined}
        type="button"
        disabled={!open}
        onClick={() => app.go("player", { cur: r.n - 1 })}
        className={clsx("grid grid-cols-[24px_1fr_auto] items-center gap-2.5 px-2 py-[11px] text-left text-sm", open ? "cursor-pointer hover:bg-sd-accent-100" : "cursor-default", cur && "bg-sd-accent-100")}
      >
        <LessonMark done={r.done} cur={cur && !r.done} locked={!open} />
        <span className={clsx("min-w-0", cur && "font-extrabold", !open && "opacity-45")}>{app.course.unit ?? "Day"} {r.n} · {r.title}</span>
        <Score r={r} />
      </button>
    );
  };
  const groups = groupsOf(app.course, app.rows);
  return (
    <div className="flex flex-col px-5 py-3.5 lg:px-3.5 lg:pt-2">
      {groups.length
        ? groups.map((g) => (
            <div key={g.n} className="flex flex-col">
              <h6 className={clsx("sd-h6 mb-2.5", g.n > 1 && "mt-6")}>{String(g.n).padStart(2, "0")} · {g.title}</h6>
              {g.rows.map(row)}
            </div>
          ))
        : app.rows.map(row)}
    </div>
  );
}

/** A day's best quiz score, as System Design's rows show it. */
export function Score({ r }: { r: DayRow }) {
  if (!r.score) return null;
  return <span className={clsx("rounded-md px-1.5 py-px text-xs font-bold", r.done ? "bg-sd-n-300 text-sd-ink" : "bg-sd-accent-100 text-sd-accent-700")} title={r.done ? "Quiz score" : "Not passed yet"}>{percent(r.score)}%</span>;
}

/** The day's notes, worked example and practice, drawn by the course reader in a narrow column. */
function Notes({ app, mod }: { app: App; mod: CourseModule }) {
  return (
    <CourseProgressProvider course={app.course.slug} initial={app.progress}>
      <div className="crs crs-article hr-notes px-4 pb-6 text-[14px]" style={{ background: "transparent" }}>
        <BlockRenderer blocks={notesOf(mod)} course={app.course.slug} module={mod.slug} moduleNumber={mod.number} />
      </div>
    </CourseProgressProvider>
  );
}
