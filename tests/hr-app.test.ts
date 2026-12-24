import { test } from "node:test";
import assert from "node:assert/strict";
import { dayRows, heroDay, isEnrolled, needsPromises, notesOf, paceLine, streak } from "../src/components/hr-app/model";
import { DESK, FOLDERS } from "../src/components/hr-app/overview/content";
import { aiForHrCourse } from "../src/data/courses/ai-for-hr/course";

const day1 = aiForHrCourse.modules[0];

test("the streak counts days in a row, kept alive until today ends", () => {
  const at = (d: string) => `${d}T06:00:00.000Z`;
  const now = new Date("2026-12-24T09:00:00Z");
  assert.deepEqual(streak({}, "Asia/Kolkata", now), { current: 0, today: false });
  assert.deepEqual(streak({ a: at("2026-12-24") }, "Asia/Kolkata", now), { current: 1, today: true });
  // Yesterday's still counts until today is over.
  assert.deepEqual(streak({ a: at("2026-12-22"), b: at("2026-12-23") }, "Asia/Kolkata", now), { current: 2, today: false });
  // A missed day resets it.
  assert.deepEqual(streak({ a: at("2026-12-21") }, "Asia/Kolkata", now), { current: 0, today: false });
});

test("a day's notes leave out its video and its quiz, with the quiz's heading", () => {
  const notes = notesOf(day1);
  assert.ok(!notes.some((b) => b.type === "video" || b.type === "quiz"));
  assert.ok(!notes.some((b) => b.type === "h2" && b.id === "quiz"));
  assert.ok(notes.some((b) => b.type === "h2" && b.id === "this-week"), "what follows the quiz stays");
});

test("the day list has every day, and the one to do now is Day 1 until it's done", () => {
  const fresh = dayRows(aiForHrCourse, { done: [], quiz: {} }, {}, "Asia/Kolkata");
  assert.equal(fresh.length, 12);
  assert.equal(heroDay(fresh).n, 1);
  assert.equal(fresh[1].state.state, "soon");
  assert.match(paceLine(fresh, "Day").title, /Day 1 is ready/);
  const done = dayRows(aiForHrCourse, { done: [day1.slug], quiz: { [day1.slug]: { score: 6, total: 6 } } }, { [day1.slug]: new Date().toISOString() }, "Asia/Kolkata");
  assert.equal(heroDay(done).n, 1);
  assert.match(paceLine(done, "Day").title, /Day 2 is coming soon/);
});

test("a link opens the overview until this person enrolls or has saved progress", () => {
  const none = { done: [], quiz: {} };
  assert.equal(isEnrolled(undefined, none), false);
  assert.equal(isEnrolled("", none), false);
  assert.equal(isEnrolled("1", none), true);
  // Another device: no cookie there, but the account knows them, passed or not.
  assert.equal(isEnrolled(undefined, { done: [day1.slug], quiz: {} }), true);
  assert.equal(isEnrolled(undefined, { done: [], quiz: { [day1.slug]: { score: 2, total: 6 } } }), true);
});

test("the promises are asked for once, before the first day is done", () => {
  const none = { done: [], quiz: {} };
  assert.equal(needsPromises(false, none), true);
  assert.equal(needsPromises(true, none), false);
  assert.equal(needsPromises(false, { done: [day1.slug], quiz: {} }), false);
});

test("the overview files every day of the course once, in order", () => {
  const total = aiForHrCourse.modules.length + (aiForHrCourse.upcoming?.length ?? 0);
  const filed = FOLDERS.flatMap((f) => Array.from({ length: f.to - f.from + 1 }, (_, i) => f.from + i));
  assert.deepEqual(filed, Array.from({ length: total }, (_, i) => i + 1));
});

test("the desk game follows Day 1's rule and gives none of its practice away", () => {
  for (const t of DESK) assert.equal(t.owner === "person", t.stamp === "A person decides", t.text);
  const practice = day1.blocks.flatMap((b) => (b.type === "visual" && b.visual.kind === "classify" ? b.visual.items.map((i) => i.text) : []));
  assert.ok(practice.length > 0);
  for (const t of DESK) assert.ok(!practice.includes(t.text), t.text);
});
