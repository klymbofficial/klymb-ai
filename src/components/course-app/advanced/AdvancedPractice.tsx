"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LessonPlayer } from "@/components/company/learn/LessonPlayer";
import { ADVANCED_MODULES, ADVANCED_PATH } from "@/data/system-design/advanced";
import type { AdvancedPractice as Practice } from "@/data/system-design/advanced-practice";
import type { Lang } from "@/data/system-design/types";
import { partsOf, totalOf, type LessonProgress, type PracticePart as Part, type PracticeSave, type PracticeWork } from "@/lib/advanced-progress";
import type { AdvancedLessonView } from "@/lib/advanced-course";
import { pad } from "@/lib/course-app";
import { Icon } from "../icons";
import { DesignCanvas } from "../lesson/DesignCanvas";
import { DesignIt } from "../lesson/DesignIt";
import { DiagramBuilder } from "../lesson/DiagramBuilder";
import { EstimateQuiz } from "../lesson/EstimateQuiz";
import { FollowUps } from "../lesson/FollowUps";
import { CheckIntro, Questions, Results } from "../lesson/LessonCheck";
import { CheatsheetBlock, InterviewBlock, StepHeader, UI as LESSON_UI, inRange } from "../lesson/Practice";
import { BackButton, Duration, LessonMark, PanelTabs, Segmented, useCurrentRow } from "../ui";
import { durationOf, modulesOf } from "./AdvancedHome";
import { useSavedPractice } from "./useSavedPractice";

const UI = {
  en: {
    pace: "Practice at your own pace. Start with any part, and repeat it as often as you like.",
    all: "All parts", next: "Next part", again: "Do it again", done: "Done", start: "Start practice", resume: "Continue practice", tabs: ["Practice", "Lessons"], prev: "Previous", nextLesson: "Next lesson",
    saving: "Saving…", saved: "Saved", failed: "Not saved.", retry: "Try again",
    signedOut: "You’re not signed in, so your progress won’t be saved.", unread: "Your saved progress couldn’t be loaded. Reload the page: what you do now won’t be saved.",
    parts: {
      warm: ["Warm up", "2 quick questions before the video"], quiz: ["Quiz", "5 questions, 60% to pass"],
      build: ["Drag and drop", "Put each piece where it belongs"], estimate: ["Estimate", "Work out the numbers"],
      draw: ["Draw it", "Draw the design on a blank board"], design: ["Design it", "Write your answer, then compare"],
      follow: ["Follow-ups", "What an interviewer asks next"], notes: ["Cheatsheet", "Revise and say it aloud"],
    } satisfies Record<Part, [string, string]>,
  },
  hi: {
    pace: "Apni speed se practice karo. Kisi bhi part se shuru karo, aur jitni baar chaho dobara karo.",
    all: "Saare parts", next: "Agla part", again: "Dobara karo", done: "Ho gaya", start: "Practice shuru karo", resume: "Practice continue karo", tabs: ["Practice", "Lessons"], prev: "Pichhla", nextLesson: "Agla lesson",
    saving: "Save ho raha hai…", saved: "Save ho gaya", failed: "Save nahi hua.", retry: "Phir se try karo",
    signedOut: "Tum signed in nahi ho, isliye progress save nahi hogi.", unread: "Tumhari saved progress load nahi hui. Page reload karo: abhi jo karoge woh save nahi hoga.",
    parts: {
      warm: ["Warm up", "Video se pehle 2 chhote sawaal"], quiz: ["Quiz", "5 sawaal, 60% se pass"],
      build: ["Drag and drop", "Har piece ko sahi jagah rakho"], estimate: ["Estimate", "Numbers ka hisaab lagao"],
      draw: ["Draw it", "Khaali board par design banao"], design: ["Design it", "Apna jawab likho, phir compare karo"],
      follow: ["Follow-ups", "Interviewer aage kya poochhega"], notes: ["Cheatsheet", "Revise karo aur bol kar dekho"],
    } satisfies Record<Part, [string, string]>,
  },
};

/** Every lesson of the course, by module, opened at this one. */
function LessonList({ lessons, id }: { lessons: AdvancedLessonView[]; id: string }) {
  const here = useCurrentRow<HTMLAnchorElement>();
  return (
    <div className="flex flex-col px-5 py-3.5 lg:px-3.5 lg:pt-2">
      {modulesOf(lessons).map((m) => (
        <div key={m.mi} className="flex flex-col">
          <h3 className="sd-h6 mt-6 mb-2.5 first:mt-0">{pad(m.mi + 1)} · {m.title}</h3>
          {m.lessons.map((l) => {
            const cur = l.id === id;
            return (
              <Link key={l.id} ref={cur ? here : undefined} prefetch={false} href={l.href} aria-current={cur ? "page" : undefined} className={clsx("grid grid-cols-[24px_1fr_auto] items-center gap-2.5 px-2 py-[11px] text-sm no-underline hover:bg-sd-accent-100", cur && "bg-sd-accent-100")}>
                <LessonMark done={l.done} cur={cur} />
                <span className={clsx("min-w-0", cur && "font-extrabold")}>{l.id} · {l.title}</span>
                <Duration v={durationOf(l)} time={false} />
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/**
 * One Advanced lesson, laid out as an Essentials lesson is: the video with a
 * panel beside it, and a practice part taking the whole column while it is open.
 * Self-paced, unlike the 21-day course: every part is open from the start, in
 * any order. Finished parts, best scores, the drawing and the written answer are
 * saved through `save`; when `progress` couldn't be read they last while the
 * page is open.
 */
export function AdvancedPractice({ id, lessons, practice, progress, save, src, email }: {
  id: string; lessons: AdvancedLessonView[]; practice: Record<Lang, Practice>;
  /** What was saved before. "error" when it couldn't be read. */
  progress?: LessonProgress | "error"; save?: (change: PracticeSave) => Promise<boolean>;
  /** The lesson's video, and whose email shows over it. */
  src: string; email: string;
}) {
  const before = progress === "error" ? undefined : progress;
  const { state, queue, flush } = useSavedPractice(progress === "error" ? undefined : save);
  const [lang, setLang] = useState<Lang>("en");
  const [part, setPart] = useState<Part | null>(null);
  const [results, setResults] = useState(() => before?.parts ?? {});
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<number[] | null>(null);
  const [round, setRound] = useState(0);
  /** The quiz opens on its intro, as in Essentials. */
  const [asking, setAsking] = useState(false);
  const [tab, setTab] = useState<"practice" | "lessons">("practice");
  const router = useRouter();
  const [board, setBoard] = useState(before?.board);
  const [design, setDesign] = useState<PracticeWork>(before?.design ?? {});

  const c = practice[lang];
  const ui = UI[lang];
  const parts = partsOf(c);

  const open = (p: Part | null) => { setPart(p); setIdx(0); setAsking(false); setPicks(null); setRound((r) => r + 1); window.scrollTo({ top: 0 }); };
  /** Marks a part done. A repeat keeps the better score, as the server does. */
  const finish = (p: Part, score?: number) => {
    const total = totalOf(c, p);
    setResults((r) => {
      const old = r[p];
      const keep = score === undefined || (old?.score != null && old.total != null && total !== null && old.score * total > score * old.total);
      return { ...r, [p]: keep ? { score: null, total: null, ...old, done: true } : { done: true, score, total } };
    });
    queue({ part: p, done: true, ...(score === undefined ? {} : { score }) }, true);
  };
  const keepDesign = (work: PracticeWork, now = false) => { setDesign(work); queue({ part: "design", work }, now); };
  const nextOf = (p: Part) => parts[parts.indexOf(p) + 1] ?? null;
  const leave = (p: Part, score?: number) => { finish(p, score); open(nextOf(p)); };

  const onward = (p: Part) => (
    <button type="button" onClick={() => open(nextOf(p))} className="sd-btn h-[52px] w-full max-w-[320px] justify-between gap-3 rounded-[10px] bg-sd-accent-400 px-[18px] text-base text-sd-ink hover:bg-sd-accent-300">
      {nextOf(p) ? `${ui.next}: ${ui.parts[nextOf(p)!][0]}` : ui.all}<Icon name="arrowR" size={18} />
    </button>
  );

  const check = (p: "warm" | "quiz") => {
    const questions = p === "warm" ? c.pre : c.post;
    if (p === "quiz" && !asking) return <CheckIntro lang={lang} count={questions.length} retake={!!results.quiz?.done} onStart={() => setAsking(true)} />;
    if (!picks) return <Questions key={round} questions={questions} lang={lang} idx={Math.min(idx, questions.length - 1)} busy={false} error="" onIdx={setIdx} onDone={(n) => { setPicks(n); finish(p, questions.filter((q, k) => q.choices[n[k]]?.best).length); }} />;
    return (
      <Results questions={questions} lang={lang} picks={picks} hasNext={false} selfPaced>
        {onward(p)}
        <button type="button" onClick={() => open(p)} className="cursor-pointer text-sm font-bold text-sd-bg underline underline-offset-4">{ui.again}</button>
      </Results>
    );
  };

  const at = lessons.findIndex((l) => l.id === id);
  const l = lessons[at];
  const near = [[ui.prev, lessons[at - 1]], [ui.nextLesson, lessons[at + 1]]] as const;
  const left = parts.find((p) => !results[p]?.done) ?? null;
  const started = parts.some((p) => results[p]?.done);
  const total = part === "warm" ? c.pre.length : part === "quiz" ? c.post.length : part === "estimate" ? c.estimates!.length : part === "follow" ? c.followUps!.length : 0;
  const counting = part === "quiz" ? asking && !picks : part === "warm" ? !picks : total > 0;
  const primary = "sd-btn sd-btn-primary h-12 w-full justify-between gap-3 px-[18px] text-base no-underline lg:h-11 lg:w-auto lg:text-sm";

  const saving = (
    <p role="status" className={clsx("m-0 text-[13px] font-semibold", state === "failed" ? "text-sd-accent-700" : "text-sd-n-700")}>
      {state === "idle" ? "" : ui[state]}
      {state === "failed" && <> <button type="button" onClick={() => void flush()} className="cursor-pointer font-extrabold underline underline-offset-4">{ui.retry}</button></>}
    </p>
  );

  return (
    <div className="sd-a-screen flex w-full max-w-[1200px] flex-1 flex-col lg:flex-none lg:gap-4">
      <div className="flex items-center gap-2 px-3 pt-1 pb-2.5 lg:p-0">
        <BackButton onClick={() => (part ? open(null) : router.push(ADVANCED_PATH))} />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold tracking-[0.08em] uppercase">{id} · {ADVANCED_MODULES[l.module].title}</span>
        <Segmented value={lang} options={[["en", "English"], ["hi", "Hinglish"]]} onChange={setLang} className="w-[164px] flex-none" itemClass="min-h-9 px-2 text-center text-[13px]" />
      </div>
      {(progress === "error" || !save) && <p role="status" className="mx-5 mt-0 mb-3 rounded-xl border-2 border-sd-accent bg-sd-accent-100 px-3.5 py-2.5 text-sm font-semibold lg:m-0">{progress === "error" ? ui.unread : ui.signedOut}</p>}

      <div className={clsx("flex flex-1 flex-col lg:grid lg:items-start lg:gap-x-8", part ? "lg:grid-cols-[minmax(0,820px)]" : "lg:grid-cols-[minmax(0,1fr)_340px]")}>
        <div className="flex min-w-0 flex-1 flex-col lg:col-start-1 lg:row-start-1">
          {/* It stays in the page while a part is open, so the place in the video is kept. */}
          <div hidden={!!part}>
            <div className="overflow-hidden lg:rounded-xl"><LessonPlayer src={src} title={l.title} watermark={email} active={!part} fadeControls /></div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 px-5 lg:px-0">
              <span className="sd-tag sd-tag-neutral rounded-md">{l.minutes} min</span>
              <span className="sd-tag sd-tag-neutral rounded-md">Hinglish audio</span>
            </div>
            <div className="mt-4 flex flex-col gap-4 px-5 lg:mt-5 lg:flex-row lg:items-end lg:justify-between lg:border-t-2 lg:border-sd-divider lg:px-0 lg:pt-4">
              <h1 className="m-0 text-[22px] tracking-[-0.02em] text-balance lg:text-[30px]">{l.title}</h1>
              {left ? <button type="button" onClick={() => open(left)} className={`${primary} flex-none`}>{started ? ui.resume : ui.start}<Icon name="arrowR" size={16} /></button>
                : lessons[at + 1] && <Link href={lessons[at + 1].href} prefetch={false} className={`${primary} flex-none`}>{ui.nextLesson}<Icon name="arrowR" size={16} /></Link>}
            </div>
          </div>

          {part && (
            <div className="flex flex-1 flex-col px-5 pt-1 lg:px-0">
              <StepHeader label={ui.parts[part][0]} n={counting ? Math.min(idx + 1, total) : 0} total={total} />
              <div className="flex min-h-6 items-center pt-1">{saving}</div>
              <div className="flex flex-1 flex-col gap-4 pt-2">
              {(part === "warm" || part === "quiz") && check(part)}
              {part === "build" && c.build && <DiagramBuilder key={`${round}${lang}`} task={c.build} lang={lang} onDone={() => leave("build")} />}
              {part === "estimate" && c.estimates && <EstimateQuiz key={round} items={c.estimates} lang={lang} idx={idx} onIdx={setIdx} onDone={(a) => leave("estimate", inRange(c.estimates!, a))} />}
              {part === "draw" && c.canvas && <DesignCanvas key={round} task={c.canvas} lang={lang} saved={board} onSave={(b) => { setBoard(b); queue({ part: "draw", work: { board: b } }); }} onDone={(n) => leave("draw", n)} />}
              {part === "design" && c.design && <DesignIt key={round} task={c.design} lang={lang} saved={design.text} draft={design.draft} checks={design.ticks} onSave={(text) => keepDesign({ text }, true)} onDraft={(draft) => keepDesign({ draft })} onChecks={(ticks) => keepDesign({ text: design.text, ticks })} onAgain={() => { setDesign({}); setRound((r) => r + 1); }} onContinue={() => leave("design")} />}
              {part === "follow" && c.followUps && <FollowUps key={round} items={c.followUps} lang={lang} idx={idx} onIdx={setIdx} nextLabel={nextOf("follow") ? `${ui.next}: ${ui.parts[nextOf("follow")!][0]}` : ui.all} onDone={(m) => leave("follow", m.filter(Boolean).length)} />}
              {part === "notes" && (
                <div className="flex flex-col gap-6">
                  <CheatsheetBlock c={c} ui={LESSON_UI[lang]} />
                  <InterviewBlock c={c} ui={LESSON_UI[lang]} />
                  <button type="button" onClick={() => leave("notes")} className="sd-btn sd-btn-primary h-[52px] justify-between text-base lg:w-[280px]">{ui.done}<Icon name="check" size={18} /></button>
                </div>
              )}
              </div>
            </div>
          )}
        </div>

        {!part && (
          <div className="mt-6 flex flex-col lg:col-start-2 lg:row-start-1 lg:mt-0 lg:overflow-hidden lg:rounded-xl lg:border-2 lg:border-sd-divider">
            <PanelTabs tabs={[["practice", ui.tabs[0]], ["lessons", `${ui.tabs[1]} (${lessons.length})`]]} value={tab} onChange={setTab} />
            <div data-lesson-panel className={clsx("overflow-y-auto lg:h-[560px]", tab === "lessons" && "h-[440px] overscroll-contain")}>
              {tab === "lessons" ? <LessonList lessons={lessons} id={id} /> : (
                <div className="flex flex-col px-5 py-3.5 lg:px-3.5">
                  <p className="m-0 px-2 pb-2.5 text-[13px] leading-[1.4] text-sd-n-700">{ui.pace}</p>
                  {saving}
                  <ul className="m-0 flex list-none flex-col border-t-2 border-sd-divider p-0">
                    {parts.map((p) => (
                      <li key={p} className="border-b border-sd-divider">
                        <button type="button" onClick={() => open(p)} className={clsx("grid w-full cursor-pointer grid-cols-[24px_1fr_auto] items-center gap-2.5 px-2 py-[9px] text-left text-sm hover:bg-sd-accent-100", p === left && "bg-sd-accent-100")}>
                          <LessonMark done={!!results[p]?.done} cur={p === left} />
                          <span className="flex min-w-0 flex-col"><span className="font-extrabold">{ui.parts[p][0]}</span><span className="text-xs text-sd-n-700">{ui.parts[p][1]}</span></span>
                          {results[p]?.done && <span className="rounded-md bg-sd-n-300 px-1.5 py-px text-xs font-bold">{results[p].score === null ? ui.done : `${results[p].score} / ${results[p].total}`}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {!part && (
        <nav aria-label="Lessons" className="grid gap-3 px-5 pt-6 pb-8 sm:grid-cols-2 lg:px-0 lg:pt-2 lg:pb-0">
          {near.map(([way, x], k) => x && (
            <Link key={way} prefetch={false} href={x.href} className={clsx("flex min-h-16 flex-col justify-center rounded-xl border-2 border-sd-divider px-4 py-2.5 no-underline hover:bg-sd-accent-100", k === 1 && "sm:col-start-2 sm:text-right")}>
              <span className="text-[13px] text-sd-n-700">{way} · {x.id}</span><span className="text-[15px] leading-tight font-extrabold">{x.title}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
