"use client";

import { useState } from "react";
import { Inline } from "@/components/company/learn/trust-ops/Inline";

/** A lesson's knowledge check (user, 17 Dec): think, then show the workbook's answer. Not scored, nothing saved. */
export function KnowledgeCheck({ no, questions }: { no: string; questions: { q: string; a: string | null }[] }) {
  const [shown, setShown] = useState<Set<number>>(new Set());
  const all = questions.every((x, i) => !x.a || shown.has(i));
  const toggle = (i: number) => setShown((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  return (
    <section data-walk="lesson-kc" aria-label={`Knowledge check ${no}`} className="mt-4 rounded-lg border border-line/30 bg-slate-50 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Knowledge check {no}</h2>
        <button type="button" onClick={() => setShown(all ? new Set() : new Set(questions.map((_, i) => i)))} className="text-sm font-semibold text-[#1f4fd1] hover:underline">{all ? "Hide all answers" : "Show all answers"}</button>
      </div>
      <p className="mt-1 text-sm text-muted">Answer each in your head first, then check. Not scored.</p>
      <ol className="mt-4 flex flex-col gap-3">
        {questions.map((x, i) => (
          <li key={i} className="rounded-md border border-line/30 bg-white p-4">
            <p className="leading-7"><span className="mr-2 font-bold text-red-strong">{i + 1}.</span><Inline text={x.q} /></p>
            {x.a && (
              shown.has(i)
                ? <div className="mt-3 rounded-md bg-[#e7f6ec] p-3 text-sm leading-6 text-[#14532d]"><span className="font-semibold">Answer: </span>{x.a.split("\n\n").map((t, j) => <span key={j} className={j ? "mt-2 block" : undefined}><Inline text={t} /></span>)}</div>
                : null
            )}
            {x.a && <button type="button" aria-expanded={shown.has(i)} onClick={() => toggle(i)} className="mt-2 min-h-9 text-sm font-semibold text-[#1f4fd1] hover:underline">{shown.has(i) ? "Hide answer" : "Show answer"}</button>}
          </li>
        ))}
      </ol>
    </section>
  );
}
