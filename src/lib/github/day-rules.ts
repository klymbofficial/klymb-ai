/**
 * What a course day asks to find in a learner's GitHub repository, and what
 * a check of one push found (user, 12 Dec: AI Engineering for Beginners is
 * verified from GitHub; Day 1 checks a prompts file, no code).
 *
 * Shared by the course data (src/data/ai-engineering/), which writes the
 * rules, and the GitHub checker (src/lib/github/), which runs them against
 * the files at a pushed commit. Pure types, no I/O.
 */

/** A pattern the file's text must contain, as a RegExp source. */
export interface ContentRule {
  /** Shown to the learner when it is missing, e.g. "A few-shot prompt section". */
  label: string;
  /** RegExp source, matched against the whole file text. */
  pattern: string;
  /** RegExp flags; "i" and "m" are the usual ones. Default "im". */
  flags?: string;
  /** How many separate matches are needed. Default 1. */
  minCount?: number;
}

export interface FileRule {
  /** Path from the repository root, e.g. "day-01/prompts.md". Matched case-insensitively. */
  path: string;
  /** Plain words for the learner, e.g. "Your prompts and the answers they got". */
  description: string;
  /** Fewest characters of text, after trimming. Stops an empty file passing. */
  minChars?: number;
  contains?: ContentRule[];
  /**
   * Patterns the file must no longer have, e.g. a starter file's
   * `raise NotImplementedError("Finish TODO 1")` (user, 21 Dec: the Claude
   * bootcamp's starter kit). minCount is not used here: any match fails.
   */
  lacks?: ContentRule[];
}

export interface DayRules {
  course: string;
  day: number;
  files: FileRule[];
}

/** One rule's outcome, in words the learner can act on. */
export interface RuleResult {
  path: string;
  label: string;
  passed: boolean;
  /** Why it failed, e.g. "day-01/prompts.md is not in the repository". */
  detail?: string;
}

export interface DayCheckResult {
  passed: boolean;
  results: RuleResult[];
}
