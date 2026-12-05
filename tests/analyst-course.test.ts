import { strict as assert } from "node:assert";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { COURSES } from "../src/data/courses/registry";
import { ANALYST_ROUTE, PART_WORDS } from "../src/data/analyst-route";
import { experienceOptions } from "../src/data/program";
import { ANALYST_COURSE, ANALYST_PRICE, ANALYST_PRICE_PAISE, interviewStatus, joinProblems, linkedInState } from "../src/lib/analyst-course";

const ok = { name: "Asha Das", dial: "91", phone: "9876543210", city: "Guwahati", experience: experienceOptions[1], consent: true };

test("the course costs ₹199, and the order amount is that in paise", () => {
  assert.equal(ANALYST_PRICE, 199);
  assert.equal(ANALYST_PRICE_PAISE, 19900);
});

test("the course the offer sells is a registered course", () => {
  assert.ok(COURSES.some((c) => c.slug === ANALYST_COURSE));
});

test("a complete join form has no problems", () => {
  assert.deepEqual(joinProblems(ok), []);
});

test("each missing or invalid field is named, in form order", () => {
  assert.deepEqual(joinProblems({ ...ok, name: " " }), ["your name"]);
  assert.deepEqual(joinProblems({ ...ok, phone: "12345" }), ["a valid phone number"]);
  assert.deepEqual(joinProblems({ ...ok, city: "" }), ["your city"]);
  assert.deepEqual(joinProblems({ ...ok, experience: "forever" }), ["your experience"]);
  assert.deepEqual(joinProblems({ ...ok, consent: false }), ["your agreement to be contacted"]);
  assert.deepEqual(joinProblems({ name: "", dial: "91", phone: "", city: "", experience: "", consent: false }), [
    "your name", "a valid phone number", "your city", "your experience", "your agreement to be contacted",
  ]);
});

test("the LinkedIn link is optional, and must look like a profile when given", () => {
  assert.equal(linkedInState(""), "empty");
  assert.equal(linkedInState("   "), "empty");
  assert.equal(linkedInState("linkedin.com/in/asha-das"), "ok");
  assert.equal(linkedInState("https://www.linkedin.com/in/asha-das/"), "ok");
  assert.equal(linkedInState("https://in.linkedin.com/in/asha-das"), "ok");
  assert.equal(linkedInState("linkedin.com/company/klymb"), "bad");
  assert.equal(linkedInState("https://example.com/in/asha-das"), "bad");
  assert.equal(linkedInState("linkedin.com/in/" + "a".repeat(120)), "bad");
  assert.deepEqual(joinProblems({ ...ok, linkedin: "" }), []);
  assert.deepEqual(joinProblems({ ...ok, linkedin: "linkedin.com/in/asha-das" }), []);
  assert.deepEqual(joinProblems({ ...ok, linkedin: "nope" }), ["a LinkedIn link like linkedin.com/in/your-name, or leave it blank"]);
});

test("an over-long name or city is refused", () => {
  assert.equal(joinProblems({ ...ok, name: "a".repeat(121) }).length, 1);
  assert.equal(joinProblems({ ...ok, city: "a".repeat(81) }).length, 1);
});

const mods = ["m1", "m2", "m3"];

test("nobody is eligible for the interview with nothing done", () => {
  const s = interviewStatus(mods, { done: [], quiz: {} });
  assert.equal(s.eligible, false);
  assert.equal(s.done, 0);
  assert.deepEqual(s.missing.map((m) => m.needs), ["both", "both", "both"]);
});

test("every module done and every quiz at 70% or more earns the interview", () => {
  const s = interviewStatus(mods, { done: mods, quiz: { m1: { score: 5, total: 5 }, m2: { score: 7, total: 10 }, m3: { score: 4, total: 5 } } });
  assert.equal(s.eligible, true);
  assert.equal(s.passed, 3);
  assert.deepEqual(s.missing, []);
});

test("69% on one quiz, or one module not marked done, is not enough", () => {
  const quiz = { m1: { score: 5, total: 5 }, m2: { score: 69, total: 100 }, m3: { score: 5, total: 5 } };
  const low = interviewStatus(mods, { done: mods, quiz });
  assert.equal(low.eligible, false);
  assert.deepEqual(low.missing, [{ module: "m2", needs: "quiz" }]);
  const notDone = interviewStatus(mods, { done: ["m1", "m2"], quiz: { ...quiz, m2: { score: 7, total: 10 } } });
  assert.equal(notDone.eligible, false);
  assert.deepEqual(notDone.missing, [{ module: "m3", needs: "complete" }]);
});

test("a course with no modules never earns an interview", () => {
  assert.equal(interviewStatus([], { done: [], quiz: {} }).eligible, false);
});

test("the join page's module map names every module of the course, and each part has words", () => {
  const course = COURSES.find((c) => c.slug === ANALYST_COURSE)!;
  for (const m of course.modules) {
    assert.ok(ANALYST_ROUTE[m.slug], `${m.slug} has no entry in the join page's module map`);
    assert.ok(PART_WORDS[ANALYST_ROUTE[m.slug].part], `${m.slug}'s part has no words`);
  }
  assert.deepEqual(Object.keys(ANALYST_ROUTE).sort(), course.modules.map((m) => m.slug).sort(), "the map lists a module the course does not have");
});

test("the hiring partner logo the join page shows is in public/", () => {
  assert.ok(existsSync("public/partners/digikraft-360.png"));
});

test("the migration lets the course be paid for and enrolled on", () => {
  const sql = readFileSync("db/migrations/0104_data_analyst_course.sql", "utf8").replace(/--.*$/gm, "");
  assert.match(sql, /payments_track_check[\s\S]*'data-analyst'/);
  assert.match(sql, /enrollments_course_check[\s\S]*'data-analyst'/);
  assert.match(sql, /create table if not exists course\.course_registrations \(/);
});

test("the LinkedIn column is added as optional", () => {
  const sql = readFileSync("db/migrations/0105_course_registrations_linkedin.sql", "utf8").replace(/--.*$/gm, "");
  assert.match(sql, /add column if not exists linkedin text;/);
  assert.doesNotMatch(sql, /linkedin text not null/);
});

test("the free part is Module 1's intro and its first three sections, and stops before the quiz", async () => {
  const { freePreview, ANALYST_FREE_SECTIONS } = await import("../src/lib/analyst-course");
  const m1 = COURSES.find((c) => c.slug === ANALYST_COURSE)!.modules[0];
  const free = freePreview(m1.blocks);
  const h2s = free.filter((b) => b.type === "h2");
  assert.equal(ANALYST_FREE_SECTIONS, 3);
  assert.equal(h2s.length, 3);
  assert.ok(free.length < m1.blocks.length);
  assert.equal(m1.blocks[free.length].type, "h2", "the cut falls on a section heading");
  assert.ok(!free.some((b) => b.type === "quiz"), "the quiz is in the paid part");
  assert.deepEqual(freePreview([{ type: "p" }, { type: "h2" }]), [{ type: "p" }, { type: "h2" }], "a short module is shown whole");
});
