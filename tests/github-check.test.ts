import { strict as assert } from "node:assert";
import { test } from "node:test";
import { checkDay } from "../src/lib/github/check";
import type { DayRules } from "../src/lib/github/day-rules";
import { completedDays, summariseChecks, type CheckRow } from "../src/lib/github/status";

const COURSE = "ai-engineering-beginners";

const day1: DayRules = {
  course: COURSE,
  day: 1,
  files: [
    {
      path: "day-01/prompts.md",
      description: "Your prompts and the answers they got",
      minChars: 40,
      contains: [
        { label: "A few-shot prompt section", pattern: "^#+\\s*few[- ]shot" },
        { label: "Three prompts", pattern: "^##\\s*prompt", minCount: 3 },
      ],
    },
  ],
};

const good = [
  "# Day 1",
  "## Prompt 1",
  "Explain recursion to a child.",
  "## Prompt 2",
  "Same, as a poem.",
  "## Prompt 3",
  "Same, in one line.",
  "## Few-shot",
  "Example in, example out.",
].join("\n");

test("checkDay: a missing file fails in plain words", () => {
  const r = checkDay(day1, new Map([["day-01/prompts.md", null]]));
  assert.equal(r.passed, false);
  assert.equal(r.results.length, 1);
  assert.equal(r.results[0].detail, "day-01/prompts.md is not in your repository yet");
});

test("checkDay: a file not read at all counts as missing", () => {
  const r = checkDay(day1, new Map());
  assert.equal(r.passed, false);
  assert.match(r.results[0].detail ?? "", /not in your repository yet/);
});

test("checkDay: everything present passes", () => {
  const r = checkDay(day1, new Map([["day-01/prompts.md", good]]));
  assert.equal(r.passed, true);
  assert.equal(r.results.length, 3);
  assert.ok(r.results.every((x) => x.passed && !x.detail));
});

test("checkDay: path match is case-insensitive", () => {
  const r = checkDay(day1, new Map([["Day-01/Prompts.MD", good]]));
  assert.equal(r.passed, true);
});

test("checkDay: minChars counts trimmed text", () => {
  const r = checkDay(day1, new Map([["day-01/prompts.md", "   \n\n   "]]));
  assert.equal(r.passed, false);
  assert.equal(r.results[0].passed, false);
  assert.equal(r.results[0].detail, "day-01/prompts.md is empty");

  const short = checkDay(day1, new Map([["day-01/prompts.md", "   ## Prompt 1 hi   "]]));
  assert.match(short.results[0].detail ?? "", /too short: it has 14 characters, and needs at least 40/);
});

test("checkDay: minCount needs that many separate matches", () => {
  const two = good.replace("## Prompt 3", "### Notes");
  const r = checkDay(day1, new Map([["day-01/prompts.md", two]]));
  assert.equal(r.passed, false);
  const rule = r.results.find((x) => x.label === "Three prompts");
  assert.equal(rule?.passed, false);
  assert.equal(rule?.detail, "day-01/prompts.md needs 3 of these and has 2: Three prompts");
});

test("checkDay: default flags are case-insensitive and multiline", () => {
  const r = checkDay(day1, new Map([["day-01/prompts.md", good.replace("## Few-shot", "## FEW SHOT")]]));
  assert.equal(r.passed, true);
});

test("checkDay: explicit flags replace the default", () => {
  const strict: DayRules = { course: COURSE, day: 2, files: [{ path: "a.md", description: "A", contains: [{ label: "Exact case", pattern: "Hello", flags: "" }] }] };
  assert.equal(checkDay(strict, new Map([["a.md", "hello"]])).passed, false);
  assert.equal(checkDay(strict, new Map([["a.md", "Hello"]])).passed, true);
});

test("checkDay: a missing single match says what is missing", () => {
  const r = checkDay(day1, new Map([["day-01/prompts.md", good.replace("## Few-shot", "## Other")]]));
  const rule = r.results.find((x) => x.label === "A few-shot prompt section");
  assert.equal(rule?.detail, "day-01/prompts.md does not have this yet: A few-shot prompt section");
});

test("checkDay: a broken pattern fails without throwing", () => {
  const broken: DayRules = { course: COURSE, day: 3, files: [{ path: "a.md", description: "A", contains: [{ label: "Bad", pattern: "(" }] }] };
  const r = checkDay(broken, new Map([["a.md", "anything"]]));
  assert.equal(r.passed, false);
});

test("checkDay: several files, one missing, fails", () => {
  const two: DayRules = { course: COURSE, day: 4, files: [{ path: "a.md", description: "A" }, { path: "b.md", description: "B" }] };
  const r = checkDay(two, new Map([["a.md", "x"], ["b.md", null]]));
  assert.equal(r.passed, false);
  assert.deepEqual(r.results.map((x) => x.passed), [true, false]);
});

test("checkDay: a day with no rules does not pass", () => {
  assert.equal(checkDay({ course: COURSE, day: 9, files: [] }, new Map()).passed, false);
});

const row = (day: number, passed: boolean, at: string, sha = "abc"): CheckRow => ({ day, passed, results: [], commit_sha: sha, checked_at: at, trigger: "push" });

test("summariseChecks: done from the first pass, last check is the newest", () => {
  const s = summariseChecks([
    row(1, false, "2026-12-10T10:00:00.000Z", "a"),
    row(1, true, "2026-12-10T11:00:00.000Z", "b"),
    row(1, false, "2026-12-11T09:00:00.000Z", "c"),
    row(2, false, "2026-12-11T09:00:00.000Z", "c"),
  ]);
  assert.equal(s[1].completedAt, "2026-12-10T11:00:00.000Z");
  assert.equal(s[1].lastCheck.commitSha, "c");
  assert.equal(s[1].lastCheck.passed, false);
  assert.equal(s[2].completedAt, null);
  assert.deepEqual(completedDays(s), [1]);
  assert.equal(s[3], undefined);
});
