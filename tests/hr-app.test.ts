import { test } from "node:test";
import assert from "node:assert/strict";
import { badgesOf, dayRows, groupsOf, heat, heroDay, isEnrolled, longestStreak, needsPromises, notesOf, paceLine, streak } from "../src/components/hr-app/model";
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
  assert.equal(fresh[1].state.state, "locked");
  assert.equal(fresh[2].state.state, "locked");
  assert.equal(fresh[3].state.state, "soon");
  assert.match(paceLine(fresh, "Day").title, /Day 1 is ready/);
  const now = new Date("2026-12-24T09:00:00Z");
  const one = { done: [day1.slug], quiz: { [day1.slug]: { score: 6, total: 6 } } };
  // Day 1 done this morning: Day 2 opens tomorrow, in the learner's time zone.
  const today = dayRows(aiForHrCourse, one, { [day1.slug]: "2026-12-24T05:00:00Z" }, "Asia/Kolkata", now);
  assert.equal(heroDay(today).n, 1);
  assert.match(paceLine(today, "Day").title, /Day 2 opens Friday 25 December/);
  // Done yesterday: Day 2 is open today.
  const yesterday = dayRows(aiForHrCourse, one, { [day1.slug]: "2026-12-23T05:00:00Z" }, "Asia/Kolkata", now);
  assert.equal(heroDay(yesterday).n, 2);
  assert.match(paceLine(yesterday, "Day").title, /Day 2 is open today/);
  // Both done, the second one yesterday: Day 3 is open today.
  const day2 = aiForHrCourse.modules[1];
  const both = { [day1.slug]: "2026-12-22T05:00:00Z", [day2.slug]: "2026-12-23T05:00:00Z" };
  const two = dayRows(aiForHrCourse, { done: [day1.slug, day2.slug], quiz: {} }, both, "Asia/Kolkata", now);
  assert.equal(heroDay(two).n, 3);
  assert.match(paceLine(two, "Day").title, /Day 3 is open today/);
  // All three done: Day 4 is coming soon.
  const day3 = aiForHrCourse.modules[2];
  const three = dayRows(aiForHrCourse, { done: [day1.slug, day2.slug, day3.slug], quiz: {} }, { ...both, [day3.slug]: "2026-12-24T05:00:00Z" }, "Asia/Kolkata", now);
  assert.match(paceLine(three, "Day").title, /Day 4 is coming soon/);
});

for (const n of [2, 3]) test(`Day ${n} has a video, notes, the sorting practice and a pass-4-of-6 quiz`, () => {
  const day = aiForHrCourse.modules[n - 1];
  assert.equal(day.number, n);
  const v = day.blocks.find((b) => b.type === "video");
  assert.ok(v && v.type === "video" && v.file === `day-0${n}.mp4`);
  const q = day.blocks.find((b) => b.type === "quiz");
  assert.ok(q && q.type === "quiz" && q.questions.length === 6 && q.passMark === 4);
  const practice = day.blocks.find((b) => b.type === "visual");
  assert.ok(practice && practice.type === "visual" && practice.visual.kind === "classify");
  if (practice.visual.kind === "classify") {
    const ids = new Set(practice.visual.buckets.map((b) => b.id));
    assert.ok(practice.visual.items.every((i) => ids.has(i.bucket)));
  }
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

test("the longest streak and the last five weeks come from the days completed", () => {
  const at = (d: string) => `${d}T06:00:00.000Z`;
  const done = { a: at("2026-12-10"), b: at("2026-12-11"), c: at("2026-12-12"), d: at("2026-12-24"), e: at("2026-12-26") };
  assert.equal(longestStreak(done, "Asia/Kolkata"), 3);
  assert.equal(longestStreak({}, "Asia/Kolkata"), 0);
  // Saturday 26 December: the week is Monday first, so Sunday is still ahead.
  const weeks = heat(done, "Asia/Kolkata", new Date("2026-12-26T09:00:00Z"));
  assert.equal(weeks.length, 35);
  assert.deepEqual(weeks.slice(28), ["off", "off", "off", "on", "off", "today", "future"]);
  assert.equal(weeks.filter((h) => h === "on" || h === "today").length, 5);
});

test("badges follow the days done, and a course without modules stays one list", () => {
  const rows = dayRows(aiForHrCourse, { done: [day1.slug], quiz: { [day1.slug]: { score: 6, total: 6 } } }, { [day1.slug]: "2026-12-24T05:00:00Z" }, "Asia/Kolkata");
  assert.deepEqual(groupsOf(aiForHrCourse, rows), []);
  const badges = badgesOf(aiForHrCourse, rows, 1);
  assert.deepEqual(badges.filter((b) => b.on).map((b) => b.name), ["First day", "Perfect score"]);
  // Twelve days can't hold a 14-day streak.
  assert.ok(!badges.some((b) => b.name === "14-day streak"));
});
