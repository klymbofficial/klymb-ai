"use client";

import type { EngineeringCourse } from "@/data/genai-rag/catalog";
import { useState, useTransition } from "react";
import { submitPractice } from "@/app/org/[slug]/(workspace)/learning/[course]/genai-actions";
import type { PublicLab } from "@/lib/trust-ops/scoring";
import { BTN_PRIMARY } from "../../HiringParts";

export function Practice({ course, company, lab, tracked, completed }: {
  course: EngineeringCourse; company?: string; lab: PublicLab; tracked: boolean; completed: boolean;
}) {
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [repeating, setRepeating] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const questions = lab.sections.flatMap(s => s.tasks).filter(t => t.kind === "choice");
  function submit() {
    start(async () => {
      const result = await submitPractice(course, company, lab.slug, answers).catch(() => false);
      if (Array.isArray(result)) setFeedback(result);
      setError(!result);
    });
  }
  if (completed && !repeating && !feedback.length) {
    return (
      <div className="mt-7 border-t border-line/25 pt-6">
        <h3 className="text-lg font-bold">✓ Lab questions · Completed</h3>
        <p className="mt-1 text-sm text-muted">Your completion is saved. You can practice again without affecting your progress.</p>
        <button className={`${BTN_PRIMARY} mt-4`} type="button" onClick={() => setRepeating(true)}>Practice again</button>
      </div>
    );
  }
  return (
    <form className="mt-7 border-t border-line/25 pt-6" onSubmit={e => { e.preventDefault(); submit(); }}>
      <h3 className="text-lg font-bold">Lab questions · {completed || feedback.length ? "Completed" : "Required"}</h3>
      <p className="mt-1 text-sm text-muted">Answer all five questions. This lab is ungraded. {tracked ? "Only completion is recorded." : "Preview submissions are not saved."}</p>
      {questions.map((item, i) => (
        <fieldset key={item.id} disabled={pending || !!feedback.length} className="mt-6 min-w-0">
          <legend className="mb-2 font-semibold">{i + 1}. {item.prompt}</legend>
          {item.options.map(option => (
            <label key={option.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md p-2 text-sm hover:bg-slate-50 has-checked:bg-red-tint">
              <input type="radio" required name={item.id} value={option.id} checked={answers[item.id] === option.id}
                onChange={() => setAnswers({ ...answers, [item.id]: option.id })} />
              {option.label}
            </label>
          ))}
          {feedback[i] && <p className="mt-2 rounded-md bg-slate-50 p-3 text-sm">{feedback[i]}</p>}
        </fieldset>
      ))}
      {feedback.length ? <p role="status" className="mt-5 font-semibold">✓ Lab complete. Review the explanations above.</p> :
        <button className={`${BTN_PRIMARY} mt-5`} disabled={pending || Object.keys(answers).length !== questions.length} type="submit">
          {pending ? "Submitting…" : "Submit lab"} · {Object.keys(answers).length} of {questions.length} answered
        </button>}
      {error && <p role="alert" className="mt-3">Couldn’t submit the lab. Check your answers and try again.</p>}
    </form>
  );
}
