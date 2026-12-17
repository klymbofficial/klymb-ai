/**
 * Scoring the Trust Operations labs (user, 15 Dec): pure, so the server
 * action, the page and tests/trust-ops-labs.test.ts agree. The browser only
 * ever gets `publicLab()`, with every answer key and explanation removed; a
 * submission is scored here against the full lab, and only then does the
 * learner see the key, task by task.
 */

import type { ChoiceTask, Lab, NumberTask, RecordTask, Section, SortTask, TagTask, Task } from "@/data/trust-ops/types";

// ── What the browser gets ────────────────────────────────────

type Strip<T> = Omit<T, "key" | "why" | "critical" | "model" | "itemWhy">;
export type PublicTask = Strip<TagTask> | Strip<SortTask> | Strip<NumberTask> | Strip<ChoiceTask> | Strip<RecordTask>;
export type PublicSection = Omit<Section, "tasks"> & { tasks: PublicTask[] };
export type PublicLab = Omit<Lab, "sections"> & { sections: PublicSection[] };

function stripTask(t: Task): PublicTask {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { key, why, ...rest } = t as Task & { key: unknown };
  const out = { ...rest } as Record<string, unknown>;
  delete out.critical;
  delete out.model;
  delete out.itemWhy;
  return out as PublicTask;
}

export function publicLab(lab: Lab): PublicLab {
  return { ...lab, sections: lab.sections.map((s) => ({ ...s, tasks: s.tasks.map(stripTask) })) };
}

// ── Answers ──────────────────────────────────────────────────

export type SortAnswer = Record<string, { bucket: string; confidence?: string }>;
export type Answer = string[] | SortAnswer | string | Record<string, string>;
export type Answers = Record<string, Answer>;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const MAX_TEXT = 4000;

/**
 * What a learner sent, kept only where it fits a task of this lab: unknown
 * tasks, options and buckets are dropped and text is capped, so what is stored
 * is small and shaped like the lab.
 */
export function readAnswers(lab: Lab, raw: unknown): Answers {
  const out: Answers = {};
  if (!isRecord(raw)) return out;
  for (const t of allTasks(lab)) {
    const v = raw[t.id];
    if (v === undefined || v === null) continue;
    if (t.kind === "tag" && Array.isArray(v)) {
      const ok = new Set(t.options.map((o) => o.id));
      out[t.id] = [...new Set(v.filter((x): x is string => typeof x === "string" && ok.has(x)))];
    } else if (t.kind === "sort" && isRecord(v)) {
      const buckets = new Set(t.buckets.map((b) => b.id));
      const a: SortAnswer = {};
      for (const item of t.items) {
        const e = v[item.id];
        if (isRecord(e) && typeof e.bucket === "string" && buckets.has(e.bucket)) {
          a[item.id] = { bucket: e.bucket, ...(typeof e.confidence === "string" && ["low", "medium", "high"].includes(e.confidence) ? { confidence: e.confidence } : {}) };
        }
      }
      out[t.id] = a;
    } else if (t.kind === "number" && (typeof v === "string" || typeof v === "number")) {
      out[t.id] = String(v).slice(0, 40);
    } else if (t.kind === "choice" && typeof v === "string" && t.options.some((o) => o.id === v)) {
      out[t.id] = v;
    } else if (t.kind === "record" && isRecord(v)) {
      const a: Record<string, string> = {};
      for (const f of t.fields) if (typeof v[f.id] === "string") a[f.id] = (v[f.id] as string).slice(0, MAX_TEXT);
      out[t.id] = a;
    }
  }
  return out;
}

// ── Scoring ──────────────────────────────────────────────────

export const allTasks = (lab: Lab): Task[] => lab.sections.flatMap((s) => s.tasks);

/** A task's points when it doesn't set its own. */
export function pointsOf(t: Task): number {
  if (t.points !== undefined) return t.points;
  if (t.kind === "sort") return t.items.length;
  if (t.kind === "record") return t.fields.length;
  return 1;
}

/** "12.5", "12,5 %", "$3,000", " 0.72 ", "3.0x" → a number; null when it isn't one. */
export function parseNumber(v: string): number | null {
  let s = v.replace(/[%\s$₹€×x]/gi, "");
  // A comma before exactly three digits groups thousands; any other comma is a decimal point.
  s = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

/** Share of the key the learner matched, from 0 to 1 (F1 between what they picked and the key). */
export function tagShare(picked: readonly string[], key: readonly string[]): number {
  if (!key.length) return picked.length ? 0 : 1;
  const k = new Set(key);
  const hit = picked.filter((p) => k.has(p)).length;
  if (!hit) return 0;
  const precision = hit / picked.length;
  const recall = hit / key.length;
  return (2 * precision * recall) / (precision + recall);
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Which fields of a record are complete: long enough, and mentioning what they must. */
export function recordFields(t: RecordTask, a: Record<string, string> | undefined) {
  return t.fields.map((f) => {
    const text = (a?.[f.id] ?? "").trim();
    const long = text.length >= f.min;
    const mentions = !f.mustMention || f.mustMention.some((w) => text.toLowerCase().includes(w.toLowerCase()));
    return { id: f.id, label: f.label, ok: long && mentions, note: !text ? "Empty" : !long ? `Too short (${words(text)} words)` : !mentions ? `Should mention ${f.mustMention!.join(" or ")}` : "Complete" };
  });
}

export type TaskResult = {
  id: string;
  group: string;
  score: number;
  max: number;
  /** What the right answer is, in words, for the learner to compare. */
  answer: string;
  why: string;
  /** Per item (sort) or per field (record): right or not, with a note. */
  /** `got` and `want` (sorts only): the learner's bucket and the right one, as labels. */
  parts?: { label: string; ok: boolean; note: string; why?: string; got?: string; want?: string }[];
  critical: boolean;
  /** For records: the model answer, line by line. */
  model?: string[];
  /** For sorts that ask for confidence: how well it matched being right (feedback only, not scored). */
  calibration?: string;
};

export type LabResult = {
  score: number;
  max: number;
  passed: boolean;
  critical: boolean;
  rules: { label: string; got: number; of: number; need: number; met: boolean }[];
  tasks: TaskResult[];
};

const round1 = (n: number) => Math.round(n * 10) / 10;
const labelOf = (opts: readonly { id: string; label: string }[], id: string) => opts.find((o) => o.id === id)?.label ?? id;

/**
 * Feedback on the confidence ratings of a sort: sure and wrong, unsure and
 * right. Not scored; the outline asks for a rating with each item.
 */
export function calibrationOf(t: Extract<Task, { kind: "sort" }>, ans: SortAnswer): string {
  const rated = t.items.filter((it) => ans[it.id]?.confidence);
  if (!rated.length) return "You gave no confidence ratings.";
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id).join(", ");
  const sureWrong = rated.filter((it) => ans[it.id].confidence === "high" && ans[it.id].bucket !== t.key[it.id]);
  const unsureRight = rated.filter((it) => ans[it.id].confidence === "low" && ans[it.id].bucket === t.key[it.id]);
  const notes = [
    sureWrong.length ? `High confidence on ${sureWrong.length} you got wrong (${ids(sureWrong)})` : "",
    unsureRight.length ? `Low confidence on ${unsureRight.length} you got right (${ids(unsureRight)})` : "",
  ].filter(Boolean);
  return notes.length ? `Confidence: ${notes.join("; ")}.` : "Confidence: well matched. Every high-confidence call was right.";
}

export function scoreTask(t: Task, a: Answer | undefined): TaskResult {
  const max = pointsOf(t);
  const base = { id: t.id, group: t.group, max, why: t.why, critical: false };
  switch (t.kind) {
    case "tag": {
      const picked = Array.isArray(a) ? a : [];
      return { ...base, score: round1(max * tagShare(picked, t.key)), answer: t.key.length ? t.key.map((k) => labelOf(t.options, k)).join(", ") : "None of them", parts: t.options.map((o) => { const want = t.key.includes(o.id); const got = picked.includes(o.id); return { label: o.label, ok: want === got, note: want ? (got ? "Picked, correctly" : "Missed") : got ? "Picked, but it doesn't apply" : "Left out, correctly" }; }) };
    }
    case "sort": {
      const ans = (a && !Array.isArray(a) && typeof a === "object" ? a : {}) as SortAnswer;
      const parts = t.items.map((it) => {
        const got = ans[it.id]?.bucket;
        const want = t.key[it.id];
        const note = got === want ? labelOf(t.buckets, want) : `${got ? `You said ${labelOf(t.buckets, got)}; ` : "Not sorted; "}it is ${labelOf(t.buckets, want)}`;
        return { label: it.text, ok: got === want, note, got: got ? labelOf(t.buckets, got) : "", want: labelOf(t.buckets, want), ...(t.itemWhy?.[it.id] ? { why: t.itemWhy[it.id] } : {}) };
      });
      const right = parts.filter((p) => p.ok).length;
      return { ...base, score: round1((max * right) / t.items.length), answer: `${right} of ${t.items.length} sorted correctly`, parts, ...(t.confidence ? { calibration: calibrationOf(t, ans) } : {}) };
    }
    case "number": {
      const n = typeof a === "string" ? parseNumber(a) : null;
      const ok = n !== null && Math.abs(n - t.key) <= t.tolerance + 1e-9;
      return { ...base, score: ok ? max : 0, answer: `${t.key}${t.unit ? ` ${t.unit}` : ""} (accepted within ±${t.tolerance})` };
    }
    case "choice": {
      const got = typeof a === "string" ? a : null;
      return { ...base, score: got === t.key ? max : 0, answer: labelOf(t.options, t.key), critical: !!got && !!t.critical?.includes(got) };
    }
    case "record": {
      const fields = recordFields(t, a && !Array.isArray(a) && typeof a === "object" ? (a as Record<string, string>) : undefined);
      const done = fields.filter((f) => f.ok).length;
      return { ...base, score: round1((max * done) / fields.length), answer: `${done} of ${fields.length} parts complete`, parts: fields.map((f) => ({ label: f.label, ok: f.ok, note: f.note })), model: t.model };
    }
  }
}

export function scoreLab(lab: Lab, answers: Answers): LabResult {
  const tasks = allTasks(lab).map((t) => scoreTask(t, answers[t.id]));
  const rules = lab.pass.map((r) => {
    if (r.bothRight?.length) {
      const sorts = r.bothRight.map((id) => tasks.find((t) => t.id === id));
      const items = sorts[0]?.parts ?? [];
      const got = items.filter((_, i) => sorts.every((t) => t?.parts?.[i]?.ok)).length;
      return { label: r.label, got, of: items.length, need: r.need, met: items.length > 0 && (got / items.length) * 100 + 1e-9 >= r.need };
    }
    const inGroup = r.group === "*" ? tasks : tasks.filter((t) => t.group === r.group);
    const got = round1(inGroup.reduce((s, t) => s + t.score, 0));
    const of = inGroup.reduce((s, t) => s + t.max, 0);
    return { label: r.label, got, of, need: r.need, met: of > 0 && (got / of) * 100 + 1e-9 >= r.need };
  });
  const critical = tasks.some((t) => t.critical);
  const score = round1(tasks.reduce((s, t) => s + t.score, 0));
  const max = tasks.reduce((s, t) => s + t.max, 0);
  return { score, max, passed: !critical && rules.every((r) => r.met), critical, rules, tasks };
}

/** The score as stored: whole points out of 100, so labs of any size compare. */
export const percentOf = (r: Pick<LabResult, "score" | "max">) => (r.max ? Math.round((r.score / r.max) * 100) : 0);

// ── The calculators (also used to write the answer keys) ─────

/** Wilson 95% range for k out of n, as fractions. */
export function wilson(k: number, n: number, z = 1.96): { low: number; high: number } {
  if (n <= 0) return { low: 0, high: 0 };
  const p = k / n;
  const d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return { low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}

/** Out of `queue` items with `prevalence` fakes, what a detector with this catch rate and false-alarm rate flags. */
export function baseRate(queue: number, prevalence: number, catchRate: number, falseAlarm: number) {
  const fakes = queue * prevalence;
  const real = queue - fakes;
  const trueFlags = fakes * catchRate;
  const falseFlags = real * falseAlarm;
  const flags = trueFlags + falseFlags;
  return { trueFlags, falseFlags, flags, rightShare: flags ? trueFlags / flags : 0 };
}

/** Cohen's kappa for two reviewers' yes/no labels: both yes, A yes B no, A no B yes, both no. */
export function kappa(yy: number, yn: number, ny: number, nn: number): number {
  const n = yy + yn + ny + nn;
  if (!n) return 0;
  const po = (yy + nn) / n;
  const pe = ((yy + yn) / n) * ((yy + ny) / n) + ((ny + nn) / n) * ((yn + nn) / n);
  return pe === 1 ? 1 : (po - pe) / (1 - pe);
}

/** Hourly cost and reviewers for a queue: items an hour, share to humans, cost per AI call and per human review, reviews per reviewer-hour. */
export function surgeCost(itemsPerHour: number, humanShare: number, aiCost: number, humanCost: number, reviewsPerHour: number) {
  const human = itemsPerHour * humanShare;
  return { cost: itemsPerHour * aiCost + human * humanCost, humanItems: human, reviewers: reviewsPerHour ? Math.ceil(human / reviewsPerHour) : 0 };
}
