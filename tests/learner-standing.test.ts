import { strict as assert } from "node:assert";
import { test } from "node:test";
import { filterLearners, standingByActivity, type LearnerRow } from "../src/lib/learner-standing";

const NOW = Date.parse("2026-12-14T12:00:00Z");
const ago = (days: number) => new Date(NOW - days * 864e5).toISOString();

test("standing by activity: on track within 2 days, behind up to 7, stopped after", () => {
  assert.equal(standingByActivity({ done: 3, total: 60, lastActive: ago(1) }, NOW), "on-track");
  assert.equal(standingByActivity({ done: 3, total: 60, lastActive: ago(2) }, NOW), "on-track");
  assert.equal(standingByActivity({ done: 3, total: 60, lastActive: ago(5) }, NOW), "behind");
  assert.equal(standingByActivity({ done: 3, total: 60, lastActive: ago(8) }, NOW), "stopped");
  assert.equal(standingByActivity({ done: 0, total: 60, lastActive: null }, NOW), "not-started");
  assert.equal(standingByActivity({ done: 60, total: 60, lastActive: ago(20) }, NOW), "finished");
  assert.equal(standingByActivity({ done: 4, total: 30, lastActive: ago(0), status: "completed" }, NOW), "finished");
  assert.equal(standingByActivity({ done: 4, total: 30, lastActive: ago(0), status: "withdrawn" }, NOW), "stopped");
});

const row = (email: string, course: string, more: Partial<LearnerRow> = {}): LearnerRow => ({
  key: `${email}:${course}`, email, name: null, phone: null, course, courseName: course === "claude" ? "Claude bootcamp" : "System Design",
  enrolledAt: ago(10), source: "Paid", coupon: null, done: 0, total: 21, day: 1, unit: "lessons", standing: "not-started",
  note: null, lastActive: null, status: "active", learnerId: null, ...more,
});

const rows = [
  row("a@x.in", "system-design", { name: "Asha Rao", phone: "+91 9876543210", enrolledAt: ago(1), done: 5, standing: "on-track", lastActive: ago(0) }),
  row("a@x.in", "claude", { enrolledAt: ago(3), done: 2, total: 60, standing: "behind", lastActive: ago(4) }),
  row("b@x.in", "system-design", { enrolledAt: ago(5), done: 12, standing: "stopped", lastActive: ago(9) }),
];

test("newest enrolled first by default; search by name, email, phone or course", () => {
  assert.deepEqual(filterLearners(rows, {}, NOW).map((r) => r.key), ["a@x.in:system-design", "a@x.in:claude", "b@x.in:system-design"]);
  assert.equal(filterLearners(rows, { q: "asha" }, NOW).length, 1);
  assert.equal(filterLearners(rows, { q: "b@x" }, NOW).length, 1);
  assert.equal(filterLearners(rows, { q: "98765" }, NOW).length, 1);
  assert.equal(filterLearners(rows, { q: "claude" }, NOW).length, 1);
});

test("course, standing and 2+ courses filters; other sorts", () => {
  assert.equal(filterLearners(rows, { course: "system-design" }, NOW).length, 2);
  assert.deepEqual(filterLearners(rows, { standing: "stopped" }, NOW).map((r) => r.email), ["b@x.in"]);
  assert.deepEqual(filterLearners(rows, { multi: true }, NOW).map((r) => r.email), ["a@x.in", "a@x.in"]);
  assert.equal(filterLearners(rows, { sort: "ahead" }, NOW)[0].email, "b@x.in");
  assert.equal(filterLearners(rows, { sort: "quiet" }, NOW)[0].email, "b@x.in");
});
