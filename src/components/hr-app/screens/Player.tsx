"use client";

import "@/components/course/course.css";
import "../hr-app.css";
import clsx from "clsx";
import { BlockRenderer } from "@/components/course/block-renderer";
import { CourseProgressProvider } from "@/components/course/course-progress";
import { Icon } from "@/components/course-app/icons";
import { BackButton, LessonMark } from "@/components/course-app/ui";
import type { CourseModule } from "@/data/courses/types";
import type { App } from "../HrApp";
import { notesOf, quizOf, videoOf, type PlayerTab } from "../model";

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
  const tabs: [PlayerTab, string][] = [["lessons", `${unit}s`], ["notes", "Notes"]];

  const quizButton = quiz && (
    <button type="button" onClick={app.startQuiz} className="sd-btn sd-btn-primary h-11 gap-2">
      <Icon name="target" size={16} />{done ? `Retake the ${unit} ${mod.number} quiz` : `Take the ${unit} ${mod.number} quiz`}
    </button>
  );

  return (
    <div className="sd-a-screen flex flex-1 max-w-[1200px] flex-col lg:flex-none lg:gap-4">
      <div className="flex items-center gap-2 px-3 pt-1 pb-2.5 lg:p-0">
        <BackButton onClick={() => app.go("home")} />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold tracking-[0.08em] uppercase">{unit} {mod.number} · {app.course.title}</span>
      </div>

      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-x-8">
        <div className="flex flex-col lg:col-start-1 lg:row-start-1">
          {video && (
            <video
              key={video.file}
              controls
              preload="metadata"
              playsInline
              poster={video.poster}
              src={`/api/courses/${app.course.slug}/video/${video.file}`}
              aria-label={video.title}
              className="block aspect-video w-full bg-sd-ink lg:rounded-xl"
            >
              {video.captions ? <track kind="subtitles" src={video.captions} srcLang="en" label="English" default /> : null}
            </video>
          )}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 px-5 lg:px-0">
            {video && <span className="sd-tag sd-tag-neutral rounded-md">{video.minutes} min</span>}
            <span className="sd-tag sd-tag-neutral rounded-md">English audio</span>
            {video?.captions && <span className="sd-tag sd-tag-neutral rounded-md">Subtitles</span>}
            {done && <span className="sd-tag sd-tag-accent gap-1 rounded-md"><Icon name="check" size={12} stroke={3} />Completed</span>}
          </div>
          <div className="px-5 lg:px-0">
            <h3 className="m-0 mt-4 mb-1 text-[22px] tracking-[-0.02em] lg:hidden">{mod.title}</h3>
            <div className="mt-5 hidden flex-wrap items-end justify-between gap-4 border-t-2 border-sd-divider pt-4 lg:flex">
              <h2 className="m-0 max-w-[620px] text-[30px] tracking-[-0.02em]">{mod.title}</h2>
              {quizButton}
            </div>
            <p className="m-0 mt-2 max-w-[640px] text-[15px] text-pretty text-sd-n-800">
              {mod.summary} Watch the video, read the notes, then pass the quiz{quiz?.passMark ? ` (${quiz.passMark} of ${quiz.questions.length})` : ""} to complete {unit} {mod.number}.
              {best && !done ? ` Your best so far: ${best.score}/${best.total}.` : ""}
            </p>
            {video?.credit && <p className="m-0 mt-1.5 text-xs text-sd-n-700">{video.credit}</p>}
          </div>
        </div>

        <div className="mt-5 flex flex-col lg:col-start-2 lg:row-start-1 lg:mt-0 lg:overflow-hidden lg:rounded-xl lg:border-2 lg:border-sd-divider">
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
          <div role="tabpanel" className="h-[480px] overflow-y-auto overscroll-contain lg:h-[600px]">
            {app.ptab === "lessons" ? <DayList app={app} /> : <Notes app={app} mod={mod} />}
          </div>
        </div>
      </div>

      {quiz && (
        <div className="sticky bottom-0 mt-auto border-t-2 border-sd-divider bg-sd-bg px-5 pt-2 pb-4 lg:hidden">
          <button type="button" onClick={app.startQuiz} className="sd-btn sd-btn-primary sd-btn-block h-12"><Icon name="target" size={16} />{done ? "Retake the quiz" : `Take the ${unit} ${mod.number} quiz`}</button>
        </div>
      )}
    </div>
  );
}

function DayList({ app }: { app: App }) {
  return (
    <div className="flex flex-col p-2">
      {app.rows.map((r) => {
        const open = r.state.state === "open" && !!r.mod;
        const cur = r.n - 1 === app.cur;
        return (
          <button
            key={r.n}
            type="button"
            disabled={!open}
            onClick={() => app.go("player", { cur: r.n - 1 })}
            className={clsx("grid min-h-11 grid-cols-[24px_1fr] items-center gap-2.5 rounded-lg px-2 py-[9px] text-left text-sm", open ? "cursor-pointer hover:bg-sd-accent-100" : "cursor-default", cur && "bg-sd-accent-100")}
          >
            <LessonMark done={r.done} cur={cur && !r.done} locked={!open} />
            <span className={clsx(cur && "font-extrabold", !open && "opacity-50")}>{app.course.unit ?? "Day"} {r.n} · {r.title}</span>
          </button>
        );
      })}
    </div>
  );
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
