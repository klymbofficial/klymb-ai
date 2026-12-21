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
