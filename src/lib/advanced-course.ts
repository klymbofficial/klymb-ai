import { ADVANCED_PATH } from "@/data/system-design/advanced";
import { ADVANCED_LESSONS, advancedPractice, advancedSlug } from "@/data/system-design/advanced-practice";
import { partsOf, type FinishedParts } from "@/lib/advanced-progress";
import { PASS_MARK } from "@/lib/course-app";

/** One lesson as the course pages show it. Plain data, so it can go to the browser. */
export interface AdvancedLessonView {
  id: string; title: string; href: string; module: number; minutes: number;
  /** The quiz is passed. As in Essentials, the check completes a lesson and the rest is extra practice. */
  done: boolean;
  /** Best quiz score, in percent. */
  score?: number;
  /** Practice parts finished, out of how many. */
  parts: number; of: number;
}

/** Reading a lesson's file only to count its parts, so once is enough. */
const partCount = new Map<string, number>();
const countParts = (id: string) => {
  const known = partCount.get(id);
  if (known !== undefined) return known;
  const n = partsOf(advancedPractice(id)!.en).length;
  partCount.set(id, n);
  return n;
};

/** Every lesson with this learner's progress. Server code: it reads the lesson files. */
export function advancedViews(finished: FinishedParts | null): AdvancedLessonView[] {
  return ADVANCED_LESSONS.map((l) => {
    const mine = finished?.[l.id];
    const of = countParts(l.id);
    return {
      id: l.id, title: l.title, href: `${ADVANCED_PATH}/${advancedSlug(l.id)}`, module: Number(l.id.split(".")[0]), minutes: l.minutes,
      done: mine?.quiz != null && mine.quiz >= PASS_MARK * 100,
      ...(mine?.quiz != null && { score: mine.quiz }),
      parts: Math.min(mine?.parts.length ?? 0, of), of,
    };
  });
}
