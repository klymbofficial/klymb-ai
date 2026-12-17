"use client";

import clsx from "clsx";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { submitLab, type SubmitLabResult } from "@/app/org/[slug]/(workspace)/learning/[course]/lab-actions";
import { BTN_PRIMARY, PANEL } from "@/components/company/HiringParts";
import { Inline } from "@/components/company/learn/trust-ops/Inline";
import { LabTools } from "@/components/company/learn/trust-ops/LabTools";
import { TermHelp } from "@/components/company/learn/trust-ops/TermHelp";
import { CaseMediaView } from "@/components/company/learn/trust-ops/MediaView";
import type { CaseFile, Metric } from "@/data/trust-ops/types";
import type { PublicLab, PublicSection, PublicTask, TaskResult } from "@/lib/trust-ops/scoring";
import { mediaHref } from "@/lib/trust-ops/media";
import { onClientLink, type CourseWhere } from "@/lib/trust-ops/where";

/**
 * One scored piece of AI Content Integrity & Trust Operations (user, 15 +
 * 17 Dec): a lab, a module check, the Module 1 assessment or the final. The
 * case files, the tasks and the calculators, then the server's scoring, with
 * the key and an explanation for every task unless the lab hides its key. A timed lab opens its injects one at a time with a clock, like
 * the live exercise. Answers stay in this browser until submitted.
 */

type Answers = Record<string, unknown>;
type Done = Extract<SubmitLabResult, { ok: true }>;

const BTN_GHOST = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-line/60 bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-50";

const MEDIA: Record<CaseFile["media"], string> = { image: "Image", video: "Video", audio: "Audio", text: "Text", ad: "Ad", dashboard: "Dashboard" };
const TONE = { good: "text-[#14532d]", bad: "text-[#7a1f1f]", warn: "text-[#6b3300]", neutral: "text-ink" } as const;
const DOT = { good: "bg-[#15803d]", bad: "bg-[#b91c1c]", warn: "bg-[#d97706]", neutral: "bg-slate-300" } as const;

function CaseCard({ c, href }: { c: CaseFile; href: (name: string) => string }) {
  return (
    <article className="rounded-md border border-line/40 bg-slate-50 p-4">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="rounded bg-ink px-2 py-0.5 text-xs font-bold text-white">{c.ref}</span>
        <h4 className="font-semibold">{c.title}</h4>
        <span className="text-xs uppercase tracking-wide text-muted">{MEDIA[c.media]}</span>
      </header>
      {c.files && c.files.length > 0 && <CaseMediaView files={c.files} href={href} />}
      <p className="mt-2 text-sm"><Inline text={c.description} /></p>
      {c.evidence && (
        <dl className="mt-3 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
          {c.evidence.map((e) => (
            <Fragment key={e.label}>
              <dt className="flex items-center gap-2 text-muted"><span aria-hidden="true" className={clsx("size-2 shrink-0 rounded-full", DOT[e.tone ?? "neutral"])} />{e.label}</dt>
              <dd className={clsx("font-medium", TONE[e.tone ?? "neutral"])}>{e.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </article>
  );
}

function Dashboard({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {metrics.map((m) => (
        <div key={m.label} className={clsx("rounded-md border p-3", m.tone === "bad" ? "border-[#f0c4c4] bg-[#fdf3f3]" : m.tone === "warn" ? "border-[#f3d9bf] bg-[#fdf8f2]" : "border-line/40 bg-white")}>
          <p className="text-xs text-muted">{m.label}</p>
          <p className={clsx("mt-1 text-lg font-bold tabular-nums", TONE[m.tone ?? "neutral"])}>{m.value}</p>
          {m.normal && <p className="text-xs text-muted">Normal: {m.normal}</p>}
        </div>
      ))}
    </div>
  );
}

// ── Tasks ────────────────────────────────────────────────────

function Feedback({ r }: { r: TaskResult }) {
  const full = r.score >= r.max;
  return (
    <div className={clsx("mt-3 rounded-md border-l-4 p-3 text-sm", r.critical ? "border-[#b91c1c] bg-[#fdf3f3]" : full ? "border-[#15803d] bg-[#f1f8f4]" : "border-[#d97706] bg-[#fdf8f2]")}>
      <p className="font-semibold">
        {r.critical ? "Critical error. " : full ? "Right. " : r.score > 0 ? "Partly right. " : "Not quite. "}
        <span className="font-normal text-muted">{r.score} of {r.max} {r.max === 1 ? "point" : "points"}{r.answer ? ` · Answer: ${r.answer}` : ""}</span>
      </p>
      {r.parts && (
        <ul className="mt-2 flex flex-col gap-1">
          {r.parts.map((p, i) => <li key={`${i}-${p.label}`} className="flex gap-2"><span aria-hidden="true" className={p.ok ? "text-[#15803d]" : "text-[#b91c1c]"}>{p.ok ? "✓" : "✗"}</span><span><span className="font-medium">{p.label}</span>: <span className="text-muted">{p.note}</span></span></li>)}
        </ul>
      )}
      {r.calibration && <p className="mt-2 rounded bg-white px-3 py-2 text-sm">{r.calibration}</p>}
      {r.why && <p className="mt-2"><Inline text={r.why} /></p>}
      {r.model && r.model.length > 0 && (
        <div className="mt-2 rounded bg-white p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">A model answer</p>
          <ul className="mt-1 flex flex-col gap-1">{r.model.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function OptionButton({ on, disabled, onClick, label, hint, multi }: { on: boolean; disabled: boolean; onClick: () => void; label: string; hint?: string; multi?: boolean }) {
  return (
    <button type="button" role={multi ? "checkbox" : "radio"} aria-checked={on} disabled={disabled} onClick={onClick} className={clsx("flex w-full items-start gap-3 rounded-md border px-3 py-2 text-left text-sm", on ? "border-red-strong bg-red-tint" : "border-line/50 bg-white hover:bg-slate-50", disabled && "cursor-default")}>
      <span aria-hidden="true" className={clsx("mt-0.5 grid size-4 shrink-0 place-items-center border text-[10px] font-bold", multi ? "rounded" : "rounded-full", on ? "border-red-strong bg-red-strong text-white" : "border-line")}>{on ? "✓" : ""}</span>
      <span><span className="font-medium">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </button>
  );
}

function Chip({ on, disabled, onClick, small, children }: { on: boolean; disabled: boolean; onClick: () => void; small?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} disabled={disabled} onClick={onClick} className={clsx("rounded-full border px-3 font-medium", small ? "min-h-8 text-xs" : "min-h-10 text-sm", on ? "border-red-strong bg-red-strong text-white" : "border-line/50 bg-white hover:bg-slate-50", disabled && "cursor-default")}>
      {children}
    </button>
  );
}

function TaskView({ t, value, set, locked, result, href }: { t: PublicTask; value: unknown; set: (v: unknown) => void; locked: boolean; result?: TaskResult; href: (name: string) => string }) {
  let body: React.ReactNode = null;
  if (t.kind === "tag") {
    const picked = Array.isArray(value) ? (value as string[]) : [];
    body = (
      <div role="group" className="grid gap-2 sm:grid-cols-2">
        {t.options.map((o) => <OptionButton key={o.id} multi on={picked.includes(o.id)} disabled={locked} label={o.label} hint={o.hint} onClick={() => set(picked.includes(o.id) ? picked.filter((x) => x !== o.id) : [...picked, o.id])} />)}
      </div>
    );
  } else if (t.kind === "choice") {
    body = (
      <div role="radiogroup" className="flex flex-col gap-2">
        {t.options.map((o) => <OptionButton key={o.id} on={value === o.id} disabled={locked} label={o.label} hint={o.hint} onClick={() => set(o.id)} />)}
        <TermHelp labels={t.options.filter((o) => !o.hint).map((o) => o.label)} />
      </div>
    );
  } else if (t.kind === "number") {
    body = (
      <label className="inline-flex items-center gap-2 text-sm">
        <span className="sr-only">Your answer</span>
        <input inputMode="decimal" disabled={locked} value={typeof value === "string" ? value : ""} onChange={(e) => set(e.target.value)} className="w-36 rounded-md border border-line/60 px-3 py-2 tabular-nums" placeholder="Your answer" />
        {t.unit && <span className="text-muted">{t.unit}</span>}
      </label>
    );
  } else if (t.kind === "sort") {
    const a = (value ?? {}) as Record<string, { bucket?: string; confidence?: string }>;
    const put = (item: string, patch: { bucket?: string; confidence?: string }) => set({ ...a, [item]: { ...a[item], ...patch } });
    body = (
      <>
      <TermHelp labels={[...t.buckets.map((b) => b.label), ...(t.confidence ? ["High", "Medium", "Low"] : [])]} />
      <div className="mt-2 flex flex-col divide-y divide-line/25 rounded-md border border-line/40">
        {t.items.map((it) => (
          <div key={it.id} className={clsx("flex flex-col gap-2 p-3", it.files?.length ? "sm:gap-3" : "sm:gap-2.5")}>
            <p className={clsx("text-sm", it.files?.length && "font-bold")}>{it.text}</p>
            {it.files && it.files.length > 0 && <CaseMediaView files={it.files} href={href} small />}
            <div role="radiogroup" aria-label={`Answer for ${it.text}`} className="flex flex-wrap gap-1.5">
              {t.buckets.map((b) => <Chip key={b.id} on={a[it.id]?.bucket === b.id} disabled={locked} onClick={() => put(it.id, { bucket: b.id })}>{b.label}</Chip>)}
            </div>
            {t.confidence && (
              <div role="radiogroup" aria-label={`How sure are you about ${it.text}`} className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-muted">How sure?</span>
                {(["low", "medium", "high"] as const).map((c) => <Chip key={c} small on={a[it.id]?.confidence === c} disabled={locked} onClick={() => put(it.id, { confidence: c })}>{c[0].toUpperCase() + c.slice(1)}</Chip>)}
              </div>
            )}
          </div>
        ))}
      </div>
      </>
    );
  } else if (t.kind === "record") {
    const a = (value ?? {}) as Record<string, string>;
    body = (
      <div className="flex flex-col gap-3">
        {t.fields.map((f) => (
          <label key={f.id} className="flex flex-col gap-1 text-sm">
            <span className="font-medium">{f.label}</span>
            <span className="text-xs text-muted">{f.hint}</span>
            <textarea disabled={locked} rows={f.min > 35 ? 3 : 2} value={a[f.id] ?? ""} onChange={(e) => set({ ...a, [f.id]: e.target.value })} className="rounded-md border border-line/60 px-3 py-2" />
          </label>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold"><Inline text={t.prompt} /></p>
      {body}
      {result && <Feedback r={result} />}
    </div>
  );
}

const answered = (t: PublicTask, v: unknown) => {
  if (v === undefined || v === null || v === "") return false;
  if (t.kind === "tag") return Array.isArray(v) && v.length > 0;
  if (t.kind === "sort") return t.items.every((it) => (v as Record<string, { bucket?: string }>)[it.id]?.bucket);
  if (t.kind === "record") return t.fields.every((f) => ((v as Record<string, string>)[f.id] ?? "").trim().length > 0);
  return true;
};

function SectionView({ s, n, answers, set, locked, results, href }: { s: PublicSection; n: number; answers: Answers; set: (id: string, v: unknown) => void; locked: boolean; results: Map<string, TaskResult> | null; href: (name: string) => string }) {
  return (
    <section aria-labelledby={`s-${n}`} className={clsx(PANEL, "p-5 sm:p-6")}>
      <header>
        {s.at && <p className="text-xs font-bold uppercase tracking-wide text-red-strong">{s.at}</p>}
        <h3 id={`s-${n}`} className="text-lg font-bold">{s.title}</h3>
        <p className="mt-1 text-sm text-muted"><Inline text={s.brief} /></p>
      </header>
      {(s.cases?.length || s.dashboard?.length) ? (
        <div className="mt-4 flex flex-col gap-3">
          {s.dashboard && <Dashboard metrics={s.dashboard} />}
          {s.cases?.map((c) => <CaseCard key={c.ref} c={c} href={href} />)}
        </div>
      ) : null}
      {s.tasks.length > 0 && (
        <ol className="mt-5 flex flex-col gap-6">
          {s.tasks.map((t) => <li key={t.id}><TaskView t={t} value={answers[t.id]} set={(v) => set(t.id, v)} locked={locked} result={results?.get(t.id)} href={href} /></li>)}
        </ol>
      )}
    </section>
  );
}

function Clock({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  return <span className="tabular-nums">{String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}</span>;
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
  return <span className={clsx("tabular-nums", left < 120 && "text-[#b91c1c]")}>{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")} left</span>;
}

/**
 * `nextHref` shows after a pass, labelled `nextLabel`. The lab shown is kept
 * as it was when submitted: the page may hand over the assessment's other
 * form afterwards, which "Try again" then opens.
 */
export function LabRunner({ at, lab: latest, preview, nextHref, nextLabel = "Next", homeHref, homeLabel = "Back to the course" }: { at: CourseWhere; lab: PublicLab; preview: boolean; nextHref: string | null; nextLabel?: string; homeHref: string; homeLabel?: string }) {
  const [lab, setLab] = useState(latest);
  const [answers, setAnswers] = useState<Answers>({});
  const answersRef = useRef(answers);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  const [open, setOpen] = useState(lab.timed ? 1 : lab.sections.length);
  const [started, setStarted] = useState(() => Date.now());
  const [done, setDone] = useState<Done | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);

  const tasks = lab.sections.slice(0, open).flatMap((s) => s.tasks);
  const all = lab.sections.flatMap((s) => s.tasks);
  const left = all.filter((t) => !answered(t, answers[t.id])).length;
  const results = done ? new Map(done.result.tasks.map((r) => [r.id, r])) : null;
  const set = (id: string, v: unknown) => setAnswers((a) => ({ ...a, [id]: v }));

  const submit = () => {
    setError(null);
    start(async () => {
      const out = await submitLab(at, lab.slug, answersRef.current);
      if (!out.ok) { setError(out.message); return; }
      setDone(out);
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
  };
  const again = () => { setLab(latest); setAnswers({}); setDone(null); setError(null); setStarted(Date.now()); setOpen(latest.timed ? 1 : latest.sections.length); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const timeUp = () => { if (!done) submit(); };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <div ref={top} className="scroll-mt-4" />
        {done && (
          <section aria-live="polite" className={clsx(PANEL, "p-5 sm:p-6", done.result.passed ? "border-[#15803d]" : "border-[#d97706]")}>
            <p className={clsx("text-xs font-bold uppercase tracking-wide", done.result.passed ? "text-[#14532d]" : "text-[#6b3300]")}>{done.result.passed ? "Passed" : "Not passed yet"}</p>
            <h2 className="mt-1 text-2xl font-bold tabular-nums">{done.percent}%</h2>
            <p className="text-sm text-muted">{done.result.score} of {done.result.max} points{done.preview ? (onClientLink(at) ? " · Preview score" : " · Preview: not recorded") : done.saved ? " · Saved to your progress" : " · Couldn't be saved; try submitting again"}</p>
            {done.result.critical && <p className="mt-3 rounded-md bg-[#fdf3f3] p-3 text-sm font-semibold text-[#7a1f1f]">A critical error fails the attempt whatever the score, such as acting on a detector score alone. It&apos;s marked below.</p>}
            <ul className="mt-4 flex flex-col gap-1.5 text-sm">
              {done.result.rules.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3">
                  <span className="flex gap-2"><span aria-hidden="true" className={r.met ? "text-[#15803d]" : "text-[#b91c1c]"}>{r.met ? "✓" : "✗"}</span>{r.label}</span>
                  <span className="tabular-nums text-muted">{r.got} / {r.of} · need {r.need}%</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              {done.retry && !(done.result.passed && lab.hideKey) && <button type="button" onClick={again} className={BTN_GHOST}>Try again</button>}
              {done.result.passed && nextHref && <Link href={nextHref} className={BTN_PRIMARY}>{nextLabel} <span aria-hidden="true">→</span></Link>}
              {!(done.result.passed && nextHref === homeHref) && <Link href={homeHref} className={BTN_GHOST}>{homeLabel}</Link>}
            </div>
            <p className="mt-3 text-xs text-muted">{lab.hideKey ? "Below, each item shows whether you got it right. The answers stay hidden, so the assessment stays fair for everyone." : "The key and an explanation are under every task below."}</p>
          </section>
        )}

        <section className={clsx(PANEL, "p-5 sm:p-6")}>
          <p className="text-sm"><Inline text={lab.summary} /></p>
          <p className="mt-2 text-sm text-muted"><Inline text={lab.setup} /></p>
          {preview && <p className="mt-3 rounded-md bg-[#e3ecfb] p-3 text-sm text-[#163d7a]">{onClientLink(at) ? "Preview: you can try this and see your score after submitting. It doesn't go on anyone's learner record." : "Preview: you can try this and see your score after submitting, but nothing is recorded."}</p>}
          {lab.limitMinutes && !done && <p className="mt-3 text-sm font-semibold">Time: <Countdown key={started} since={started} minutes={lab.limitMinutes} onEnd={timeUp} /></p>}
          {lab.timed && (
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-semibold">Clock <Clock since={started} /></span>
              <span className="text-muted">Inject {Math.min(open, lab.sections.length)} of {lab.sections.length}</span>
            </p>
          )}
        </section>

        {lab.sections.slice(0, open).map((s, i) => <SectionView key={s.title} s={s} n={i} answers={answers} set={set} locked={!!done || pending} results={results} href={(name) => mediaHref(at, lab.slug, name)} />)}

        {open < lab.sections.length && !done && (
          <div className={clsx(PANEL, "flex flex-wrap items-center justify-between gap-3 p-5")}>
            <p className="text-sm text-muted">Settle this inject, then open the next one. You can still change earlier answers.</p>
            <button type="button" onClick={() => setOpen((o) => o + 1)} className={BTN_PRIMARY}>Next inject: {lab.sections[open].at} <span aria-hidden="true">→</span></button>
          </div>
        )}

        {open >= lab.sections.length && !done && (
          <div className={clsx(PANEL, "flex flex-wrap items-center justify-between gap-3 p-5")}>
            <p className="text-sm text-muted">{left ? `${left} of ${all.length} tasks still unanswered. You can submit anyway; blanks score nothing.` : `All ${tasks.length} tasks answered.`}</p>
            <button type="button" onClick={submit} disabled={pending} className={BTN_PRIMARY}>{pending ? "Checking…" : "Submit"}</button>
          </div>
        )}
        {error && <p role="alert" className="rounded-md bg-[#fdf3f3] p-3 text-sm font-semibold text-[#7a1f1f]">{error}</p>}
      </div>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
        {lab.tools && lab.tools.length > 0 && <LabTools tools={lab.tools} />}
        {lab.reference?.map((r) => (
          <details key={r.title} className="rounded-lg border border-line/30 bg-white p-4 text-sm">
            <summary className="cursor-pointer font-semibold">{r.title}</summary>
            <table className="mt-3 w-full text-left text-xs">
              <thead><tr>{r.head.map((h) => <th key={h} className="border-b border-line/40 pb-1 pr-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{r.rows.map((row, i) => <tr key={i} className="align-top">{row.map((c, j) => <td key={j} className="border-b border-line/20 py-1.5 pr-2">{c}</td>)}</tr>)}</tbody>
            </table>
          </details>
        ))}
      </aside>
    </div>
  );
}
