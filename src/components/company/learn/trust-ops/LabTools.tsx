"use client";

import { useState } from "react";
import type { Tool } from "@/data/trust-ops/types";
import { baseRate, kappa, surgeCost, wilson } from "@/lib/trust-ops/scoring";

/**
 * The calculators beside a lab (user, 15 Dec; the outline's "pre-built
 * calculator"): learners read the output instead of doing the formulas by
 * hand. Each keeps its own inputs; nothing here is scored or saved.
 */

const num = (s: string) => {
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
const fmt = (x: number, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString("en-GB");

function Field({ label, value, onChange, suffix }: { label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  return (
    <label className="flex items-center justify-between gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <span className="inline-flex items-center gap-1">
        <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="w-24 rounded border border-line/50 px-2 py-1 text-right tabular-nums" />
        {suffix && <span className="w-4 text-xs text-muted">{suffix}</span>}
      </span>
    </label>
  );
}

function Out({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-3 flex flex-col gap-1 rounded-md bg-slate-50 p-3 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3"><dt className="text-muted">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>
      ))}
    </dl>
  );
}

function BaseRate() {
  const [queue, setQueue] = useState("1000");
  const [prev, setPrev] = useState("2");
  const [hit, setHit] = useState("95");
  const [fa, setFa] = useState("5");
  const r = baseRate(num(queue), num(prev) / 100, num(hit) / 100, num(fa) / 100);
  return (
    <>
      <div className="flex flex-col gap-2">
        <Field label="Items in the queue" value={queue} onChange={setQueue} />
        <Field label="Share that are fakes" value={prev} onChange={setPrev} suffix="%" />
        <Field label="Fakes it catches" value={hit} onChange={setHit} suffix="%" />
        <Field label="Real items it wrongly flags" value={fa} onChange={setFa} suffix="%" />
      </div>
      <Out rows={[["Fakes flagged", fmt(r.trueFlags)], ["Real items flagged", fmt(r.falseFlags)], ["Flags that are right", pct(r.rightShare)], ["Flags that are wrong", pct(1 - r.rightShare)]]} />
    </>
  );
}

function RateRange() {
  const [k, setK] = useState("6");
  const [n, setN] = useState("300");
  const w = wilson(num(k), num(n));
  return (
    <>
      <div className="flex flex-col gap-2">
        <Field label="Count (e.g. wrong flags)" value={k} onChange={setK} />
        <Field label="Out of (sample size)" value={n} onChange={setN} />
      </div>
      <Out rows={[["Rate", num(n) ? pct(num(k) / num(n), 2) : "—"], ["95% range, low", pct(w.low, 2)], ["95% range, high", pct(w.high, 2)]]} />
    </>
  );
}

function PrecisionRecall() {
  const [tp, setTp] = useState("176");
  const [fp, setFp] = useState("6");
  const [fn, setFn] = useState("24");
  const p = num(tp) + num(fp) ? num(tp) / (num(tp) + num(fp)) : 0;
  const r = num(tp) + num(fn) ? num(tp) / (num(tp) + num(fn)) : 0;
  return (
    <>
      <div className="flex flex-col gap-2">
        <Field label="Violating, flagged (caught)" value={tp} onChange={setTp} />
        <Field label="Acceptable, flagged (wrong flag)" value={fp} onChange={setFp} />
        <Field label="Violating, not flagged (missed)" value={fn} onChange={setFn} />
      </div>
      <Out rows={[["Precision", pct(p)], ["Recall", pct(r)], ["Miss rate", pct(1 - r)]]} />
    </>
  );
}

function Kappa() {
  const [yy, setYy] = useState("12");
  const [yn, setYn] = useState("2");
  const [ny, setNy] = useState("3");
  const [nn, setNn] = useState("13");
  const total = num(yy) + num(yn) + num(ny) + num(nn);
  return (
    <>
      <div className="flex flex-col gap-2">
        <Field label="Both said violating" value={yy} onChange={setYy} />
        <Field label="A violating, B not" value={yn} onChange={setYn} />
        <Field label="A not, B violating" value={ny} onChange={setNy} />
        <Field label="Both said not" value={nn} onChange={setNn} />
      </div>
      <Out rows={[["Raw agreement", total ? pct((num(yy) + num(nn)) / total) : "—"], ["Cohen's kappa", total ? kappa(num(yy), num(yn), num(ny), num(nn)).toFixed(2) : "—"]]} />
    </>
  );
}

function SurgeCost() {
  const [items, setItems] = useState("20000");
  const [human, setHuman] = useState("4");
  const [ai, setAi] = useState("0.002");
  const [rev, setRev] = useState("0.40");
  const [rate, setRate] = useState("60");
  const r = surgeCost(num(items), num(human) / 100, num(ai), num(rev), num(rate));
  return (
    <>
      <div className="flex flex-col gap-2">
        <Field label="Items an hour" value={items} onChange={setItems} />
        <Field label="Share sent to humans" value={human} onChange={setHuman} suffix="%" />
        <Field label="Cost per AI call" value={ai} onChange={setAi} suffix="$" />
        <Field label="Cost per human review" value={rev} onChange={setRev} suffix="$" />
        <Field label="Reviews per reviewer-hour" value={rate} onChange={setRate} />
      </div>
      <Out rows={[["Human reviews an hour", fmt(r.humanItems, 0)], ["Hourly cost", `$${fmt(r.cost, 2)}`], ["Reviewers needed", String(r.reviewers)]]} />
    </>
  );
}

const TOOLS: Record<Tool, { title: string; note: string; C: () => React.ReactElement }> = {
  "base-rate": { title: "Base-rate calculator", note: "How many detector flags are likely right.", C: BaseRate },
  "rate-range": { title: "Rate and 95% range", note: "Wilson range: how sure a rate from a small sample is.", C: RateRange },
  "precision-recall": { title: "Precision and recall", note: "From the counts in one language's sample.", C: PrecisionRecall },
  kappa: { title: "Agreement (kappa)", note: "Two reviewers' yes/no labels on the same items.", C: Kappa },
  "surge-cost": { title: "Surge cost", note: "Hourly cost and reviewers for a queue.", C: SurgeCost },
};

export function LabTools({ tools }: { tools: readonly Tool[] }) {
  return (
    <div className="flex flex-col gap-3">
      {tools.map((t) => {
        const { title, note, C } = TOOLS[t];
        return (
          <details key={t} open className="rounded-lg border border-line/30 bg-white p-4">
            <summary className="cursor-pointer font-semibold">{title}</summary>
            <p className="mb-3 mt-1 text-xs text-muted">{note}</p>
            <C />
          </details>
        );
      })}
    </div>
  );
}
