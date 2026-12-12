import assert from "node:assert/strict";
import { test } from "node:test";
import { activityCalendar, buildAiEngDetail, buildSdDetail, currentStreak, detailCsvRows, paceVsDue, timeToStart, triesToPass } from "../src/lib/company/person-detail";

// 13 Dec 2026, 12:00 India time (a Sunday).
const NOW = new Date("2026-12-13T06:30:00Z");

test("pace: finished, no due date, overdue", () => {
  assert.equal(paceVsDue({ assignedAt: "2026-12-01T00:00:00Z", dueOn: "2026-12-20", done: 10, total: 10, unit: "lesson" }, NOW).key, "done");
  assert.equal(paceVsDue({ assignedAt: "2026-12-01T00:00:00Z", dueOn: null, done: 3, total: 10, unit: "lesson" }, NOW).key, "no_due");
  const late = paceVsDue({ assignedAt: "2026-12-01T00:00:00Z", dueOn: "2026-12-10", done: 3, total: 10, unit: "lesson" }, NOW);
  assert.equal(late.key, "overdue");
  assert.equal(late.label, "Overdue by 3 days");
  assert.match(late.detail, /7 lessons still to do/);
});

test("pace: behind, on track and ahead against a straight line to the due date", () => {
  // Assigned 3 Dec, due 22 Dec: 20 days; 10 days in, half of 20 lessons is expected.
  const base = { assignedAt: "2026-12-02T20:00:00Z", dueOn: "2026-12-22", total: 20, unit: "lesson" as const };
  assert.equal(paceVsDue({ ...base, done: 4 }, NOW).key, "behind");
  assert.match(paceVsDue({ ...base, done: 4 }, NOW).label, /Behind by 6 lessons/);
  assert.equal(paceVsDue({ ...base, done: 9 }, NOW).key, "on_track");
  assert.equal(paceVsDue({ ...base, done: 15 }, NOW).key, "ahead");
  assert.match(paceVsDue({ ...base, done: 10 }, NOW).detail, /10 lessons left, 10 days to go: about one a day/);
});

test("pace: no slack on a short course, so one missing day is behind", () => {
  // Assigned 8 Dec, due 16 Dec: 9 days, 5 in, so 1 of 2 days is expected.
  const p = paceVsDue({ assignedAt: "2026-12-08T05:00:00Z", dueOn: "2026-12-16", done: 0, total: 2, unit: "day" }, NOW);
  assert.equal(p.key, "behind");
  assert.equal(p.label, "Behind by 1 day");
});

test("pace: due today counts today as a day to go", () => {
  const p = paceVsDue({ assignedAt: "2026-12-01T00:00:00Z", dueOn: "2026-12-13", done: 0, total: 2, unit: "day" }, NOW);
  assert.match(p.detail, /2 days left, 1 day to go: about 2 a day/);
});

test("calendar: 8 Monday-first weeks ending this week, counted in India time", () => {
  // 23:00 UTC on 12 Dec is 13 Dec in India.
  const cal = activityCalendar(["2026-12-12T23:00:00Z", "2026-12-13T01:00:00Z", "2026-12-01T05:00:00Z"], NOW);
  assert.equal(cal.weeks.length, 8);
  assert.equal(cal.weeks[0][0].date, "2026-10-19");
  const last = cal.weeks[7];
  assert.equal(last[0].date, "2026-12-07");
  assert.equal(last[6].date, "2026-12-13");
  assert.equal(last[6].count, 2);
  assert.equal(cal.activeDays, 2);
  assert.equal(cal.spanDays, 56);
});

test("streak runs back from today, or from yesterday when today is quiet", () => {
  assert.equal(currentStreak(["2026-12-13T04:00:00Z", "2026-12-12T04:00:00Z", "2026-12-10T04:00:00Z"], NOW), 2);
  assert.equal(currentStreak(["2026-12-12T04:00:00Z", "2026-12-11T04:00:00Z"], NOW), 2);
  assert.equal(currentStreak(["2026-12-10T04:00:00Z"], NOW), 0);
});

const MODULES = [{ title: "Basics", lessons: [{ id: "0-0", no: 1, title: "Intro" }, { id: "0-1", no: 2, title: "Scale" }, { id: "0-2", no: 3, title: "Caches" }] }];

test("System Design: lessons, final tries, reminders and the timeline", () => {
  const d = buildSdDetail({
    modules: MODULES,
    checks: [
      { lesson: "0-0", bestScore: 90, attempts: 1, passedAt: "2026-12-05T05:00:00Z", updatedAt: "2026-12-05T05:00:00Z" },
      { lesson: "0-1", bestScore: 40, attempts: 3, passedAt: null, updatedAt: "2026-12-07T05:00:00Z" },
    ],
    finals: [{ attempt: 1, score: 55, takenAt: "2026-12-08T05:00:00Z" }],
    reminders: [{ at: "2026-12-09T05:00:00Z", by: "boss@acme.test", outcome: "sent" }],
    assignedAt: "2026-12-04T05:00:00Z",
    finalMark: 70,
    finalTries: 3,
  });
  assert.deepEqual(d.units.map((u) => u.state), ["done", "tried", "todo"]);
  assert.equal(d.units[1].tries, 3);
  assert.equal(d.final?.attempts[0].score, 55);
  assert.deepEqual(d.events.map((e) => e.text), [
    "Reminder emailed",
    "Final assessment, try 1 of 3: 55%",
    "Tried lesson 2: Scale, not passed yet",
    "Passed lesson 1: Intro",
    "Course assigned",
  ]);
  assert.equal(d.activity.length, 3);
  assert.equal(timeToStart("2026-12-04T05:00:00Z", d.activity), "Next day");
  assert.equal(triesToPass(d.units), 1);
});

const rule = (label: string, passed: boolean) => ({ path: "day-02/main.py", label, passed });

test("AI Engineering: every check with its items and commit link, first pass completes the day", () => {
  const d = buildAiEngDetail({
    days: [{ day: 1, title: "Prompt engineering" }, { day: 2, title: "First API call" }],
    checks: [
      { day: 1, passed: false, results: [rule("Has a role prompt", false)], commitSha: "aaaaaaa111", checkedAt: "2026-12-10T05:00:00Z", trigger: "push", repo: "priya/ai" },
      { day: 1, passed: true, results: [rule("Has a role prompt", true)], commitSha: "bbbbbbb222", checkedAt: "2026-12-10T07:00:00Z", trigger: "push", repo: "priya/ai" },
      { day: 1, passed: true, results: [rule("Has a role prompt", true)], commitSha: "ccccccc333", checkedAt: "2026-12-11T07:00:00Z", trigger: "manual", repo: "priya/ai" },
      { day: 2, passed: false, results: [rule("Reads the key from the environment", false), rule("Prints the answer", true)], commitSha: "ddddddd444", checkedAt: "2026-12-12T07:00:00Z", trigger: "push", repo: null },
    ],
    watched: { 1: "2026-12-09T05:00:00Z" },
    links: [{ repo: "priya/ai", linkedAt: "2026-12-09T06:00:00Z", unlinkedAt: null }],
    reminders: [],
    assignedAt: "2026-12-08T05:00:00Z",
  });
  const [d1, d2] = d.units;
  assert.equal(d1.state, "done");
  assert.equal(d1.doneAt, "2026-12-10T07:00:00.000Z");
  assert.equal(d1.tries, 3);
  assert.equal(d1.checks[0].commitUrl, "https://github.com/priya/ai/commit/ccccccc333");
  assert.equal(d2.state, "tried");
  assert.equal(d2.checks[0].commitUrl, null);
  assert.equal(d.repo?.url, "https://github.com/priya/ai");
  assert.equal(d.events[0].text, "Day 2 check failed");
  assert.match(d.events[0].sub ?? "", /missing: Reads the key from the environment$/);
  // Day 1 took two checks to pass; the later re-check doesn't count.
  assert.equal(triesToPass(d.units), 2);

  const rows = detailCsvRows([{ name: "Priya", email: "p@acme.test", team: null, requirement: "required", dueOn: "2026-12-20", assignedAt: "2026-12-08T05:00:00Z", pace: { key: "on_track", label: "On track", detail: "" }, detail: d }]);
  assert.equal(rows.length, 3);
  assert.equal(rows[0][7], "Day");
  assert.equal(rows[2][9], "Needs changes");
  assert.equal(rows[2].at(-1), "Reads the key from the environment");
});
