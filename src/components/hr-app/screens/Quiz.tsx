"use client";

import clsx from "clsx";
import { Inline } from "@/components/course/inline";
import { Icon } from "@/components/course-app/icons";
import { stagger, useCountUp } from "@/components/course-app/ui";
import type { Block, CourseModule } from "@/data/courses/types";
import type { App, Exam } from "../HrApp";
import { groupOfDay, groupsOf, percent } from "../model";
import { DayHeader } from "./Player";

export type QuizBlock = Extract<Block, { type: "quiz" }>;

/** An answer is null when the question was skipped. */
export interface QuizRun { idx: number; answers: (number | null)[]; stage: "q" | "done"; score?: number }

const pad = (n: number) => String(n).padStart(2, "0");
const onDark = "sd-btn h-[52px] w-full max-w-[320px] justify-between gap-3 rounded-[10px] bg-sd-accent-400 px-[18px] text-base text-sd-ink hover:bg-sd-accent-300";

/** What you're in, and while the questions run, how far along you are: System Design's big N / 6. */
export function AssessmentHeader({ label, n = 0, total = 0 }: { label: string; n?: number; total?: number }) {
  return (
    <div className="flex flex-col gap-2.5 border-b border-sd-divider pb-3.5">
      <div className="flex items-end justify-between gap-3">
        <span className="pb-1 text-[11px] font-extrabold tracking-[0.12em] text-sd-accent-700 uppercase">{label}</span>
        {n > 0 && (
          <span aria-label={`Question ${n} of ${total}`} className="flex items-baseline gap-[3px] font-extrabold tracking-[-0.03em]">
            <span className="text-[34px] leading-none">{n}</span>
            <span className="text-[15px] text-sd-n-600">/ {total}</span>
          </span>
        )}
      </div>
      {n > 0 && (
        <div className="h-1 overflow-hidden rounded-full bg-sd-n-300">
          <div className="h-full rounded-full bg-sd-accent transition-[width] duration-400" style={{ width: `${(n / total) * 100}%` }} />
        </div>
      )}
    </div>
  );
}

/** Before the first question: what the quiz asks, in place of the video. */
export function QuizIntro({ app, quiz, retake }: { app: App; quiz: QuizBlock; retake: boolean }) {
  const total = quiz.questions.length;
  return (
    <div className="flex flex-col gap-3.5 rounded-xl bg-sd-surface p-[18px]">
      <h3 className="m-0 text-[28px] leading-none tracking-[-0.035em] text-balance lg:text-[38px]">Check what you learned</h3>
      <div className="flex flex-wrap gap-2">
        <span className="sd-tag sd-tag-neutral rounded-md">{total} questions</span>
        <span className="sd-tag sd-tag-neutral rounded-md">About 5 min</span>
        <span className="sd-tag sd-tag-accent rounded-md">{quiz.passMark ?? total} of {total} to pass</span>
        <span className="sd-tag sd-tag-neutral rounded-md">Answers at the end</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={app.startQuiz} className="sd-btn sd-btn-primary h-[52px] w-full justify-between text-base sm:w-[280px]">{retake ? "Retake quiz" : "Start quiz"}<Icon name="arrowR" size={18} /></button>
        <button type="button" onClick={() => app.go("player")} className="sd-btn sd-btn-ghost h-[52px] gap-2"><Icon name="play" size={16} />Back to the video</button>
      </div>
    </div>
  );
}

/** "Module 2 assessment", or "Day quiz". */
const labelOf = (app: App) => (app.exam ? `Module ${app.exam.label} assessment` : `${app.course.unit ?? "Day"} quiz`);

/**
 * Before a module assessment's first question: what it asks, as a day's quiz
 * opening card does, on a screen of its own (there is no video behind it).
 */
export function ExamIntro({ app, exam }: { app: App; exam: Exam }) {
  const total = exam.quiz.questions.length;
  const best = app.progress.quiz[exam.slug];
  const done = app.progress.done.includes(exam.slug);
  return (
    <div className="sd-a-screen flex w-full max-w-[820px] flex-col lg:gap-4">
      <DayHeader app={app} mod={null} onBack={() => app.go("home")} />
      <div className="flex flex-col px-5 pt-1 pb-7 lg:px-0">
        <AssessmentHeader label={labelOf(app)} />
        <div className="flex flex-col gap-3.5 pt-4">
          <div className="flex flex-col gap-3.5 rounded-xl bg-sd-surface p-[18px]">
            <h3 className="m-0 text-[28px] leading-none tracking-[-0.035em] text-balance lg:text-[38px]">{exam.quiz.title}</h3>
            <p className="m-0 max-w-[620px] text-[15px] text-pretty text-sd-n-800">
              Every question is about the days of Module {exam.label}, {exam.group}. Take your time: nothing is timed, and you can retake it. {done ? "You've passed it already." : best ? `Your best so far: ${best.score}/${best.total}.` : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="sd-tag sd-tag-neutral rounded-md">{total} questions</span>
              <span className="sd-tag sd-tag-neutral rounded-md">About {exam.quiz.minutes} min</span>
              <span className="sd-tag sd-tag-accent rounded-md">{exam.quiz.passMark} of {total} to pass</span>
              <span className="sd-tag sd-tag-neutral rounded-md">Answers at the end</span>
            </div>
            {exam.quiz.alsoNeed && <p className="m-0 text-[13px] text-pretty text-sd-n-700"><Inline text={exam.quiz.alsoNeed} /></p>}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={app.startQuiz} className="sd-btn sd-btn-primary h-[52px] w-full justify-between text-base sm:w-[280px]">{best ? "Retake assessment" : "Start assessment"}<Icon name="arrowR" size={18} /></button>
              <button type="button" onClick={() => app.go("home")} className="sd-btn sd-btn-ghost h-[52px] gap-2"><Icon name="chevL" size={16} />Back to the course</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** One question at a time, no feedback until the end, as System Design's lesson check asks them. */
export function QuizQuestion({ app, mod, quiz, run }: { app: App; mod: CourseModule | null; quiz: QuizBlock; run: QuizRun }) {
  const q = quiz.questions[run.idx];
  const pick = run.answers[run.idx];
  const last = run.idx === quiz.questions.length - 1;
  return (
    <div className="sd-a-screen flex flex-1 max-w-[820px] flex-col lg:gap-4">
      <DayHeader app={app} mod={mod} onBack={() => (app.exam ? app.openExam(app.exam.slug) : app.go("player"))} />
      <div className="flex flex-1 flex-col px-5 pt-1 lg:px-0">
        <AssessmentHeader label={labelOf(app)} n={run.idx + 1} total={quiz.questions.length} />
        <div className="flex flex-1 flex-col pt-4">
          <div key={run.idx} className={clsx(run.idx % 2 ? "sd-a-side" : "sd-a-side-b", "flex flex-col gap-[18px] pb-5")}>
            <h3 className="m-0 text-[26px] leading-[1.08] tracking-[-0.03em] text-balance lg:text-[34px]"><Inline text={q.q} /></h3>
            <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Answers">
              {q.options.map((o, i) => {
                const sel = pick === i;
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => app.answer(i)}
                    className={clsx("grid min-h-[60px] cursor-pointer grid-cols-[32px_1fr] items-center gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left text-[15px] leading-[1.4] font-semibold transition-colors hover:border-sd-accent", sel ? "border-sd-accent bg-sd-accent-100" : "border-sd-divider")}
                    style={stagger(i, 60, 80)}
                  >
                    <span className={clsx("flex size-8 flex-none items-center justify-center rounded-lg border-[1.5px] text-[13px] font-extrabold transition-colors", sel ? "border-sd-accent bg-sd-accent text-sd-bg" : "border-sd-divider")}>{String.fromCharCode(65 + i)}</span>
                    <span className="text-pretty"><Inline text={o} /></span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="sticky bottom-0 z-[4] -mx-5 mt-auto border-t border-sd-divider bg-sd-bg px-5 pt-2.5 pb-4 shadow-[0_-10px_20px_-14px_rgba(32,30,29,.25)] lg:mx-0 lg:mt-0 lg:px-10 lg:pt-3.5 lg:pb-[18px]">
            <div className="flex items-center gap-3">
              {run.idx > 0 && <button type="button" onClick={app.prev} aria-label="Previous question" title="Previous question" className="sd-btn sd-btn-secondary sd-btn-icon size-[52px] flex-none rounded-[10px]"><Icon name="chevL" size={18} /></button>}
              <button type="button" onClick={app.next} className="sd-btn sd-btn-ghost h-[52px] px-3.5 text-[15px] text-sd-n-800">Skip</button>
              <span className="flex-1" />
              <button type="button" disabled={pick === null} onClick={app.next} className="sd-btn sd-btn-primary h-[52px] max-w-[280px] flex-1 justify-between rounded-[10px] px-[18px] text-base">{last ? "Finish" : "Next"}<Icon name="arrowR" size={18} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The score on System Design's dark card, what it means for the day, then every question with its answer explained. */
export function Results({ app, mod, quiz, run }: { app: App; mod: CourseModule | null; quiz: QuizBlock; run: QuizRun }) {
  const unit = app.course.unit ?? "Day";
  const total = quiz.questions.length;
  const score = run.score ?? 0;
  const mark = quiz.passMark ?? total;
  const passed = score >= mark;
  const pct = percent({ score, total });
  const shown = useCountUp(pct);
  const exam = app.exam;
  const n = app.cur + 1;
  const next = app.rows[n];
  // The day just passed may be its module's last: its assessment opens now.
  const at = mod ? groupOfDay(app.course, n) : null;
  const test = at?.assessment && at.to === n ? groupsOf(app.course, app.rows, app.progress)[at.n - 1]?.assessment : null;
  const opened = test && test.open && !test.done ? ` The Module ${at!.label} assessment is open too.` : "";
  // An earlier day retaken: the next one may be open, or done, already.
  const after = exam
    ? `Module ${exam.label} is complete.${app.rows.every((r) => r.done || !r.mod) ? "" : " Carry on with the next day."}`
    : !next
      ? `That was the last day. Well done.${opened}`
      : next.done
        ? `${unit} ${mod?.number} is complete.${opened}`
        : !next.mod
          ? `${unit} ${mod?.number} is complete. ${unit} ${next.day}, "${next.title}", is coming soon. We'll open it here.`
          : next.state.state === "open"
            ? `${unit} ${mod?.number} is complete. ${unit} ${next.day} is open now.${opened}`
            : `${unit} ${mod?.number} is complete. ${unit} ${next.day} opens tomorrow.${opened}`;
  const notYet = exam
    ? `You need ${mark} of ${total} to pass the Module ${exam.label} assessment. Read the answers below, go back over the module's days if you like, then retake it.`
    : `You need ${mark} of ${total} to complete ${unit} ${mod?.number}. Read the answers below or watch the video again, then retake the quiz.`;
  return (
    <div className="sd-a-screen flex w-full max-w-[820px] flex-col lg:gap-4">
      <DayHeader app={app} mod={mod} onBack={() => app.go("home")} />
      <div className="flex flex-col px-5 pt-1 pb-7 lg:px-0">
        <AssessmentHeader label={labelOf(app)} />
        <div className="flex flex-col gap-6 pt-4">
          <div role="status" className="sd-a-in flex flex-col gap-[18px] rounded-2xl bg-sd-ink p-[22px] text-sd-bg">
            <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
              <div className="flex flex-col gap-1.5">
                <span className={clsx("text-[11px] font-extrabold tracking-[0.12em] uppercase", passed ? "text-sd-accent-400" : "text-sd-n-300")}>{passed ? "Passed" : "Not passed yet"}</span>
                <span className="text-[88px] leading-[0.85] font-extrabold tracking-[-0.05em] lg:text-[104px]" aria-label={`${pct}%`}>{shown}%</span>
              </div>
              <span className="pb-1.5 text-[15px] font-bold whitespace-nowrap">{score} of {total} correct</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="relative grid gap-1" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
                {quiz.questions.map((q, i) => <span key={i} className={clsx("h-1.5 rounded-full", run.answers[i] === q.answer ? "bg-sd-accent-400" : "bg-white/20")} />)}
                <span aria-hidden="true" className="absolute top-[-5px] h-4 w-0.5 bg-sd-bg" style={{ left: `calc(${(mark / total) * 100}% - 1px)` }} />
              </div>
              <span className="text-xs text-sd-n-300">Pass mark {mark} of {total}</span>
            </div>
            <p className="m-0 max-w-[520px] text-[15px] leading-[1.45] text-pretty">{passed ? after : notYet}</p>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
              {passed
                ? <button type="button" onClick={() => app.go("home")} className={onDark}>Continue<Icon name="arrowR" size={18} /></button>
                : <button type="button" onClick={app.startQuiz} className={onDark}>{exam ? "Retake assessment" : "Retake quiz"}<Icon name="rotL" size={18} /></button>}
              {!exam && <button type="button" onClick={() => app.go("player")} className="sd-btn h-[52px] gap-2 text-[15px] text-sd-bg hover:bg-white/10"><Icon name="play" size={16} />Watch the video again</button>}
            </div>
          </div>

          <section aria-label="Answers">
            <h6 className="sd-h6 mb-2">Answers</h6>
            <ol className="m-0 flex list-none flex-col border-t-2 border-sd-divider p-0">
              {quiz.questions.map((q, i) => {
                const mine = run.answers[i];
                const good = mine === q.answer;
                return (
                  <li key={i} className="sd-a-in grid grid-cols-[28px_minmax(0,1fr)_28px] items-start gap-3 border-b border-sd-divider py-4" style={stagger(i, 70, 600)}>
                    <span className="text-[13px] leading-7 font-extrabold text-sd-accent">{pad(i + 1)}</span>
                    <div className="flex min-w-0 flex-col gap-2">
                      <span className="text-base leading-[1.3] font-extrabold text-pretty"><Inline text={q.q} /></span>
                      {!good && <span className="text-[13px] text-sd-n-700"><b>You picked</b> · {mine === null ? "Skipped" : <Inline text={q.options[mine]} />}</span>}
                      <div className="flex flex-col gap-1 rounded-lg bg-sd-surface px-3 py-2.5">
                        <span className="text-sm font-bold text-pretty"><Inline text={q.options[q.answer]} /></span>
                        <span className="text-[13px] leading-[1.5] text-pretty text-sd-n-800"><Inline text={q.why} /></span>
                      </div>
                    </div>
                    <span className={clsx("flex size-7 items-center justify-center rounded-lg border-[1.5px]", good ? "border-sd-ink bg-sd-ink text-sd-bg" : "border-sd-divider text-sd-n-600")} role="img" aria-label={good ? "Correct" : "Wrong"}>
                      <Icon name={good ? "check" : "x"} size={14} stroke={good ? 3 : 2.5} />
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
