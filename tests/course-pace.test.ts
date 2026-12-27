import { test } from "node:test";
import assert from "node:assert/strict";
import { aiForHrCourse } from "../src/data/courses/ai-for-hr/course";
import { dayState, passingQuiz } from "../src/lib/course-pace";
import type { Course } from "../src/data/courses/types";

// Two days, the second a copy of the first, to check when day 2 opens.
const two: Course = { ...aiForHrCourse, modules: [aiForHrCourse.modules[0], { ...aiForHrCourse.modules[0], slug: "day-2", number: 2 }] };
const day1 = aiForHrCourse.modules[0].slug;

test("day 1 is always open", () => {
  assert.deepEqual(dayState(two, 0, {}), { state: "open" });
});

test("day 2 waits for day 1 to be completed", () => {
  assert.deepEqual(dayState(two, 1, {}), { state: "locked" });
});

test("day 2 opens the calendar day after day 1 was completed, in the learner's zone", () => {
  // 20:00 UTC on 24 Dec is 01:30 on 25 Dec in India: completed on the 25th there, so day 2 opens on the 26th.
  const doneAt = { [day1]: "2026-12-24T20:00:00.000Z" };
  assert.deepEqual(dayState(two, 1, doneAt, new Date("2026-12-25T12:00:00Z"), "Asia/Kolkata"), { state: "tomorrow", on: "2026-12-26" });
  assert.deepEqual(dayState(two, 1, doneAt, new Date("2026-12-25T19:00:00Z"), "Asia/Kolkata"), { state: "open" });
  // In London it was still the 24th, so day 2 opens on the 25th.
  assert.deepEqual(dayState(two, 1, doneAt, new Date("2026-12-25T00:30:00Z"), "Europe/London"), { state: "open" });
});

test("a course without daily pacing is always open", () => {
  assert.deepEqual(dayState({ ...two, pacing: undefined }, 1, {}), { state: "open" });
});

test("AI for HR: Day 1 is passed with 4 of its 6 quiz questions, and it plays its video", () => {
  const gate = passingQuiz(aiForHrCourse.modules[0]);
  assert.equal(gate?.passMark, 4);
  assert.equal(gate?.questions.length, 6);
  for (const q of gate!.questions) assert.ok(q.answer >= 0 && q.answer < q.options.length);
  assert.ok(aiForHrCourse.modules[0].blocks.some((b) => b.type === "video" && b.file === "day-01.mp4"));
  assert.equal(aiForHrCourse.modules.length + (aiForHrCourse.upcoming?.length ?? 0), 12);
});
