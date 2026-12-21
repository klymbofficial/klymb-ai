import type { ContentRule, DayRules, FileRule } from "@/lib/github/day-rules";

/**
 * What a company's Claude AI Bootcamp checks in each person's GitHub
 * repository, Day 0 to Day 10 (user, 21 Dec: in the workspace, connected
 * through the GitHub App and checked on every push, no LinkedIn).
 *
 * They mirror the parts of the starter kit's `python check.py dayN` that
 * can be read from files: the TODOs are finished, the day's files are there,
 * and no API key is written in them. The parts that run Claude stay with
 * check.py on the learner's own machine. Paths are from the repository's
 * root, so the course folder itself (the one with check.py) is the repo.
 *
 * Kept apart from the course content (course.ts), which carries quiz answers,
 * so the push webhook loads only these. Every rule fails on the untouched
 * starter kit (tests/claude-company.test.ts holds samples of it).
 */

export const CLAUDE_COMPANY_COURSE = "claude";

/** check.py's own test for a finished file: no starter `raise` left, no placeholder line. */
const todosDone = (path: string): ContentRule => ({ label: `Every TODO in ${path} is finished`, pattern: String.raw`NotImplementedError\(\s*["']Finish TODO|replace this line` });
const NO_KEY: ContentRule = { label: "No API key written in the file", pattern: String.raw`sk-ant-[A-Za-z0-9_-]{10,}`, flags: "m" };
/** On a line of code, not in a comment: the starter's hints name these calls in comments. */
const inCode = (label: string, code: string): ContentRule => ({ label, pattern: String.raw`^[^#\n]*` + code });

const task = (path: string, description: string, contains: ContentRule[] = []): FileRule => ({
  path, description, minChars: 200, contains, lacks: [todosDone(path), NO_KEY],
});

const day = (n: number, files: FileRule[]): DayRules => ({ course: CLAUDE_COMPANY_COURSE, day: n, files });

export const CLAUDE_COMPANY_RULES: readonly DayRules[] = [
  // Day 0 is set-up: the starter kit is in the repo. It doesn't count towards the course.
  day(0, [
    { path: "check.py", description: "The starter kit's check.py, at the top of your repository", minChars: 200 },
    { path: "common.py", description: "The starter kit's common.py", minChars: 50 },
  ]),
  day(1, [task("day01/ask.py", "Your day01/ask.py", [inCode("Calls Claude with client.messages.create", String.raw`messages\.create\(`)])]),
  day(2, [task("day02/chatbot.py", "Your day02/chatbot.py, with your own system prompt", [inCode("Streams the reply with client.messages.stream", String.raw`messages\.stream\(`)])]),
  day(3, [
    task("day03/classify.py", "Your day03/classify.py"),
    {
      path: "prompts/classify_best.txt", description: "Your improved prompt in prompts/classify_best.txt", minChars: 100,
      contains: [
        { label: "Puts the ticket in <ticket>{ticket}</ticket> tags", pattern: String.raw`<ticket>\{ticket\}</ticket>` },
        { label: "Has an <examples> section", pattern: String.raw`<examples>` },
      ],
      lacks: [NO_KEY],
    },
  ]),
  day(4, [task("day04/extract.py", "Your day04/extract.py", [
    inCode("Asks for structured output with client.messages.parse", String.raw`messages\.parse\(`),
    inCode("Catches errors with try/except", String.raw`\bexcept\b`),
  ])]),
  day(5, [
    task("day05/receipts.py", "Your day05/receipts.py", [inCode("Reads the receipt with client.messages.parse", String.raw`messages\.parse\(`)]),
    task("day05/ask_pdf.py", "Your day05/ask_pdf.py"),
  ]),
  day(6, [task("day06/policy_bot.py", "Your day06/policy_bot.py", [inCode("Caches the policies with cache_control", String.raw`cache_control`)])]),
  day(7, [task("day07/helpdesk_tools.py", "Your day07/helpdesk_tools.py", [inCode("Describes a create_ticket tool", String.raw`["']name["']\s*:\s*["']create_ticket["']`)])]),
  day(8, [
    task("day08/run_tests.py", "Your day08/run_tests.py"),
    {
      path: "day08/results.md", description: "Your results in day08/results.md", minChars: 100,
      contains: [{ label: "Numbers for Haiku", pattern: "haiku" }, { label: "Numbers for Sonnet", pattern: "sonnet" }],
      lacks: [{ label: "The table and your choice are filled in", pattern: String.raw`\bTODO\b` }],
    },
    {
      path: "data/tests.csv", description: "Your tests in data/tests.csv",
      contains: [{ label: "20 or more tests, plus the header row", pattern: String.raw`^.*\S.*$`, minCount: 21 }],
    },
  ]),
  day(9, [
    {
      path: "CLAUDE.md", description: "CLAUDE.md, made with /init in Claude Code", minChars: 50,
      contains: [{ label: "At least 3 rules as a bulleted list", pattern: String.raw`^\s*[-*]\s+\S`, minCount: 3 }],
      lacks: [NO_KEY],
    },
    { path: "app.py", description: "app.py, the web page Claude Code built with you", minChars: 50, lacks: [NO_KEY] },
    {
      path: "day09/review.md", description: "Your review in day09/review.md", minChars: 100,
      lacks: [{ label: "All three answers are written", pattern: String.raw`\bTODO\b` }],
    },
  ]),
  day(10, [task("day10/helpdesk.py", "Your day10/helpdesk.py")]),
];
