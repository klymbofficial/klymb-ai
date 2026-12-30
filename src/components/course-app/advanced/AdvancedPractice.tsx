"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { AdvancedPractice as Practice } from "@/data/system-design/advanced-practice";
import type { Lang } from "@/data/system-design/types";
import { partsOf, totalOf, type LessonProgress, type PracticePart as Part, type PracticeSave, type PracticeWork } from "@/lib/advanced-progress";
import { pad } from "@/lib/course-app";
import { Icon } from "../icons";
import { DesignCanvas } from "../lesson/DesignCanvas";
import { DesignIt } from "../lesson/DesignIt";
import { DiagramBuilder } from "../lesson/DiagramBuilder";
import { EstimateQuiz } from "../lesson/EstimateQuiz";
import { FollowUps } from "../lesson/FollowUps";
import { Questions, Results } from "../lesson/LessonCheck";
import { CheatsheetBlock, InterviewBlock, UI as LESSON_UI, inRange } from "../lesson/Practice";
import { useSavedPractice } from "./useSavedPractice";

const UI = {
  en: {
    pace: "Practice at your own pace. Start with any part, and repeat it as often as you like.",
    all: "All parts", next: "Next part", again: "Do it again", done: "Done", back: "Back to all parts", best: "Best",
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
    all: "Saare parts", next: "Agla part", again: "Dobara karo", done: "Ho gaya", back: "Saare parts par wapas", best: "Best",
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

/**
 * One Advanced lesson's practice. Self-paced, unlike the 21-day course: every
 * part is open from the start, in any order. Finished parts, best scores, the
 * drawing and the written answer are saved through `save`; without it (not
 * signed in, or `progress` couldn't be read) they last while the page is open.
 */
export function AdvancedPractice({ id, title, practice, progress, save, video }: {
  id: string; title: string; practice: Record<Lang, Practice>;
  /** What was saved before. "error" when it couldn't be read. */
  progress?: LessonProgress | "error"; save?: (change: PracticeSave) => Promise<boolean>;
  /** The lesson's player. It stays in the page while a part is open, so the place in the video is kept. */
  video?: ReactNode;
}) {
  const before = progress === "error" ? undefined : progress;
  const { state, queue, flush } = useSavedPractice(progress === "error" ? undefined : save);
  const [lang, setLang] = useState<Lang>("en");
  const [part, setPart] = useState<Part | null>(null);
  const [results, setResults] = useState(() => before?.parts ?? {});
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<number[] | null>(null);
  const [round, setRound] = useState(0);
  const [board, setBoard] = useState(before?.board);
  const [design, setDesign] = useState<PracticeWork>(before?.design ?? {});

  const c = practice[lang];
  const ui = UI[lang];
  const parts = partsOf(c);

  const player = useRef<HTMLDivElement>(null);
  // A part takes the video's place on screen, so the video stops.
  useEffect(() => { if (part) player.current?.querySelector("video")?.pause(); }, [part]);
  const open = (p: Part | null) => { setPart(p); setIdx(0); setPicks(null); setRound((r) => r + 1); window.scrollTo({ top: 0 }); };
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
    if (!picks) return <Questions key={round} questions={questions} lang={lang} idx={Math.min(idx, questions.length - 1)} busy={false} error="" onIdx={setIdx} onDone={(n) => { setPicks(n); finish(p, questions.filter((q, k) => q.choices[n[k]]?.best).length); }} />;
    return (
      <Results questions={questions} lang={lang} picks={picks} hasNext={false} selfPaced>
        {onward(p)}
        <button type="button" onClick={() => open(p)} className="cursor-pointer text-sm font-bold text-sd-bg underline underline-offset-4">{ui.again}</button>
      </Results>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-5 px-5 py-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <span className="sd-kicker text-sd-accent-700">Advanced System Design · {id}</span>
          <h1 className="m-0 mt-1 text-[26px] leading-[1.1] tracking-[-0.03em] text-balance lg:text-[34px]">{title}</h1>
        </div>
        <div role="group" aria-label="Language" className="flex flex-none rounded-lg border-2 border-sd-divider p-0.5">
          {(["en", "hi"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={clsx("min-h-9 cursor-pointer rounded-md px-2.5 text-[13px] font-extrabold", lang === l ? "bg-sd-ink text-sd-bg" : "text-sd-n-800")}>{l === "en" ? "English" : "Hinglish"}</button>
          ))}
        </div>
      </header>

      {progress === "error" || !save ? (
        <p role="status" className="m-0 rounded-xl bg-sd-surface px-3.5 py-2.5 text-sm font-semibold">{progress === "error" ? ui.unread : ui.signedOut}</p>
      ) : (
        <p role="status" className={clsx("m-0 -mt-3 min-h-5 text-[13px] font-semibold", state === "failed" ? "text-sd-accent-700" : "text-sd-n-700")}>
          {state === "idle" ? "" : ui[state]}
          {state === "failed" && <> <button type="button" onClick={() => void flush()} className="cursor-pointer font-extrabold underline underline-offset-4">{ui.retry}</button></>}
        </p>
      )}

      {video && <div ref={player} hidden={!!part}>{video}</div>}

      {!part && (
        <>
          <p className="m-0 text-[15px] leading-[1.45] text-sd-n-800">{ui.pace}</p>
          <ul className="m-0 flex list-none flex-col border-t-2 border-sd-divider p-0">
            {parts.map((p, i) => (
              <li key={p} className="border-b border-sd-divider">
                <button type="button" onClick={() => open(p)} className="grid min-h-[68px] w-full cursor-pointer grid-cols-[36px_1fr_auto_18px] items-center gap-3 py-3 text-left hover:bg-sd-ink/4">
                  <span className="text-[20px] font-extrabold text-sd-n-500">{pad(i + 1)}</span>
                  <span className="flex min-w-0 flex-col"><span className="text-[17px] leading-tight font-extrabold">{ui.parts[p][0]}</span><span className="text-[13px] text-sd-n-700">{ui.parts[p][1]}</span></span>
                  {results[p]?.done && <span className="sd-tag sd-tag-accent rounded-md">{results[p].score === null ? ui.done : `${ui.best} ${results[p].score} / ${results[p].total}`}</span>}
                  <span className="col-start-4 text-sd-n-600"><Icon name="arrowR" size={16} /></span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {part && (
        <main className="flex flex-1 flex-col gap-4">
          <button type="button" onClick={() => open(null)} className="sd-btn sd-btn-ghost h-10 gap-1.5 self-start px-0"><Icon name="chevL" size={16} />{ui.back}</button>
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
        </main>
      )}
    </div>
  );
}
