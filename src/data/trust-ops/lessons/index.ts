import type { Lesson, LessonBlock, ModuleLessons } from "@/data/trust-ops/lesson-types";
import { lessons1 } from "@/data/trust-ops/lessons/module-1";
import { lessons2 } from "@/data/trust-ops/lessons/module-2";
import { lessons3 } from "@/data/trust-ops/lessons/module-3";
import { lessons4 } from "@/data/trust-ops/lessons/module-4";
import { lessons5 } from "@/data/trust-ops/lessons/module-5";
import { lessons6 } from "@/data/trust-ops/lessons/module-6";
import { lessons7 } from "@/data/trust-ops/lessons/module-7";
import { lessons8 } from "@/data/trust-ops/lessons/module-8";

const ALL: Record<number, ModuleLessons> = { 1: lessons1, 2: lessons2, 3: lessons3, 4: lessons4, 5: lessons5, 6: lessons6, 7: lessons7, 8: lessons8 };

export const SUMMARY_SLUG = "summary";

export const moduleLessons = (no: number): ModuleLessons | null => ALL[no] ?? null;

/** "1-3" → lesson 1.3 of module 1; "summary" → the module summary, as a lesson. */
export function lessonBySlug(module: number, slug: string): Lesson | null {
  const m = ALL[module];
  if (!m) return null;
  if (slug === SUMMARY_SLUG) return m.summary.length ? { no: `${module}.S`, title: "Summary and quick reference", minutes: null, blocks: m.summary } : null;
  return m.lessons.find((l) => l.no.replace(".", "-") === slug && l.no.startsWith(`${module}.`)) ?? null;
}

export const lessonSlug = (l: Lesson): string => (l.no.endsWith(".S") ? SUMMARY_SLUG : l.no.replace(".", "-"));

/** The lessons of a module in reading order, the summary last. */
export function readingOrder(module: number): Lesson[] {
  const m = ALL[module];
  if (!m) return [];
  const summary = lessonBySlug(module, SUMMARY_SLUG);
  return summary ? [...m.lessons, summary] : m.lessons;
}

/** Every word a block shows, for reading time. */
function words(b: LessonBlock): number {
  const count = (t: string) => t.split(/\s+/).filter(Boolean).length;
  switch (b.type) {
    case "ul": case "ol": return b.items.reduce((n, t) => n + count(t), 0);
    case "table": return [...(b.head ?? []), ...b.rows.flat()].reduce((n, t) => n + count(t), 0);
    case "kc": return b.questions.reduce((n, q) => n + count(q.q), 0);
    case "details": return 0; // sources and answers, folded away
    default: return count(b.text);
  }
}

/** Minutes to read a lesson at about 200 words a minute (the workbook gives none), at least 1. */
export const readMinutes = (l: Lesson): number => l.minutes ?? Math.max(1, Math.round(l.blocks.reduce((n, b) => n + words(b), 0) / 200));

/** Minutes to read a module's lessons from this one (by its number) to the end, summary included. */
export function minutesFrom(module: number, lessonNo?: string): number {
  const order = readingOrder(module);
  const at = lessonNo ? Math.max(0, order.findIndex((l) => l.no === lessonNo)) : 0;
  return order.slice(at).reduce((n, l) => n + readMinutes(l), 0);
}
