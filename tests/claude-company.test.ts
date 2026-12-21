import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSubmittedDetail, detailCsvRows } from "../src/lib/company/person-detail";
import { CLAUDE_COURSE, assignableCourse } from "../src/lib/company/upskill-course";
import { measure, overview, recentActivity, type InsightPerson } from "../src/lib/company/upskill-insights";

const NOW = new Date("2026-12-21T06:30:00Z");
const DAYS = [{ day: 1, title: "Your First API Call" }, { day: 2, title: "Build a Chatbot" }];
const COURSE = { unit: "day" as const, total: 2, final: null };
const person = (days: number[]): InsightPerson => ({
  email: "p@acme.test", name: "Priya", teamName: null, requirement: "required", dueOn: "2026-12-30", assignedAt: "2026-12-18T05:00:00.000Z",
  detail: buildSubmittedDetail({ days: DAYS, submissions: days.map((day) => ({ day, at: `2026-12-${18 + day}T07:00:00Z` })), assignedAt: "2026-12-18T05:00:00Z" }),
});

test("a company can assign the Claude bootcamp; an unbuilt course is still refused", () => {
  assert.equal(assignableCourse(CLAUDE_COURSE)?.slug, "claude");
  assert.equal(assignableCourse("ai-literacy"), null);
  assert.equal(assignableCourse(undefined)?.slug, "system-design");
});

test("a submitted day is complete, and only days on the course count", () => {
  const d = person([1, 12]).detail;
  assert.deepEqual(d.units.map((u) => u.state), ["done", "todo"]);
  assert.equal(d.units[0].doneAt, "2026-12-19T07:00:00.000Z");
  assert.deepEqual(d.events.map((e) => e.text), ["Submitted Day 1: Your First API Call", "Course assigned"]);
  assert.equal(d.activity.length, 1);
});

test("progress without GitHub checks: no invented check rate, and finished means every open day", () => {
  const half = measure(person([1]), COURSE, NOW);
  assert.equal(half.done, 1);
  assert.equal(half.stage, "progressing");
  assert.equal(half.firstTryRate, null);
  assert.equal(measure(person([1, 2]), COURSE, NOW).stage, "finished");
  assert.equal(measure(person([]), COURSE, NOW).stage, "not_started");
  assert.equal(overview([half], COURSE).avgProgress, 50);
  assert.deepEqual(recentActivity([person([1])], COURSE).map((a) => a.text), ["submitted Day 1: Your First API Call"]);
});

test("the CSV has a row per day", () => {
  const p = person([1]);
  const rows = detailCsvRows([{ name: p.name, email: p.email, team: null, requirement: "required", dueOn: p.dueOn, assignedAt: p.assignedAt, pace: { key: "on_track", label: "On track", detail: "" }, detail: p.detail }], "day");
  assert.equal(rows.length, 3);
  assert.equal(rows[1][9], "Complete");
  assert.equal(rows[2][9], "Not started");
});

// ── GitHub checks in the workspace (user, 21 Dec) ─────────────────────────────
// Samples of the starter kit's own lines: each day must fail on the untouched kit.

import { checkDay } from "../src/lib/github/check";
import { CLAUDE_COMPANY_RULES } from "../src/data/claude-company/rules";

const rulesOf = (n: number) => CLAUDE_COMPANY_RULES.find((r) => r.day === n)!;
const pad = (s: string) => `${s}\n${"# notes\n".repeat(30)}`;
const files = (entries: Record<string, string | null>) => new Map(Object.entries(entries));

test("Day 1: the starter's ask.py fails, a finished one passes", () => {
  const starter = pad([
    "def cost(usage, model=MODEL):",
    "    # TODO 1: work out the cost of the input tokens plus the output tokens, and return it",
    '    raise NotImplementedError("Finish TODO 1")',
    "def ask(question):",
    "    # TODO 2: call client.messages.create(...) with the model, max_tokens=500 and the question,",
    '    raise NotImplementedError("Finish TODO 2")',
  ].join("\n"));
  const r = checkDay(rulesOf(1), files({ "day01/ask.py": starter }));
  assert.equal(r.passed, false);
  assert.deepEqual(r.results.filter((x) => !x.passed).map((x) => x.label), ["Calls Claude with client.messages.create", "Every TODO in day01/ask.py is finished"]);

  const done = pad([
    "def cost(usage, model=MODEL):",
    "    p = PRICES[model]",
    "    return (usage.input_tokens * p['input'] + usage.output_tokens * p['output']) / 1_000_000",
    "def ask(question):",
    "    reply = client.messages.create(model=MODEL, max_tokens=500, messages=[{'role': 'user', 'content': question}])",
    "    return text_of(reply), reply.usage",
  ].join("\n"));
  assert.equal(checkDay(rulesOf(1), files({ "Day01/Ask.py": done })).passed, true);
});

test("an API key in a pushed file fails the day", () => {
  const leaked = pad("client = Anthropic(api_key='sk-ant-api03-abcdefghijklmnop')\nreply = client.messages.create(model=MODEL)");
  const r = checkDay(rulesOf(1), files({ "day01/ask.py": leaked }));
  assert.equal(r.passed, false);
  assert.ok(r.results.some((x) => x.label === "No API key written in the file" && !x.passed));
});

test("Day 2: the placeholder system prompt still fails", () => {
  const starter = pad('SYSTEM = """TODO: replace this line with your system prompt."""\n    with client.messages.stream(model=model) as s:\n        pass');
  assert.equal(checkDay(rulesOf(2), files({ "day02/chatbot.py": starter })).passed, false);
});

test("Day 6: cache_control only in the starter's comment doesn't count", () => {
  const starter = pad('    #     2) {"type": "text", "text": DOCS, "cache_control": {"type": "ephemeral"}}\n    system = RULES + "\\n\\n" + DOCS');
  assert.equal(checkDay(rulesOf(6), files({ "day06/policy_bot.py": starter })).passed, false);
  const done = pad('    system = [{"type": "text", "text": RULES}, {"type": "text", "text": DOCS, "cache_control": {"type": "ephemeral"}}]');
  assert.equal(checkDay(rulesOf(6), files({ "day06/policy_bot.py": done })).passed, true);
});

test("Day 8: results with TODO left and only 10 tests fail; filled in with 20 tests passes", () => {
  const md = (cell: string) => pad(`| Model | Passed | Cost | Time |\n| claude-haiku-5-5 | ${cell} |\n| claude-sonnet-5-5 | ${cell} |\nMy choice: ${cell}`);
  const csv = (n: number) => ["kind,question,expected", ...Array.from({ length: n }, (_, i) => `policy,Question ${i},answer`)].join("\n");
  const run = pad("        cost += full_cost(usage, model)\n        ok = same_text(answer, row['expected'])");
  assert.equal(checkDay(rulesOf(8), files({ "day08/run_tests.py": run, "day08/results.md": md("TODO"), "data/tests.csv": csv(10) })).passed, false);
  assert.equal(checkDay(rulesOf(8), files({ "day08/run_tests.py": run, "day08/results.md": md("18/20"), "data/tests.csv": csv(20) })).passed, true);
});

test("Day 0 is set-up: the starter kit pushed is enough; every later day has a check", () => {
  assert.equal(checkDay(rulesOf(0), files({ "check.py": pad("import sys"), "common.py": pad("def get_client(): pass") })).passed, true);
  assert.deepEqual(CLAUDE_COMPANY_RULES.map((r) => r.day), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(CLAUDE_COMPANY_RULES.every((r) => r.course === "claude" && r.files.length > 0));
});
