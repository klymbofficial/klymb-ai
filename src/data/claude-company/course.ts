import "server-only";
import { challengeContent } from "@/data/challenges";
import { CLAUDE_DAY0, CLAUDE_DAY0_DOWNLOADS } from "@/data/challenges/claude-day0";
import { CLAUDE_COMPANY_COURSE, CLAUDE_COMPANY_RULES } from "@/data/claude-company/rules";
import { lastOpenDay } from "@/lib/day-lock";
import type { DayRules } from "@/lib/github/day-rules";

/**
 * The Claude AI Bootcamp as a company learns it, in the workspace (user, 21
 * Dec): like System Design and AI Engineering in Upskill, Day 0 (set-up)
 * then the days out now, each checked from the person's GitHub repository.
 * No LinkedIn post, and Day 0 doesn't count towards progress.
 *
 * The days' words are the bootcamp's own (claude.json, claude-day0.ts). Only
 * the fields below leave this file: the content also holds quiz answers.
 */

export interface ClaudeCompanyDay {
  day: number;
  title: string;
  /** The day's goal, in a line. */
  mission: string;
  minutes: number;
  /** /api/claude-video/day-NN.mp4, or null. */
  video: string | null;
  /** The day's guide, in the site's Markdown. */
  brief: string;
  rules: DayRules;
}

/**
 * The guide as a company reads it: the workspace has no quiz and no learner
 * certificate, and a day is done by pushing, so those lines say so instead.
 */
export function companyBrief(brief: string): string {
  return brief
    .replace(/, then answer the 3 quiz questions\./g, ", then push to GitHub.")
    .split("\n\n")
    .filter((p) => !p.startsWith("**Your certificate"))
    .join("\n\n");
}

const rulesOf = (n: number): DayRules => CLAUDE_COMPANY_RULES.find((r) => r.day === n) ?? { course: CLAUDE_COMPANY_COURSE, day: n, files: [] };

const days = [CLAUDE_DAY0, ...challengeContent.claude.days]
  .filter((d) => d.day <= lastOpenDay(CLAUDE_COMPANY_COURSE) && CLAUDE_COMPANY_RULES.some((r) => r.day === d.day))
  .sort((a, b) => a.day - b.day);

/** Day 0 and every day out now, in order. */
export const CLAUDE_COMPANY_DAYS: readonly ClaudeCompanyDay[] = days.map((d) => ({
  day: d.day,
  title: d.title,
  mission: d.mission,
  minutes: d.estimateMinutes,
  video: d.video ?? null,
  brief: companyBrief(d.brief ?? ""),
  rules: rulesOf(d.day),
}));

/** The days that count: Day 1 onwards. */
export const CLAUDE_COUNTED_DAYS: readonly ClaudeCompanyDay[] = CLAUDE_COMPANY_DAYS.filter((d) => d.day >= 1);

/** The days still being written (11 to 30), shown as one "coming soon" line. Null once every day is out. */
const later = challengeContent.claude.days.filter((d) => d.day > lastOpenDay(CLAUDE_COMPANY_COURSE)).map((d) => d.day);
export const CLAUDE_UPCOMING: { from: number; to: number } | null = later.length ? { from: Math.min(...later), to: Math.max(...later) } : null;

export const claudeCompanyDay = (n: number): ClaudeCompanyDay | null => CLAUDE_COMPANY_DAYS.find((d) => d.day === n) ?? null;

/** Day 0's downloads (the starter kit), served by /api/claude-kit. */
export const CLAUDE_KIT = CLAUDE_DAY0_DOWNLOADS;
