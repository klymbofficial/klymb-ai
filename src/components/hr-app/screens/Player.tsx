"use client";

import "@/components/course/course.css";
import "../hr-app.css";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import { BlockRenderer } from "@/components/course/block-renderer";
import { CourseProgressProvider } from "@/components/course/course-progress";
import { Icon } from "@/components/course-app/icons";
import { BackButton, LessonMark } from "@/components/course-app/ui";
import type { CourseModule } from "@/data/courses/types";
import type { App } from "../HrApp";
import { extrasOf, groupOfDay, groupsOf, notesOf, percent, quizOf, videoMinutes, videosOf, type DayRow, type Group, type PlayerTab, type VideoBlock } from "../model";
import { partKey, readSpot, saveSpot } from "../spots";
import { AssessmentHeader, QuizIntro } from "./Quiz";

/** Back, and where this is: "Day 4 · Question the first answer", or "Module 2 · Assessment". */
export function DayHeader({ app, mod, onBack }: { app: App; mod: CourseModule | null; onBack: () => void }) {
  const at = mod ? groupOfDay(app.course, app.course.modules.indexOf(mod) + 1) : null;
  const text = app.exam
    ? `Module ${app.exam.label} · ${app.exam.group}`
    : `${app.course.unit ?? "Day"} ${mod?.number ?? ""} · ${at?.title ?? app.course.title}`;
  return (
    <div className="flex items-center gap-2 px-3 pt-1 pb-2.5 lg:p-0">
      <BackButton onClick={onBack} />
      <span className="min-w-0 flex-1 truncate text-xs font-semibold tracking-[0.08em] uppercase">{text}</span>
    </div>
  );
}

/**
 * One of the day's videos in System Design's own player, carrying on from
 * where it was left. When it ends, the next part plays, or the quiz follows.
 */
function DayVideo({ app, mod, video, part, onEnded }: { app: App; mod: CourseModule; video: VideoBlock; part: number; onEnded: () => void }) {
  const course = app.course.slug;
  const email = app.user.email;
  const spotKey = partKey(mod.slug, part, video.file);
  const ref = useRef<HTMLVideoElement>(null);
  const saved = useRef(0);

  useEffect(() => {
    const v = ref.current;
    const spot = readSpot(course, email, spotKey);
    if (!v || !spot) return;
    const resume = () => { if (spot.t < v.duration - 5) v.currentTime = spot.t; };
    if (v.readyState > 0) return resume();
    v.addEventListener("loadedmetadata", resume, { once: true });
    return () => v.removeEventListener("loadedmetadata", resume);
  }, [course, email, spotKey]);

  const keep = (v: HTMLVideoElement) => {
    if (!v.duration || v.ended) return;
    saved.current = v.currentTime;
    saveSpot(course, email, spotKey, { t: v.currentTime, d: v.duration });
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
          saveSpot(course, email, spotKey, null);
          onEnded();
        }}
      />
    </div>
  );
}

/** A day's videos, when it has more than one: Part A, Part B, then any optional ones. */
function Parts({ list, main, on, pick }: { list: VideoBlock[]; main: number; on: number; pick: (i: number) => void }) {
  return (
    <div className="mt-3 flex flex-col gap-2 px-5 lg:px-0">
      <div role="tablist" aria-label="Videos" className="flex flex-wrap gap-2">
        {list.slice(0, main).map((v, i) => (
          <button
            key={v.file}
            type="button"
            role="tab"
            aria-selected={on === i}
            onClick={() => pick(i)}
            className={clsx("flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-lg border-2 px-3 py-1.5 text-left text-[13px] font-bold", on === i ? "border-sd-accent bg-sd-accent-100 text-sd-ink" : "border-sd-divider text-sd-n-800 hover:border-sd-accent")}
          >
            <span className="min-w-0 truncate">{v.part ?? v.title}</span>
            <span className="flex-none text-xs font-semibold text-sd-n-700">{v.minutes} min</span>
          </button>
        ))}
      </div>
      {list.length > main && (
        <div className="flex flex-col gap-2 rounded-xl border border-dashed border-sd-divider p-3">
          <span className="text-[11px] font-extrabold tracking-[0.12em] text-sd-accent-700 uppercase">Optional · set up your tool</span>
          <div className="flex flex-wrap gap-2">
            {list.slice(main).map((v, k) => {
              const i = main + k;
              return (
                <button
                  key={v.file}
                  type="button"
                  aria-pressed={on === i}
                  onClick={() => pick(i)}
                  className={clsx("flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-semibold", on === i ? "border-sd-accent bg-sd-accent-100 text-sd-ink" : "border-sd-divider text-sd-n-800 hover:border-sd-accent")}
                >
                  {v.part ?? v.title}<span className="text-xs text-sd-n-700">{v.minutes} min</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * One day: the video, then the quiz that completes it. Beside it (below on a
 * phone), the panel System Design's player has: every day, and this day's notes.
 */
export function Player({ app, mod }: { app: App; mod: CourseModule }) {
  const unit = app.course.unit ?? "Day";
  const main = videosOf(mod);
  const list = [...main, ...extrasOf(mod)];
  // Open on the part left half-watched, else the first.
  const [on, setOn] = useState(() => {
    const i = main.findIndex((v, k) => readSpot(app.course.slug, app.user.email, partKey(mod.slug, k, v.file)));
    return i < 0 ? 0 : i;
  });
  const video = list[on] ?? null;
  const minutes = videoMinutes(mod);
  const quiz = quizOf(mod);
  const done = app.progress.done.includes(mod.slug);
  const best = app.progress.quiz[mod.slug];
  const asking = app.asking && !!quiz;
  const quizLabel = done ? `Retake the ${unit} ${mod.number} quiz` : `Take the ${unit} ${mod.number} quiz`;
  const notes = app.course.notesLabel ?? "Notes";
  const tabs: [PlayerTab, string][] = [["lessons", `${unit}s`], ["notes", notes]];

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
              {video && (
                <DayVideo
                  key={video.file}
                  app={app}
                  mod={mod}
                  video={video}
                  part={on}
                  onEnded={() => {
                    if (on >= main.length) return; // an optional video just ends
                    if (on < main.length - 1) return setOn(on + 1);
                    // A day already passed just ends, as in System Design.
                    if (!app.progress.done.includes(mod.slug)) app.openQuiz();
                  }}
                />
              )}
              {list.length > 1 && <Parts list={list} main={main.length} on={on} pick={setOn} />}
              {mod.videoResource && (
                <div className="mt-3 px-5 lg:px-0">
                  <a href={mod.videoResource.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-sd-ink px-4 text-sm font-bold text-white hover:bg-sd-accent">
                    {mod.videoResource.title} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-2 px-5 lg:px-0">
                {minutes > 0 && <span className="sd-tag sd-tag-neutral rounded-md">{main.length > 1 ? `${main.length} videos · ${minutes} min` : `${minutes} min`}</span>}
                <span className="sd-tag sd-tag-neutral rounded-md">{app.course.audio ?? "English audio"}</span>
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
              {mod.summary} {main.length === 2 ? "Watch both videos" : main.length > 2 ? `Watch all ${main.length} videos` : "Watch the video"}, {notes === "Notes" ? "read the notes" : `go through the ${notes.toLowerCase()}`}, then pass the quiz{quiz?.passMark ? ` (${quiz.passMark} of ${quiz.questions.length})` : ""} to complete {unit} {mod.number}.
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
        // Room on the right for the help button, which sits in that corner.
        <div className="sticky bottom-0 mt-auto border-t-2 border-sd-divider bg-sd-bg pt-2 pr-[92px] pb-4 pl-5 lg:hidden">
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
        <span className={clsx("min-w-0", cur && "font-extrabold", !open && "opacity-45")}>{app.course.unit ?? "Day"} {r.day} · {r.title}</span>
        <Score r={r} />
      </button>
    );
  };
  const groups = groupsOf(app.course, app.rows, app.progress);
  return (
    <div className="flex flex-col px-5 py-3.5 lg:px-3.5 lg:pt-2">
      {groups.length
        ? groups.map((g) => (
            <div key={g.n} className="flex flex-col">
              <h6 className={clsx("sd-h6 mb-2.5", g.n > 1 && "mt-6")}>{String(g.label).padStart(2, "0")} · {g.title}</h6>
              {g.rows.map(row)}
              {g.assessment && <TestRow app={app} g={g} />}
            </div>
          ))
        : app.rows.map(row)}
    </div>
  );
}

/** A module's assessment, under its last day: open once every day of the module is done. */
export function TestRow({ app, g, className }: { app: App; g: Group; className?: string }) {
  const a = g.assessment!;
  return (
    <button
      type="button"
      disabled={!a.open}
      onClick={() => app.openExam(a.quiz.slug)}
      className={clsx("grid grid-cols-[24px_1fr_auto] items-center gap-2.5 px-2 py-[11px] text-left text-sm", a.open ? "cursor-pointer hover:bg-sd-accent-100" : "cursor-default", className)}
    >
      <span className={clsx("flex size-6 items-center justify-center rounded-md", a.done ? "bg-sd-ink text-sd-bg" : a.open ? "border-2 border-sd-accent text-sd-accent" : "border border-sd-divider text-sd-n-500")}>
        <Icon name={a.done ? "check" : a.open ? "target" : "lock"} size={13} stroke={a.done ? 3 : 2} />
      </span>
      <span className={clsx("min-w-0 font-bold", !a.open && "opacity-45")}>Module {g.label} assessment</span>
      <span className="flex items-center gap-1 text-xs text-sd-n-700">
        {a.score ? <span className={clsx("rounded-md px-1.5 py-px font-bold", a.done ? "bg-sd-n-300 text-sd-ink" : "bg-sd-accent-100 text-sd-accent-700")}>{percent(a.score)}%</span> : a.open ? `${a.quiz.questions.length} questions` : "After the last day"}
      </span>
    </button>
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
