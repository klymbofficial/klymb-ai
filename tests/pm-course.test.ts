import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dayRows, groupsOf, heroDay, notesOf, paceLine } from "../src/components/hr-app/model";
import { FOLDERS, PLAN } from "../src/components/pm-overview/content";
import { aiForProjectManagersCourse as course } from "../src/data/courses/ai-for-project-managers/course";
import { passingQuiz } from "../src/lib/course-pace";

test("AI for Project Managers has thirty days, in order, each with its own address", () => {
  assert.deepEqual(course.modules.map((m) => m.number), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(new Set(course.modules.map((m) => m.slug)).size, 30);
  assert.equal(course.upcoming, undefined);
});

for (const day of course.modules) test(`Day ${day.number} has a video, notes, the sorting practice and a pass-4-of-6 quiz`, () => {
  const nn = String(day.number).padStart(2, "0");
  const v = day.blocks.find((b) => b.type === "video");
  assert.ok(v && v.type === "video" && v.file === `day-${nn}.mp4` && v.minutes >= 8 && v.minutes < day.minutes);
  for (const f of [v.captions, v.poster]) assert.ok(f && existsSync(`public${f}`), f);
  assert.match(readFileSync(`public${v.captions}`, "utf8"), /^WEBVTT/);
  const q = passingQuiz(day);
  assert.ok(q && q.questions.length === 6 && q.passMark === 4);
  for (const x of q.questions) assert.ok(x.answer >= 0 && x.answer < x.options.length && new Set(x.options).size === 4, x.q);
  // The right answers don't all sit under one letter.
  assert.ok(new Set(q.questions.map((x) => x.answer)).size > 1);
  const practice = day.blocks.find((b) => b.type === "visual");
  assert.ok(practice && practice.type === "visual" && practice.visual.kind === "classify");
  const ids = new Set(practice.visual.buckets.map((b) => b.id));
  assert.ok(practice.visual.items.every((i) => ids.has(i.bucket)));
  const notes = notesOf(day);
  assert.ok(notes.length > 5 && !notes.some((b) => b.type === "video" || b.type === "quiz"));
  assert.ok(notes.some((b) => b.type === "h2" && b.id === "today"), "what follows the quiz stays");
});

test("one day opens at a time, and the last one finishes the course", () => {
  const fresh = dayRows(course, { done: [], quiz: {} }, {}, "Asia/Kolkata");
  assert.equal(heroDay(fresh).n, 1);
  assert.ok(fresh.slice(1).every((r) => r.state.state === "locked"));
  const doneAt = Object.fromEntries(course.modules.map((m, i) => [m.slug, new Date(Date.UTC(2027, 0, 1 + i, 5)).toISOString()]));
  const all = dayRows(course, { done: course.modules.map((m) => m.slug), quiz: {} }, doneAt, "Asia/Kolkata", new Date("2027-02-01T05:00:00Z"));
  assert.equal(paceLine(all, "Day").title, "Course complete.");
});

test("the overview files every day of the course once, in order", () => {
  const filed = FOLDERS.flatMap((f) => Array.from({ length: f.to - f.from + 1 }, (_, i) => f.from + i));
  assert.deepEqual(filed, course.modules.map((m) => m.number));
});

test("the plan to check gives none of Day 1's practice away", () => {
  assert.equal(PLAN.filter((l) => l.guess).length, 3);
  const practice = course.modules[0].blocks.flatMap((b) => (b.type === "visual" && b.visual.kind === "classify" ? b.visual.items.map((i) => i.text) : []));
  assert.ok(practice.length > 0);
  for (const l of PLAN) assert.ok(!practice.includes(l.text), l.text);
});

test("the app's modules are the overview's folders, with every day in one", () => {
  assert.deepEqual(course.groups, FOLDERS.map(({ title, from, to }) => ({ title, from, to })));
  const groups = groupsOf(course, dayRows(course, { done: [], quiz: {} }, {}, "Asia/Kolkata"));
  assert.deepEqual(groups.flatMap((g) => g.rows.map((r) => r.n)), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.ok(groups.every((g) => g.minutes > 0));
});
