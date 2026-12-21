import { AI_ENG_COURSE, AI_ENG_DAYS } from "@/data/ai-engineering/course";
import { CLAUDE_COMPANY_COURSE, CLAUDE_COMPANY_RULES } from "@/data/claude-company/rules";
import type { DayRules } from "@/lib/github/day-rules";

/**
 * Which courses are verified from GitHub, and their day rules, by day.
 * A fixed list rather than registration at import time, so the webhook
 * route always has the rules whatever else was loaded first.
 */
const REGISTRY: ReadonlyMap<string, DayRules[]> = new Map([
  [AI_ENG_COURSE, AI_ENG_DAYS.map((d) => d.rules).sort((a, b) => a.day - b.day)],
  // The Claude AI Bootcamp in a company's workspace (user, 21 Dec), Day 0 to Day 10.
  [CLAUDE_COMPANY_COURSE, [...CLAUDE_COMPANY_RULES].sort((a, b) => a.day - b.day)],
]);

/** The course's day rules, by day; empty for a course not verified from GitHub. */
export function rulesFor(course: string): DayRules[] {
  return REGISTRY.get(course) ?? [];
}
