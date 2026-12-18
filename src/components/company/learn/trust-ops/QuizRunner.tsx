"use client";

import clsx from "clsx";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { submitLab, type SubmitLabResult } from "@/app/org/[slug]/(workspace)/learning/[course]/lab-actions";
import { BTN_PRIMARY, PANEL } from "@/components/company/HiringParts";
import { Inline } from "@/components/company/learn/trust-ops/Inline";
import { TermHelp } from "@/components/company/learn/trust-ops/TermHelp";
import { CaseMediaView } from "@/components/company/learn/trust-ops/MediaView";
import type { CaseMedia, Choice } from "@/data/trust-ops/types";
import type { PublicLab, TaskResult } from "@/lib/trust-ops/scoring";
import { mediaHref } from "@/lib/trust-ops/media";
import { onClientLink, type CourseWhere } from "@/lib/trust-ops/where";

/**
 * The required tests of AI Content Integrity (user, 17 Dec): the module
 * checks, the Module 1 assessment and the final, one question per screen.
 * A start screen with the rules (the clock starts there), "Question 5 of 30"
 * with a bar, a grid to jump to any question, "next unanswered", answer
 * buttons instead of dropdowns, a review screen before submitting, then the
 * server's score. Answers stay in this browser until submitted.
 */

type Answers = Record<string, unknown>;
type Done = Extract<SubmitLabResult, { ok: true }>;
type SortValue = Record<string, { bucket?: string; confidence?: string }>;

/** One screen: a choice task, or one item of a sort task. */
interface Question {
  key: string;
  task: string;
  item?: string;
  index: number;
  part: string;
  prompt: string;
  files?: CaseMedia[];
  options: Choice[];
  confidence: boolean;
}

const BTN_GHOST = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line/60 bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-40";
const CONFIDENCE = [{ id: "low", label: "Low" }, { id: "medium", label: "Medium" }, { id: "high", label: "High" }];

function questionsOf(lab: PublicLab): Question[] {
  const out: Question[] = [];
  for (const s of lab.sections) {
    for (const t of s.tasks) {
      if (t.kind === "choice") out.push({ key: t.id, task: t.id, index: 0, part: s.title, prompt: t.prompt, options: t.options, confidence: false });
      else if (t.kind === "sort") {
        t.items.forEach((it, i) => out.push({ key: `${t.id}:${it.id}`, task: t.id, item: it.id, index: i, part: `${s.title} · ${it.text}`, prompt: s.brief, files: it.files, options: t.buckets, confidence: !!t.confidence }));
      }
    }
  }
  return out;
}

function Countdown({ since, minutes, onEnd }: { since: number; minutes: number; onEnd: () => void }) {
  const [now, setNow] = useState(since);
  const ended = useRef(false);
  const left = Math.max(0, Math.ceil((since + minutes * 60_000 - now) / 1000));
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (left === 0 && !ended.current) { ended.current = true; onEnd(); }
  }, [left, onEnd]);
  return <span role="timer" className={clsx("tabular-nums", left < 120 && "font-bold text-[#b91c1c]")}>{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")} left</span>;
}

function Answer({ on, label, n, onClick, disabled }: { on: boolean; label: string; n: number; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={disabled}
      onClick={onClick}
      className={clsx("flex min-h-12 w-full items-center gap-3 rounded-md border-2 px-4 py-2.5 text-left text-sm transition-colors", on ? "border-red-strong bg-red-tint" : "border-line/40 bg-white hover:border-line hover:bg-slate-50")}
    >
      <span aria-hidden="true" className={clsx("grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold tabular-nums", on ? "border-red-strong bg-red-strong text-white" : "border-line/70 text-muted")}>{n}</span>
      <span className="font-medium">{label}</span>
    </button>
  );
}

export function QuizRunner({ at: place, lab: latest, preview, intro, nextHref, nextLabel = "Next", homeHref, homeLabel = "Back to the course", submitAction = submitLab, completes = null }: {
  at: CourseWhere;
  submitAction?: typeof submitLab;
  lab: PublicLab;
  preview: boolean;
  /** Lines for the start screen: pass mark, tries, best so far. */
  intro: string[];
  nextHref: string | null;
  nextLabel?: string;
  homeHref: string;
  homeLabel?: string;
  /** What a pass finishes (user, 17 Dec: a clear "what next"): "Module 3 complete", shown big on passing. */
  completes?: { title: string; body: string } | null;
}) {
  const [lab, setLab] = useState(latest);
  const qs = useMemo(() => questionsOf(lab), [lab]);
  const [started, setStarted] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const [review, setReview] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const answersRef = useRef(answers);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  const [done, setDone] = useState<Done | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [showGrid, setShowGrid] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const valueOf = useCallback((q: Question, a: Answers = answers) => {
    if (!q.item) return { bucket: typeof a[q.task] === "string" ? (a[q.task] as string) : undefined, confidence: undefined };
    return ((a[q.task] ?? {}) as SortValue)[q.item] ?? {};
  }, [answers]);
  const isAnswered = (q: Question) => !!valueOf(q).bucket;
  const answeredCount = qs.filter(isAnswered).length;
  const unanswered = qs.map((q, i) => (isAnswered(q) ? -1 : i)).filter((i) => i >= 0);

  const pick = (q: Question, patch: { bucket?: string; confidence?: string }) => {
    setAnswers((a) => {
      if (!q.item) return { ...a, [q.task]: patch.bucket };
      const cur = (a[q.task] ?? {}) as SortValue;
      return { ...a, [q.task]: { ...cur, [q.item]: { ...cur[q.item], ...patch } } };
    });
  };

  const scrollTop = () => requestAnimationFrame(() => {
    const r = top.current?.getBoundingClientRect();
    if (r && r.top < 0) top.current?.scrollIntoView({ block: "start" });
  });
  const go = (i: number) => { setReview(false); setShowGrid(false); setAt(Math.max(0, Math.min(qs.length - 1, i))); scrollTop(); };
  const nextUnanswered = () => {
    const after = unanswered.find((i) => i > at) ?? unanswered[0];
    if (after !== undefined) go(after);
  };

  const submit = useCallback(() => {
    setError(null);
    start(async () => {
      const out = await submitAction(place, lab.slug, answersRef.current);
      if (!out.ok) { setError(out.message); return; }
      setDone(out);
      setReview(false);
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
  }, [place, lab.slug, submitAction]);
  const timeUp = useCallback(() => { if (!done) submit(); }, [done, submit]);
  const again = () => { setLab(latest); setAnswers({}); setDone(null); setError(null); setStarted(null); setAt(0); setReview(false); window.scrollTo({ top: 0 }); };

  const q = qs[at];
  const running = started !== null && !done;

  // Keys while answering: 1–9 pick an answer, ← and → move.
  useEffect(() => {
    if (!running || review || !q) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || el.closest("input, textarea, select, video, audio")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) { pick(q, { bucket: q.options[n - 1].id }); e.preventDefault(); }
      else if (e.key === "ArrowRight") { if (at < qs.length - 1) go(at + 1); else setReview(true); e.preventDefault(); }
      else if (e.key === "ArrowLeft" && at > 0) { go(at - 1); e.preventDefault(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const href = (name: string) => mediaHref(place, lab.slug, name);
  const results = done ? new Map(done.result.tasks.map((r) => [r.id, r])) : null;
  const resultOf = (x: Question): { ok: boolean; r: TaskResult | undefined; note?: string } => {
    const r = results?.get(x.task);
    if (!r) return { ok: false, r };
    if (x.item) { const p = r.parts?.[x.index]; return { ok: !!p?.ok, r, note: p?.note }; }
    return { ok: r.score >= r.max, r };
  };

  const grid = (
    <div>
      <ol className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
        {qs.map((x, i) => {
          const res = done ? resultOf(x) : null;
          return (
            <li key={x.key}>
              <button
                type="button"
                onClick={() => (done ? document.getElementById(`r-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" }) : go(i))}
                aria-label={`Question ${i + 1}${res ? (res.ok ? ", right" : ", not right") : isAnswered(x) ? ", answered" : ", not answered"}`}
                aria-current={!done && !review && i === at ? "step" : undefined}
                className={clsx(
                  "grid aspect-square w-full min-w-8 place-items-center rounded text-xs font-bold tabular-nums",
                  res ? (res.ok ? "bg-[#15803d] text-white" : "bg-[#b91c1c] text-white")
                    : isAnswered(x) ? "bg-ink text-white" : "border border-line/60 bg-white text-muted",
                  !done && !review && i === at && "ring-2 ring-red-strong ring-offset-2",
                )}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
      {!done && (
        <p className="mt-3 flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm bg-ink" />Answered</span>
          <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm border border-line/60" />Not yet</span>
        </p>
      )}
    </div>
  );

  // ── Start screen ──
  if (started === null && !done) {
    return (
      <section className={clsx(PANEL, "mx-auto max-w-2xl p-6 sm:p-8")}>
        <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{lab.kind === "final" ? "Final assessment" : lab.kind === "assessment" ? "Required assessment" : lab.kind === "lab" ? "Practice lab" : "Required check"}</p>
        <h2 className="mt-1 text-2xl font-bold">{lab.title}</h2>
        <p className="mt-3 text-sm"><Inline text={lab.summary} /></p>
        <ul className="mt-5 flex flex-col divide-y divide-line/20 rounded-md border border-line/30 text-sm">
          <li className="flex justify-between gap-3 px-4 py-2.5"><span className="text-muted">Questions</span><span className="font-semibold tabular-nums">{qs.length}</span></li>
          <li className="flex justify-between gap-3 px-4 py-2.5"><span className="text-muted">Time</span><span className="font-semibold">{lab.limitMinutes ? `${lab.limitMinutes} minutes, starts when you press Start` : "No time limit"}</span></li>
          {intro.map((line) => { const [k, v] = line.split("|"); return <li key={line} className="flex justify-between gap-3 px-4 py-2.5"><span className="text-muted">{k}</span><span className="text-right font-semibold">{v}</span></li>; })}
        </ul>
        <ul className="mt-5 flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted">
          <li>One question at a time. Move with Next and Back, or jump to any question from the grid.</li>
          <li>Pick an answer by tapping it, or press 1–{Math.max(...qs.map((x) => x.options.length))} on a keyboard.</li>
          <li>You can review every answer before you submit.{lab.limitMinutes ? " When time runs out, your answers are submitted as they stand." : ""}</li>
          {lab.hideKey && <li>After submitting you see your score and which answers were right. The answers themselves stay hidden.</li>}
        </ul>
        {preview && <p className="mt-5 rounded-md bg-[#e3ecfb] p-3 text-sm text-[#163d7a]">{onClientLink(place) ? "Preview: you can try this and see your score. It doesn't go on anyone's learner record." : "Preview: you can try this and see your score, but nothing is recorded."}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => { setStarted(Date.now()); setAt(0); }} className={clsx(BTN_PRIMARY, "min-h-11 px-6")}>Start <span aria-hidden="true">→</span></button>
          <Link href={homeHref} className={BTN_GHOST}>{homeLabel}</Link>
        </div>
      </section>
    );
  }

  // ── Result ──
  if (done) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <div ref={top} className="scroll-mt-4" />
          {done.result.passed && completes && (
            <section role="status" className="flex flex-col gap-4 rounded-lg border-2 border-[#15803d] bg-[#e7f6ec] p-5 text-[#14532d] sm:flex-row sm:items-center sm:p-6">
              <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-[#15803d] text-2xl font-bold text-white">✓</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-bold">{completes.title}</h2>
                <p className="mt-1">{completes.body}</p>
              </div>
              {nextHref && <Link href={nextHref} className={clsx(BTN_PRIMARY, "min-h-11 shrink-0 px-5")}>{nextLabel} <span aria-hidden="true">→</span></Link>}
            </section>
          )}
          <section aria-live="polite" className={clsx(PANEL, "p-5 sm:p-6", done.result.passed ? "border-[#15803d]" : "border-[#d97706]")}>
            <p className={clsx("text-xs font-bold uppercase tracking-wide", done.result.passed ? "text-[#14532d]" : "text-[#6b3300]")}>{done.result.passed ? "Passed" : "Not passed yet"}</p>
            <h2 className="mt-1 text-3xl font-bold tabular-nums">{done.percent}%</h2>
            <p className="text-sm text-muted">{done.result.score} of {done.result.max} points{done.preview ? (onClientLink(place) ? " · Preview score" : " · Preview: not recorded") : done.saved ? " · Saved to your progress" : " · Couldn't be saved; try submitting again"}</p>
            <ul className="mt-4 flex flex-col gap-1.5 text-sm">
              {done.result.rules.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3">
                  <span className="flex gap-2"><span aria-hidden="true" className={r.met ? "text-[#15803d]" : "text-[#b91c1c]"}>{r.met ? "✓" : "✗"}</span>{r.label}</span>
                  <span className="tabular-nums text-muted">{r.got} / {r.of} · need {r.need}%</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              {done.result.passed && nextHref && <Link href={nextHref} className={BTN_PRIMARY}>{nextLabel} <span aria-hidden="true">→</span></Link>}
              {done.retry && !done.result.passed && <button type="button" onClick={again} className={BTN_PRIMARY}>Try again</button>}
              {done.retry && done.result.passed && !lab.hideKey && <button type="button" onClick={again} className={BTN_GHOST}>Try again</button>}
              {!(done.result.passed && nextHref === homeHref) && <Link href={homeHref} className={BTN_GHOST}>{homeLabel}</Link>}
            </div>
            {!done.result.passed && done.retry && <p className="mt-4 rounded-md bg-[#fdf8f2] p-3 text-sm text-[#6b3300]"><strong>What next:</strong> look at the questions marked ✗ below{lab.hideKey ? "" : " and read why"}, then press Try again. {lab.hideKey ? "Review the topics you missed before retrying." : "You can try as often as you need."}</p>}
            <p className="mt-3 text-xs text-muted">{lab.hideKey ? "Each question below shows whether you got it right. The answers stay hidden, so the assessment stays fair for everyone." : "Each question below shows the right answer and why."}</p>
          </section>
          <ol className="flex flex-col gap-3">
            {qs.map((x, i) => {
              const { ok, r, note } = resultOf(x);
              const mine = valueOf(x).bucket;
              return (
                <li key={x.key} id={`r-${i}`} className={clsx(PANEL, "scroll-mt-4 border-l-4 p-4", ok ? "border-l-[#15803d]" : "border-l-[#b91c1c]")}>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Question {i + 1} · {ok ? "Right" : "Not right"}</p>
                  <p className="mt-1 text-sm font-semibold"><Inline text={x.item ? x.part : x.prompt} /></p>
                  <p className="mt-1 text-sm"><span className="text-muted">Your answer:</span> {mine ? x.options.find((o) => o.id === mine)?.label ?? mine : <em>none</em>}</p>
                  {!lab.hideKey && r && !x.item && <>{r.answer && <p className="mt-1 text-sm"><span className="text-muted">Answer:</span> {r.answer}</p>}{r.why && <p className="mt-2 text-sm text-muted"><Inline text={r.why} /></p>}</>}
                  {!lab.hideKey && x.item && note && <p className="mt-1 text-sm text-muted">{note}</p>}
                </li>
              );
            })}
          </ol>
        </div>
        <aside className={clsx(PANEL, "p-4 lg:sticky lg:top-6")}>
          <h3 className="mb-3 text-sm font-bold">Your answers</h3>
          {grid}
        </aside>
      </div>
    );
  }

  // ── Answering ──
  const v = q ? valueOf(q) : {};
  const pct = Math.round((answeredCount / qs.length) * 100);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div ref={top} className="scroll-mt-4" />
        <div className={clsx(PANEL, "sticky top-0 z-10 p-4")}>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
            <span className="font-bold">{review ? "Review your answers" : `Question ${at + 1} of ${qs.length}`}</span>
            <span className="flex items-center gap-4 text-muted">
              <span className="tabular-nums">{answeredCount} of {qs.length} answered</span>
              {lab.limitMinutes && started !== null && <Countdown since={started} minutes={lab.limitMinutes} onEnd={timeUp} />}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Questions answered" aria-valuenow={answeredCount} aria-valuemin={0} aria-valuemax={qs.length}>
            <div className="h-full rounded-full bg-red-strong transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 lg:hidden">
            <button type="button" onClick={() => setShowGrid((s) => !s)} aria-expanded={showGrid} className="min-h-9 rounded-md border border-line/50 px-3 text-xs font-semibold">{showGrid ? "Hide questions" : "All questions"}</button>
            {unanswered.length > 0 && <button type="button" onClick={nextUnanswered} className="min-h-9 rounded-md border border-line/50 px-3 text-xs font-semibold">Next unanswered ({unanswered.length})</button>}
          </div>
          {showGrid && <div className="mt-3 lg:hidden">{grid}</div>}
        </div>

        {review ? (
          <section className={clsx(PANEL, "p-5 sm:p-6")}>
            <h2 className="text-lg font-bold">{unanswered.length ? `${unanswered.length} ${unanswered.length === 1 ? "question is" : "questions are"} still unanswered` : "Every question is answered"}</h2>
            <p className="mt-1 text-sm text-muted">{unanswered.length ? "Blank answers score nothing. Go back to them, or submit as it stands." : "Check any answer from the grid, or submit now."}</p>
            {unanswered.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {unanswered.map((i) => <li key={i}><button type="button" onClick={() => go(i)} className="min-h-10 rounded-md border border-line/60 px-3 text-sm font-semibold hover:bg-slate-50">Question {i + 1}</button></li>)}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={submit} disabled={pending} className={clsx(BTN_PRIMARY, "min-h-11 px-6")}>{pending ? "Checking…" : "Submit answers"}</button>
              <button type="button" onClick={() => go(qs.length - 1)} className={BTN_GHOST}><span aria-hidden="true">←</span> Back to the questions</button>
            </div>
          </section>
        ) : q && (
          <section aria-labelledby="q-prompt" className={clsx(PANEL, "p-5 sm:p-6")}>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">{q.part}</p>
            <h2 id="q-prompt" className={clsx("mt-1", q.item ? "text-sm text-muted" : "font-semibold")}><Inline text={q.prompt} /></h2>
            {q.files && q.files.length > 0 && <div className="mt-3"><CaseMediaView key={q.key} files={q.files} href={href} stage /></div>}
            <div role="radiogroup" aria-labelledby="q-prompt" className="mt-4 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, i) => <Answer key={o.id} n={i + 1} on={v.bucket === o.id} label={o.label} disabled={pending} onClick={() => pick(q, { bucket: o.id })} />)}
            </div>
            <TermHelp labels={[...q.options.map((o) => o.label), ...(q.confidence ? CONFIDENCE.map((c) => c.label) : [])]} />
            {q.confidence && (
              <div className="mt-4">
                <p className="text-sm font-semibold">How sure are you? <span className="font-normal text-muted">Not scored</span></p>
                <div role="radiogroup" aria-label="How sure are you" className="mt-2 inline-flex overflow-hidden rounded-md border border-line/50">
                  {CONFIDENCE.map((c) => (
                    <button key={c.id} type="button" role="radio" aria-checked={v.confidence === c.id} onClick={() => pick(q, { confidence: c.id })} className={clsx("min-h-10 border-l border-line/40 px-4 text-sm first:border-l-0", v.confidence === c.id ? "bg-ink font-semibold text-white" : "bg-white hover:bg-slate-50")}>{c.label}</button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {!review && (
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className={BTN_GHOST}><span aria-hidden="true">←</span> Back</button>
            {at < qs.length - 1
              ? <button type="button" onClick={() => go(at + 1)} className={clsx(BTN_PRIMARY, "min-h-11 px-6")}>Next <span aria-hidden="true">→</span></button>
              : <button type="button" onClick={() => { setReview(true); scrollTop(); }} className={clsx(BTN_PRIMARY, "min-h-11 px-6")}>Review and submit</button>}
          </div>
        )}
        {error && <p role="alert" className="rounded-md bg-[#fdf3f3] p-3 text-sm font-semibold text-[#7a1f1f]">{error}</p>}
      </div>

      <aside className={clsx(PANEL, "hidden p-4 lg:sticky lg:top-6 lg:block")}>
        <h3 className="mb-3 text-sm font-bold">Questions</h3>
        {grid}
        <div className="mt-4 flex flex-col gap-2">
          {unanswered.length > 0 && <button type="button" onClick={nextUnanswered} className={clsx(BTN_GHOST, "w-full min-h-10")}>Next unanswered ({unanswered.length})</button>}
          <button type="button" onClick={() => { setReview(true); scrollTop(); }} className={clsx(BTN_GHOST, "w-full min-h-10")}>Review and submit</button>
        </div>
      </aside>
    </div>
  );
}
