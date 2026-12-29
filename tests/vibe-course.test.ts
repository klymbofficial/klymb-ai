import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { assessmentOf, dayRows, extrasOf, groupOfDay, groupsOf, heroDay, notesOf, videoMinutes, videosOf } from "../src/components/hr-app/model";
import { partKey } from "../src/components/hr-app/spots";
import { FEATURED, LIVE_COURSES, libraryCourses } from "../src/data/course-cards";
import { vibeCodeCourse as course } from "../src/data/courses/vibe-code-to-production/course";
import { getCourse } from "../src/data/courses/registry";
import { passingQuiz } from "../src/lib/course-pace";
import { shareCard } from "../src/lib/share-card";
import { VIBE_COURSE, VIBE_INTRO, VIBE_LIST_PRICE, VIBE_PATH, VIBE_PRICE, VIBE_PRICE_PAISE } from "../src/lib/vibe-course";

const TWO_PARTS = [4, 6, 8, 11, 14, 17, 18, 19, 20];
const TZ = "Asia/Kolkata";

test("Vibe Code to Production runs Day 0 to Day 21, in order, each with its own address", () => {
  assert.equal(getCourse(VIBE_COURSE), course);
  assert.deepEqual(course.modules.map((m) => m.number), Array.from({ length: 22 }, (_, i) => i));
  assert.deepEqual(course.modules.map((m) => m.slug), Array.from({ length: 22 }, (_, i) => `day-${String(i).padStart(2, "0")}`));
  assert.equal(course.app, VIBE_PATH);
  assert.equal(course.countFrom, 0);
});

for (const day of course.modules) test(`Day ${day.number}: its videos, notes and a pass-4-of-6 quiz`, () => {
  const nn = String(day.number).padStart(2, "0");
  const main = videosOf(day);
  assert.equal(main.length, TWO_PARTS.includes(day.number) ? 2 : 1);
  if (main.length === 2) {
    assert.deepEqual(main.map((v) => v.file), [`day-${nn}-a.mp4`, `day-${nn}-b.mp4`]);
    assert.ok(main[0].part?.startsWith("Part A") && main[1].part?.startsWith("Part B"));
  } else assert.equal(main[0].file, day.number === 0 ? "day-00-b.mp4" : `day-${nn}.mp4`);
  for (const v of [...main, ...extrasOf(day)]) assert.ok(v.poster && existsSync(`public${v.poster}`), v.poster);
  assert.ok(videoMinutes(day) > 0 && videoMinutes(day) < day.minutes, "the day takes longer than its videos");
  const q = passingQuiz(day);
  assert.ok(q && q.questions.length === 6 && q.passMark === 4);
  for (const x of q.questions) assert.ok(x.answer >= 0 && x.answer < x.options.length && new Set(x.options).size === x.options.length && x.why, x.q);
  assert.ok(new Set(q.questions.map((x) => x.answer)).size > 1, "the right answers don't all sit under one letter");
  const notes = notesOf(day);
  assert.ok(notes.length > 5 && !notes.some((b) => b.type === "video" || b.type === "quiz"));
});

test("Day 0 offers the five tool videos as optional extras", () => {
  const extras = extrasOf(course.modules[0]);
  assert.equal(extras.length, 5);
  assert.ok(extras.every((v) => v.optional && v.file.startsWith("tool-")));
  assert.ok(course.modules.slice(1).every((d) => extrasOf(d).length === 0));
});

test("Day 0 keeps setup progress and links to VibeKart below the player and in Step 2", () => {
  const setup = course.modules[0];
  const [video] = videosOf(setup);
  assert.equal(video.part, undefined);
  assert.equal(partKey(setup.slug, 0, video.file), "day-00#day-00-b.mp4");
  const repo = "https://github.com/manuVrtti/vibekart";
  assert.equal(setup.videoResource?.url, repo);
  const i = setup.blocks.findIndex((b) => b.type === "h2" && b.id === "step-2");
  assert.ok(i >= 0);
  const steps = setup.blocks[i + 1];
  assert.ok(steps.type === "list" && steps.ordered && steps.items[0].includes(`[VibeKart repository](${repo})`));
  assert.ok(course.modules.slice(1).every((d) => !d.videoResource));
});

test("one public intro and 36 distinct videos in the paid course", () => {
  assert.equal(VIBE_INTRO.file, "day-00-a.mp4");
  assert.ok(existsSync(`public${VIBE_INTRO.poster}`));
  const files = [VIBE_INTRO.file, ...course.modules.flatMap((d) => d.blocks.flatMap((b) => (b.type === "video" ? [b.file] : [])))];
  assert.equal(files.length, 37);
  assert.equal(new Set(files).size, 37);
  assert.ok(files.every((f) => /^[a-z0-9-]+\.mp4$/.test(f)));
});

test("a two-part day resumes each part on its own", () => {
  assert.equal(partKey("day-04", 0, "day-04-a.mp4"), "day-04");
  assert.equal(partKey("day-04", 1, "day-04-b.mp4"), "day-04#day-04-b.mp4");
});

test("the modules cover every day once, with seven assessments on the handbook's pass marks", () => {
  const groups = course.groups!;
  assert.equal(groups[0].from, 1);
  assert.equal(groups.at(-1)!.to, course.modules.length);
  for (let i = 1; i < groups.length; i++) assert.equal(groups[i].from, groups[i - 1].to + 1);
  const tests = groups.flatMap((g) => (g.assessment ? [g.assessment] : []));
  assert.deepEqual(tests.map((a) => [a.slug, a.questions.length, a.passMark]), [
    ["module-1-assessment", 10, 8], ["module-2-assessment", 12, 10], ["module-3-assessment", 15, 12], ["module-4-assessment", 10, 8],
    ["module-5-assessment", 8, 7], ["module-6-assessment", 8, 7], ["module-7-assessment", 10, 8],
  ]);
  for (const a of tests) for (const x of a.questions) assert.ok(x.options.length === 4 && x.answer >= 0 && x.answer < 4 && x.why, x.q);
  // Assessment slugs never clash with a day's.
  const days = new Set(course.modules.map((m) => m.slug));
  assert.ok(tests.every((a) => !days.has(a.slug)));
  assert.equal(assessmentOf(course, "module-3-assessment")?.group.title, "Data & Secrets");
  assert.equal(groupOfDay(course, 9)?.title, "Data & Secrets");
});

test("one day opens at a time, and a module's assessment opens once its days are done", () => {
  const fresh = dayRows(course, { done: [], quiz: {} }, {}, TZ);
  assert.equal(heroDay(fresh).day, 0);
  assert.ok(fresh.slice(1).every((r) => r.state.state === "locked"));
  assert.ok(groupsOf(course, fresh).every((g) => !g.assessment?.open));

  // Day 0 to Day 3 done on four days in a row: Module 1 (Days 1–3) can be taken.
  const slugs = course.modules.slice(0, 4).map((m) => m.slug);
  const doneAt = Object.fromEntries(slugs.map((s, i) => [s, new Date(Date.UTC(2027, 0, 1 + i, 5)).toISOString()]));
  const progress = { done: slugs, quiz: {} };
  const rows = dayRows(course, progress, doneAt, TZ, new Date("2027-01-04T12:00:00Z"));
  const [start, m1, m2] = groupsOf(course, rows, progress);
  assert.equal(start.assessment, null);
  assert.ok(m1.assessment?.open && !m1.assessment.done);
  assert.ok(!m2.assessment?.open);
  // Day 4 opens the calendar day after Day 3, not the same day.
  assert.notEqual(rows[4].state.state, "open");
  const tomorrow = dayRows(course, progress, doneAt, TZ, new Date("2027-01-05T06:00:00Z"));
  assert.equal(tomorrow[4].state.state, "open");

  const passed = { done: [...slugs, "module-1-assessment"], quiz: { "module-1-assessment": { score: 9, total: 10 } } };
  const after = groupsOf(course, dayRows(course, passed, doneAt, TZ), passed)[1];
  assert.ok(after.assessment?.done);
  assert.deepEqual(after.assessment?.score, { score: 9, total: 10 });
});

test("the course is paid: ₹2,999 struck through, ₹499 charged, and listed in the library", () => {
  assert.equal(VIBE_PRICE, 499);
  assert.equal(VIBE_LIST_PRICE, 2999);
  assert.equal(VIBE_PRICE_PAISE, 49900);
  const card = libraryCourses.find((c) => c.slug === VIBE_COURSE);
  assert.ok(card && !card.free && card.href === VIBE_PATH);
  assert.ok(LIVE_COURSES.includes(VIBE_COURSE), "listed in the live library (owner, 28 Dec)");
  assert.ok(FEATURED.includes(VIBE_COURSE), "on the library's opening view (owner, 28 Dec)");
  assert.ok(shareCard(VIBE_COURSE)?.name === course.title, "a shared link shows this course's card");
});

test("payments open the course, and the order route charges the server's price", () => {
  const payments = readFileSync("src/lib/payments.ts", "utf8");
  assert.match(payments, /paid\.track in \([^)]*\$\{VIBE_COURSE\}/);
  const order = readFileSync("src/app/api/vibe/order/route.ts", "utf8");
  assert.match(order, /amount: VIBE_PRICE_PAISE/);
  assert.match(order, /hasCourseAccess\(email, VIBE_COURSE, \{ failOpen: false \}\)/);
  const migration = readFileSync("db/migrations/0146_vibe_code_course.sql", "utf8");
  assert.match(migration, /payments_track_check[\s\S]*'vibe-code-to-production'\)\);/);
  assert.match(migration, /enrollments_course_check[\s\S]*'subscription','vibe-code-to-production'\)\);/);
});

test("only the intro is public, paid lessons and saving a day require access", () => {
  const video = readFileSync("src/app/api/courses/[course]/video/[file]/route.ts", "utf8");
  assert.match(video, /const publicIntro = course === VIBE_COURSE && file === VIBE_INTRO.file;/);
  assert.match(video, /PAID\.has\(course\) && !\(await hasCourseAccess\(email, course, \{ failOpen: false \}\)\)/);
  const save = readFileSync("src/app/(learn)/learn/courses/actions.ts", "utf8");
  assert.match(save, /course === VIBE_COURSE && !\(await hasCourseAccess\(email, course, \{ failOpen: false \}\)\)/);
  const page = readFileSync("src/app/(course)/learn/vibe-code-to-production/page.tsx", "utf8");
  assert.match(page, /hasCourseAccess\(email, VIBE_COURSE, \{ failOpen: false \}\)/);
});

test("inside Instagram, Buy opens a real browser instead of Google's error", () => {
  const page = readFileSync("src/app/(course)/learn/vibe-code-to-production/page.tsx", "utf8");
  assert.match(page, /inAppBrowser\(\(await headers\(\)\)\.get\("user-agent"\)/);
  const buy = readFileSync("src/components/vibe-overview/BuyButton.tsx", "utf8");
  assert.ok(buy.indexOf("!signedIn && inApp") < buy.indexOf("action={vibeSignIn}"), "checked before the Google sign-in form");
});
