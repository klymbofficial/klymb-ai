"use client";

import clsx from "clsx";
import type { EngineeringCourse } from "@/data/genai-rag/catalog";
import { useState, useTransition } from "react";
import { submitPractice } from "@/app/org/[slug]/(workspace)/learning/[course]/genai-actions";
import type { PublicLab } from "@/lib/trust-ops/scoring";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL } from "../../HiringParts";

/**
 * A lab's five questions, one at a time like System Design's lesson check
 * (user, 22 Dec). Ungraded: submitting all five finishes the lesson, then each
 * question is stepped through again with its explanation.
 */
export function Practice({ course, company, lab, tracked, completed }: {
  course: EngineeringCourse; company?: string; lab: PublicLab; tracked: boolean; completed: boolean;
}) {
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [repeating, setRepeating] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(0);
  const questions = lab.sections.flatMap(s => s.tasks).filter(t => t.kind === "choice");
  const n = questions.length;
  const item = questions[idx];
  const done = feedback.length > 0;
  const last = idx === n - 1;
  const again = () => { setAnswers({}); setFeedback([]); setIdx(0); setRepeating(true); };

  function submit() {
    start(async () => {
      const result = await submitPractice(course, company, lab.slug, answers).catch(() => false);
      if (Array.isArray(result)) { setFeedback(result); setIdx(0); }
      setError(!result);
    });
  }

  if (completed && !repeating && !done) {
    return (
      <section className={clsx(PANEL, "flex flex-wrap items-center justify-between gap-4 p-5")}>
        <div>
          <h2 className="font-bold">✓ Lab questions done</h2>
          <p className="mt-1 text-sm text-muted">Practising again doesn&apos;t change your progress.</p>
        </div>
        <button className={BTN_SECONDARY} type="button" onClick={again}>Practise again</button>
      </section>
    );
  }
  return (
    <section aria-labelledby="practice-title" className={clsx(PANEL, "overflow-hidden")}>
      <header className="border-b border-line/25 px-5 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="practice-title" className="font-bold">Lab questions <span className="font-normal text-muted">· {done ? "review" : "question"} {idx + 1} of {n}</span></h2>
          <span className="text-xs font-semibold text-muted">{tracked ? "Ungraded · needed to finish the lesson" : "Preview · nothing is saved"}</span>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {questions.map((q, k) => (
            <button key={q.id} type="button" tabIndex={-1} onClick={() => (done || answers[q.id] || k <= idx) && setIdx(k)}
              className={clsx("h-1.5 flex-1 rounded-full", k === idx ? "bg-red-strong" : done || answers[q.id] ? "bg-red-strong/40" : "bg-slate-200")} />
          ))}
        </div>
      </header>

      {done && (
        <div role="status" className="flex flex-wrap items-center gap-3 border-b border-[#cfe6da] bg-[#e4f2ec] px-5 py-3">
          <div className="min-w-[12rem] flex-1"><p className="font-bold">Lab complete</p><p className="text-sm">Compare your answers with the explanations below.</p></div>
          <button type="button" onClick={again} className={BTN_SECONDARY}>Practise again</button>
        </div>
      )}
      {error && <p role="alert" className="border-b border-[#f0c9c9] bg-[#f6e4e4] px-5 py-3 text-sm text-[#7a1f1f]">Couldn&apos;t submit the lab. Your answers are still here: try again.</p>}

      <fieldset key={item.id} disabled={pending || done} className="min-w-0 px-5 py-4">
        <legend className="sr-only">Question {idx + 1}</legend>
        <p className="font-semibold">{item.prompt}</p>
        <div role="radiogroup" aria-label={item.prompt} className="mt-3 flex flex-col gap-2">
          {item.options.map(option => {
            const mine = answers[item.id] === option.id;
            return (
              <label key={option.id} className={clsx("flex min-h-11 items-start gap-3 rounded-md border px-3 py-2.5 text-sm", !done && "cursor-pointer", mine ? "border-red-strong bg-red-tint" : "border-line/40", !mine && !done && "hover:bg-slate-50")}>
                <input type="radio" name={item.id} value={option.id} checked={mine} className="mt-0.5 size-4 shrink-0 accent-red-strong"
                  onChange={() => setAnswers({ ...answers, [item.id]: option.id })} />
                <span className="min-w-0">{option.label}{done && mine && <span className="ml-2 text-muted">Your answer</span>}</span>
              </label>
            );
          })}
        </div>
        {done && <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm leading-6">{feedback[idx]}</p>}
      </fieldset>

      <footer className="flex items-center justify-between gap-3 border-t border-line/25 px-5 py-3">
        <button type="button" onClick={() => setIdx(idx - 1)} disabled={idx === 0 || pending} className={BTN_SECONDARY}>Back</button>
        {done ? <button type="button" onClick={() => setIdx(idx + 1)} disabled={last} className={BTN_SECONDARY}>Next answer</button>
          : last ? <button type="button" onClick={submit} disabled={pending || questions.some(q => !answers[q.id])} className={BTN_PRIMARY}>{pending ? "Submitting…" : "Submit lab"}</button>
          : <button type="button" onClick={() => setIdx(idx + 1)} disabled={!answers[item.id]} className={BTN_PRIMARY}>Next <span aria-hidden="true">→</span></button>}
      </footer>
    </section>
  );
}
