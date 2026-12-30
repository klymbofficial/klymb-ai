import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ADVANCED_MODULES } from "./advanced";
import type { DayCopy, Lang } from "./types";

/**
 * The practice for one Advanced System Design lesson. It has the same parts as a
 * day of the 21-day course, so the same components draw it, but it is
 * self-paced: nothing unlocks by date and any part can be opened first.
 */
export type AdvancedPractice = Pick<DayCopy, "pre" | "post" | "estimates" | "build" | "canvas" | "design" | "followUps" | "interview" | "cheatsheet">;

/** Minutes in each lesson's video, by module. */
const MINUTES = [
  [12, 10, 12],
  [12, 13, 14, 14, 14, 14, 13],
  [12, 12, 11, 11, 13, 10, 11, 10, 14, 14, 10],
  [11],
  [9, 9, 8, 8, 9, 7, 7, 8, 9, 8, 10, 8, 8, 7, 8],
  [8, 8, 7, 7, 9, 8, 8, 8, 8, 8],
  [10],
];

/** "1.3" is module 1, lesson 3. Modules count from 0, as the videos do. */
export const ADVANCED_LESSONS: readonly { id: string; title: string; module: string; minutes: number }[] = ADVANCED_MODULES.flatMap((m, a) =>
  m.lessons.map((title, b) => ({ id: `${a}.${b + 1}`, title, module: m.title, minutes: MINUTES[a][b] })),
);

/** A lesson's name in links and video files: "2.10" is "2-10". */
export const advancedSlug = (id: string) => id.replace(".", "-");
export const advancedLesson = (slug: string) => ADVANCED_LESSONS.find((l) => advancedSlug(l.id) === slug) ?? null;

/** Server code only: the file holds the answers to the check. */
export function advancedPractice(id: string): Record<Lang, AdvancedPractice> | null {
  if (!ADVANCED_LESSONS.some((l) => l.id === id)) return null;
  return JSON.parse(readFileSync(join(process.cwd(), "src/data/system-design/advanced-practice", `${id}.json`), "utf8"));
}
