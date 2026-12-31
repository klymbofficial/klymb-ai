import type { AdvancedPractice } from "@/data/system-design/advanced-practice";
import { emptyBoard, gradeBoard, type Board } from "@/lib/canvas";

export const PRACTICE_PARTS = ["warm", "quiz", "build", "estimate", "draw", "design", "follow", "notes"] as const;
export type PracticePart = (typeof PRACTICE_PARTS)[number];

/** The longest "Design it" answer, the same as its text box allows. */
export const MAX_ANSWER = 4000;

/** What a learner was working on: a drawing, or a written answer with its self-check. `draft` is text not yet handed in. */
export interface PracticeWork { board?: Board; text?: string; draft?: string; ticks?: boolean[] }

/** One change to one part. `done` marks it finished, with a score where the part has one. */
export interface PracticeSave { part: PracticePart; done?: boolean; score?: number; work?: PracticeWork }

export interface PartProgress { done: boolean; score: number | null; total: number | null }
export interface LessonProgress { parts: Partial<Record<PracticePart, PartProgress>>; board?: Board; design?: Pick<PracticeWork, "text" | "draft" | "ticks"> }

/** By lesson: the parts finished, and the best quiz score in percent. */
export type FinishedParts = Record<string, { parts: PracticePart[]; quiz: number | null }>;

/** The parts a lesson has, in the suggested order. Not every topic has numbers to work out or a system to draw. */
export const partsOf = (c: AdvancedPractice): PracticePart[] => [
  "warm", "quiz",
  ...(c.build ? ["build" as const] : []), ...(c.estimates?.length ? ["estimate" as const] : []), ...(c.canvas ? ["draw" as const] : []),
  ...(c.design ? ["design" as const] : []), ...(c.followUps?.length ? ["follow" as const] : []), "notes",
];

/** What a part is scored out of, or null when it is only done or not done. */
export function totalOf(c: AdvancedPractice, part: PracticePart): number | null {
  switch (part) {
    case "warm": return c.pre.length;
    case "quiz": return c.post.length;
    case "estimate": return c.estimates?.length ?? null;
    case "draw": return c.canvas ? gradeBoard(c.canvas, emptyBoard()).of : null;
    case "follow": return c.followUps?.length ?? null;
    default: return null;
  }
}

/** Two changes to the same part, before either was saved: the newer work, and the better score. */
export function mergeSaves(older: PracticeSave | undefined, newer: PracticeSave): PracticeSave {
  if (!older) return newer;
  const score = older.score === undefined ? newer.score : newer.score === undefined ? older.score : Math.max(older.score, newer.score);
  return { ...older, ...newer, ...(score === undefined ? {} : { score }) };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function readBoard(c: AdvancedPractice, raw: unknown): Board | null {
  if (!c.canvas || !isRecord(raw) || !Array.isArray(raw.nodes) || !Array.isArray(raw.edges)) return null;
  if (raw.nodes.length > 60 || raw.edges.length > 300) return null;
  const nodes: Board["nodes"] = [];
  const ids = new Set<string>();
  for (const n of raw.nodes) {
    if (!isRecord(n) || typeof n.id !== "string" || !/^n\d{1,4}$/.test(n.id) || ids.has(n.id)) return null;
    const part = c.canvas.parts.find((p) => p === n.part);
    const at = (v: unknown) => typeof v === "number" && v >= 0 && v <= 1;
    if (!part || !at(n.x) || !at(n.y)) return null;
    ids.add(n.id);
    nodes.push({ id: n.id, part, x: n.x as number, y: n.y as number });
  }
  const edges: Board["edges"] = [];
  for (const e of raw.edges) {
    if (!Array.isArray(e) || e.length !== 2 || !ids.has(e[0]) || !ids.has(e[1])) return null;
    edges.push([e[0], e[1]]);
  }
  return { nodes, edges };
}

function readDesign(c: AdvancedPractice, raw: unknown): PracticeWork | null {
  if (!c.design || !isRecord(raw)) return null;
  const out: PracticeWork = {};
  for (const key of ["text", "draft"] as const) {
    const v = raw[key];
    if (v === undefined) continue;
    // Postgres can't hold a null character in jsonb.
    if (typeof v !== "string" || v.length > MAX_ANSWER || v.includes("\u0000")) return null;
    out[key] = v;
  }
  if (raw.ticks !== undefined) {
    if (!Array.isArray(raw.ticks) || raw.ticks.length !== c.design.checklist.length || raw.ticks.some((t) => typeof t !== "boolean")) return null;
    out.ticks = raw.ticks;
  }
  return out;
}

/**
 * A change sent by the browser, checked against the lesson itself: the part has
 * to be one the lesson has, a score has to fit it, and work has to be work that
 * part can hold. The total always comes from the lesson. Null refuses it.
 */
export function readPracticeSave(c: AdvancedPractice, raw: unknown): (PracticeSave & { total: number | null }) | null {
  if (!isRecord(raw)) return null;
  const part = partsOf(c).find((p) => p === raw.part);
  if (!part) return null;
  const total = totalOf(c, part);
  const out: PracticeSave & { total: number | null } = { part, total: null };
  if (raw.done === true) {
    out.done = true;
    if (total !== null) {
      if (!Number.isInteger(raw.score) || (raw.score as number) < 0 || (raw.score as number) > total) return null;
      out.score = raw.score as number;
      out.total = total;
    }
  }
  if (raw.work !== undefined) {
    if (part === "draw") {
      const board = isRecord(raw.work) ? readBoard(c, raw.work.board) : null;
      if (!board) return null;
      out.work = { board };
    } else if (part === "design") {
      const work = readDesign(c, raw.work);
      if (!work) return null;
      out.work = work;
    } else return null;
  }
  return out.done || out.work ? out : null;
}
