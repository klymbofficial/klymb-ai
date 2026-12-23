import { test } from "node:test";
import assert from "node:assert/strict";
import { dayRows, heroDay, notesOf, paceLine, streak } from "../src/components/hr-app/model";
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
