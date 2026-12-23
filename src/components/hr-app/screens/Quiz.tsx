"use client";

import clsx from "clsx";
import { Inline } from "@/components/course/inline";
import { Icon } from "@/components/course-app/icons";
import { BackButton, stagger } from "@/components/course-app/ui";
import type { Block, CourseModule } from "@/data/courses/types";
import type { App } from "../HrApp";

type QuizBlock = Extract<Block, { type: "quiz" }>;

export interface QuizRun { idx: number; answers: (number | null)[]; stage: "q" | "done"; score?: number }

const pad = (n: number) => String(n).padStart(2, "0");

/** One question at a time, as System Design's assessment asks them. */
export function QuizQuestion({ app, mod, quiz, run }: { app: App; mod: CourseModule; quiz: QuizBlock; run: QuizRun }) {
  const unit = app.course.unit ?? "Day";
  const q = quiz.questions[run.idx];
  const a = run.answers[run.idx];
  const last = run.idx === quiz.questions.length - 1;
  const anim = run.idx % 2 ? "sd-a-side-b" : "sd-a-side";
  return (
    <div className="sd-a-screen flex flex-1 max-w-[980px] flex-col lg:gap-5">
      <div className="flex items-center gap-3 px-3 pt-1 lg:p-0">
        <BackButton kind="close" onClick={() => app.go("player")} />
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {quiz.questions.map((_, i) => <span key={i} className={clsx("h-1.5 flex-1 rounded-full", i < run.idx ? "bg-sd-accent" : i === run.idx ? "bg-sd-accent-400" : "bg-sd-n-300")} />)}
        </div>
        <span className="pr-2 text-xs font-bold text-sd-n-700 lg:pr-0">{run.idx + 1} / {quiz.questions.length}</span>
      </div>
      <div className="flex flex-1 flex-col gap-5 px-5 pt-4 lg:px-0 lg:pt-2">
        <div className="flex flex-col gap-2">
          <span className="sd-kicker text-sd-accent-700">{unit} {mod.number} quiz · Question {pad(run.idx + 1)}</span>
          <h2 className={clsx(anim, "m-0 max-w-[820px] text-[24px] leading-[1.15] tracking-[-0.02em] text-pretty lg:text-[34px]")}><Inline text={q.q} /></h2>
        </div>
        <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-2.5" role="radiogroup" aria-label="Answers">
          {q.options.map((o, i) => {
            const sel = a === i;
            return (
              <button
                key={`${run.idx}-${i}`}
                type="button"
                role="radio"
                aria-checked={sel}
                onClick={() => app.answer(i)}
                className={clsx(anim, "flex min-h-[52px] cursor-pointer items-center gap-3 rounded-lg border-2 p-3 text-left text-[15px] hover:border-sd-accent lg:min-h-[72px] lg:gap-3.5 lg:p-4 lg:text-base", sel ? "border-sd-accent bg-sd-accent-100" : "border-sd-divider")}
                style={stagger(i, 60, 120)}
              >
                <span className={clsx("flex size-7 flex-none items-center justify-center rounded-full border-[1.5px] text-[13px] font-extrabold lg:size-8 lg:text-sm", sel ? "border-sd-accent bg-sd-accent text-sd-bg" : "border-sd-divider")}>{String.fromCharCode(65 + i)}</span>
                <span><Inline text={o} /></span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="sticky bottom-0 mt-auto border-t-2 border-sd-divider bg-sd-bg px-5 pt-2 pb-4 lg:static lg:border-0 lg:bg-transparent lg:p-0">
        <button type="button" disabled={a === null} onClick={app.next} className="sd-btn sd-btn-primary sd-btn-block h-[52px] justify-between text-base lg:w-[280px]">
          {last ? "See my score" : "Next question"} <Icon name="arrowR" />
        </button>
      </div>
    </div>
  );
}

/** The score, what it means for the day, and every question with its explanation. */
export function Results({ app, mod, quiz, run }: { app: App; mod: CourseModule; quiz: QuizBlock; run: QuizRun }) {
  const unit = app.course.unit ?? "Day";
  const total = quiz.questions.length;
  const score = run.score ?? 0;
  const mark = quiz.passMark ?? total;
  const passed = score >= mark;
  const next = app.rows[mod.number];
  const after = !next
    ? "That was the last day. Well done."
    : next.mod
      ? `${unit} ${next.n} opens tomorrow.`
      : `${unit} ${next.n}, "${next.title}", is coming soon. We'll open it here.`;
  return (
    <div className="sd-a-screen flex w-full max-w-[980px] flex-col gap-6 px-5 pt-2 pb-7 lg:px-0">
      <div className="px-0"><BackButton kind="close" onClick={() => app.go("home")} /></div>
      <div className={clsx("sd-a-in flex flex-col gap-3 rounded-2xl p-[22px] lg:p-8", passed ? "sd-grid" : "border-2 border-sd-divider")}>
        <span className={clsx("sd-kicker", passed ? "text-sd-accent-400" : "text-sd-accent-700")}>{unit} {mod.number} quiz</span>
        <span className="text-[64px] leading-[0.9] font-extrabold tracking-[-0.04em] lg:text-[96px]">{score}/{total}</span>
        <span className="text-[20px] font-extrabold tracking-[-0.01em] lg:text-[24px]">{passed ? `Passed. ${unit} ${mod.number} is complete.` : `Not yet: ${mark} of ${total} to pass.`}</span>
        <span className={clsx("text-sm", passed ? "text-sd-n-300" : "text-sd-n-800")}>{passed ? after : "Look at the explanations below, rewatch the part you missed, then try again."}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {!passed && <button type="button" onClick={app.startQuiz} className="sd-btn sd-btn-primary h-12 gap-2"><Icon name="rotL" size={16} />Try again</button>}
        <button type="button" onClick={() => app.go("player")} className="sd-btn sd-btn-secondary h-12 gap-2"><Icon name="play" size={16} />Back to the video</button>
        <button type="button" onClick={() => app.go(passed ? "progress" : "home")} className="sd-btn sd-btn-secondary h-12 gap-2">{passed ? "See my progress" : "Back to the course"}</button>
      </div>

      <section aria-labelledby="hr-review">
        <h3 id="hr-review" className="sd-h6 mb-2">Your answers</h3>
        <div className="flex flex-col border-t-2 border-sd-divider">
          {quiz.questions.map((q, i) => {
            const ok = run.answers[i] === q.answer;
            return (
              <div key={i} className="sd-a-in grid grid-cols-[32px_1fr] gap-2.5 border-b border-sd-divider py-3.5" style={stagger(i, 50, 100)}>
                <span className={clsx("flex size-7 items-center justify-center rounded-full text-sd-bg", ok ? "bg-sd-ink" : "bg-sd-accent")}><Icon name={ok ? "check" : "x"} size={14} stroke={3} /></span>
                <div className="flex flex-col gap-1">
                  <span className="text-[15px] font-extrabold"><Inline text={q.q} /></span>
                  <span className="text-sm">{ok ? "Your answer: " : "Correct answer: "}<Inline text={q.options[q.answer]} /></span>
                  <span className="text-sm text-sd-n-700"><Inline text={q.why} /></span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
