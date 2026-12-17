/**
 * The reading of AI Content Integrity & Trust Operations (user, 17 Dec): each
 * module's learner workbook turned into lessons (1.1, 1.2 …) the learner
 * reads in the page, plus the module overview and a summary. Inline text
 * supports **bold** and *emphasis*.
 */

export type LessonBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; start: number; items: string[] }
  | { type: "table"; head: string[] | null; rows: string[][] }
  | { type: "code"; text: string }
  | { type: "callout"; text: string }
  /** A knowledge check: open questions, each with the workbook's answer behind "Show answer". Not scored. */
  | { type: "kc"; no: string; questions: { q: string; a: string | null }[] }
  /** Folded away: sources, practice answers. */
  | { type: "details"; title: string; blocks: LessonBlock[] };

export interface Lesson {
  /** "1.3" */
  no: string;
  title: string;
  minutes: number | null;
  blocks: LessonBlock[];
}

export interface ModuleLessons {
  /** What the module is for and how it runs, shown on the module's own page. */
  overview: LessonBlock[];
  lessons: Lesson[];
  /** Quick reference, key takeaways, myths and facts, sources. */
  summary: LessonBlock[];
}
