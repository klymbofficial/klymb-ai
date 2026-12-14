import assert from "node:assert/strict";
import { test } from "node:test";
import { buildAiEngDetail, buildSdDetail } from "../src/lib/company/person-detail";
import {
  activityByDay, attentionFor, checkResults, difficulties, finalResults, hardest, measure, needsAttention, overview, recentActivity, topPerformers,
  type InsightCourse, type InsightPerson,
} from "../src/lib/company/upskill-insights";

// 14 Dec 2026, 12:00 India time.
const NOW = new Date("2026-12-14T06:30:00Z");
const MODULES = [{ title: "Basics", lessons: [{ id: "0-0", no: 1, title: "Intro" }, { id: "0-1", no: 2, title: "Caching" }, { id: "0-2", no: 3, title: "Queues" }] }];
const SD: InsightCourse = { unit: "lesson", total: 3, final: { mark: 70, tries: 3 } };

type Check = { lesson: string; bestScore: number; attempts: number; passedAt: string | null; updatedAt: string };
function sd(name: string, checks: Check[], finals: { attempt: number; score: number; takenAt: string }[] = [], extra: Partial<InsightPerson> = {}): InsightPerson {
  const assignedAt = extra.assignedAt ?? "2026-12-01T05:00:00Z";
  return {
    email: `${name.toLowerCase()}@acme.test`, name, teamName: null, requirement: "required", dueOn: "2026-12-31", assignedAt, ...extra,
    detail: buildSdDetail({ modules: MODULES, checks, finals, reminders: [], assignedAt, finalMark: 70, finalTries: 3 }),
  };
}
const pass = (lesson: string, at: string, score = 90, attempts = 1): Check => ({ lesson, bestScore: score, attempts, passedAt: at, updatedAt: at });
const fail = (lesson: string, at: string, score: number, attempts: number): Check => ({ lesson, bestScore: score, attempts, passedAt: null, updatedAt: at });

const asha = sd("Asha", [pass("0-0", "2026-12-02T05:00:00Z"), pass("0-1", "2026-12-03T05:00:00Z", 80, 2), pass("0-2", "2026-12-04T05:00:00Z")], [{ attempt: 1, score: 85, takenAt: "2026-12-05T05:00:00Z" }]);
const ben = sd("Ben", [pass("0-0", "2026-12-02T05:00:00Z"), fail("0-1", "2026-12-12T05:00:00Z", 40, 4)]);
const cara = sd("Cara", [pass("0-0", "2026-12-02T05:00:00Z"), fail("0-1", "2026-12-03T05:00:00Z", 50, 2)]);
const dev = sd("Dev", []);
const eli = sd("Eli", [pass("0-0", "2026-12-02T05:00:00Z")], [], { dueOn: "2026-12-10" });
const SD_PEOPLE = [asha, ben, cara, dev, eli];
const ms = SD_PEOPLE.map((p) => measure(p, SD, NOW));

test("overview: every person in exactly one stage, overdue apart from progressing", () => {
  const o = overview(ms, SD);
  assert.deepEqual(o.stages, { finished: 1, progressing: 2, not_started: 1, overdue: 1 });
  assert.equal(o.assigned, 5);
  assert.equal(o.progressing, 3);
  assert.equal(o.overdue, 1);
});

test("final results: separate from lessons, banded, with the first-try passes", () => {
  const f = finalResults(ms, SD.final!);
  assert.equal(f.taken, 1);
  assert.equal(f.passed, 1);
  assert.equal(f.firstTry, 1);
  assert.equal(f.bands[8], 1);
  assert.equal(f.avgBest, 85);
});

test("top performers: a passed final ranks first, with its evidence", () => {
  const top = topPerformers(ms, SD);
  assert.equal(top[0].m.person.name, "Asha");
  assert.equal(top[0].evidence[0], "Final 85% on the first try");
  assert.ok(top.every((t) => t.m.done > 0));
  assert.ok(!top.some((t) => t.m.person.name === "Dev"));
});

test("attention: overdue, repeated tries, stopped and no activity, by the agreed rules", () => {
  const why = (p: InsightPerson) => attentionFor(measure(p, SD, NOW), SD, NOW).map((r) => r.kind);
  assert.deepEqual(why(eli), ["overdue", "stopped"]);
  assert.deepEqual(why(ben), ["repeated"]);
  // Two tries isn't "repeated"; quiet since 3 Dec is "stopped".
  assert.deepEqual(why(cara), ["stopped"]);
  assert.deepEqual(why(dev), ["no_activity"]);
  assert.deepEqual(why(asha), []);
  const { items, counts } = needsAttention(ms, SD, NOW);
  assert.equal(items[0].m.person.name, "Eli");
  assert.equal(counts.stopped, 2);
});

test("attention: due within a week and behind pace is 'deadline close'", () => {
  const p = sd("Fay", [pass("0-0", "2026-12-13T05:00:00Z")], [], { assignedAt: "2026-11-20T05:00:00Z", dueOn: "2026-12-18" });
  assert.deepEqual(attentionFor(measure(p, SD, NOW), SD, NOW).map((r) => r.kind), ["deadline"]);
  // The same person with a month to go is not flagged.
  const later = sd("Fay", [pass("0-0", "2026-12-13T05:00:00Z")], [], { assignedAt: "2026-12-10T05:00:00Z", dueOn: "2027-01-31" });
  assert.deepEqual(attentionFor(measure(later, SD, NOW), SD, NOW), []);
});

test("activity: named events newest first, and people per day over 8 weeks", () => {
  const feed = recentActivity(SD_PEOPLE, SD);
  assert.equal(feed[0].who, "Ben");
  assert.equal(feed[0].text, "hasn't passed lesson 2: Caching yet");
  assert.ok(feed.some((e) => e.text === "scored 85% on the final assessment"));
  assert.ok(feed.some((e) => e.text === "completed lesson 2: Caching" && e.sub === "Quiz 80%, 2 tries"));
  const days = activityByDay(SD_PEOPLE, NOW);
  assert.equal(days.length, 56);
  assert.equal(days.at(-1)!.date, "2026-12-14");
  assert.equal(days.find((d) => d.date === "2026-12-02")!.people, 4);
});

test("difficulties: the lesson several people are stuck on comes first", () => {
  const ds = difficulties(SD_PEOPLE);
  const caching = ds[1];
  assert.equal(caching.stuck, 2);
  assert.equal(caching.passed, 1);
  assert.equal(caching.hard, true);
  assert.deepEqual(caching.stuckPeople.map((p) => p.who), ["Ben", "Cara"]);
  assert.equal(hardest(ds)[0].title, "Caching");
  assert.equal(ds[0].hard, false);
});

// ── AI Engineering ──

const AI: InsightCourse = { unit: "day", total: 2, final: null };
const rule = (label: string, passed: boolean) => ({ path: "day-01/prompt.md", label, passed });
function ai(name: string, checks: { day: number; passed: boolean; at: string; missing?: string }[]): InsightPerson {
  return {
    email: `${name.toLowerCase()}@acme.test`, name, teamName: "Platform", requirement: "recommended", dueOn: null, assignedAt: "2026-12-08T05:00:00Z",
    detail: buildAiEngDetail({
      days: [{ day: 1, title: "Prompt engineering" }, { day: 2, title: "First API call" }],
      checks: checks.map((c, i) => ({ day: c.day, passed: c.passed, results: [rule(c.missing ?? "Has a role prompt", c.passed)], commitSha: `abc${i}def0123`, checkedAt: c.at, trigger: "push", repo: "acme/ai" })),
      watched: {}, links: [], reminders: [], assignedAt: "2026-12-08T05:00:00Z",
    }),
  };
}

test("AI Engineering: first-check rate and failed checks stand in for the assessment", () => {
  const gita = ai("Gita", [{ day: 1, passed: true, at: "2026-12-09T05:00:00Z" }, { day: 2, passed: true, at: "2026-12-10T05:00:00Z" }]);
  const hari = ai("Hari", [{ day: 1, passed: false, at: "2026-12-09T05:00:00Z" }, { day: 1, passed: true, at: "2026-12-09T06:00:00Z" }, { day: 2, passed: false, at: "2026-12-11T05:00:00Z", missing: "Reads the key" }, { day: 2, passed: false, at: "2026-12-12T05:00:00Z", missing: "Reads the key" }, { day: 2, passed: false, at: "2026-12-13T05:00:00Z", missing: "Reads the key" }]);
  const ira = ai("Ira", [{ day: 2, passed: false, at: "2026-12-13T05:00:00Z", missing: "Reads the key" }]);
  const people = [gita, hari, ira];
  const m = people.map((p) => measure(p, AI, NOW));
  assert.equal(m[0].firstTryRate, 100);
  assert.equal(m[1].firstTryRate, 0);
  assert.equal(m[1].failedChecks, 4);
  assert.equal(m[1].assessment, 0);
  assert.equal(m[1].attempts, 4);
  const c = checkResults(m);
  assert.deepEqual([c.firstTry, c.afterFixes, c.stillFailing], [2, 1, 2]);
  assert.equal(c.firstTryRate, 67);
  assert.equal(topPerformers(m, AI)[0].m.person.name, "Gita");
  assert.deepEqual(attentionFor(m[1], AI, NOW).map((r) => r.kind), ["repeated"]);
  const day2 = difficulties(people)[1];
  assert.equal(day2.stuck, 2);
  assert.deepEqual(day2.missing, [{ label: "Reads the key", people: 2 }]);
  const feed = recentActivity(people, AI);
  assert.ok(feed.some((e) => e.who === "Gita" && e.text === "completed Day 2: First API call"));
  assert.ok(feed.some((e) => e.text === "failed the Day 2 check" && e.sub === "Missing: Reads the key"));
});
