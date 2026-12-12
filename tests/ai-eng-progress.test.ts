import assert from "node:assert/strict";
import { test } from "node:test";
import { dayProgress, hasStarted } from "../src/lib/company/ai-eng-progress";
import type { DayStatus } from "../src/lib/github/status";

const check = (passed: boolean, completedAt: string | null): DayStatus => ({
  completedAt,
  lastCheck: { passed, results: [], commitSha: "abc1234", checkedAt: completedAt ?? "2026-12-12T10:00:00Z", trigger: "push" },
});

test("nothing done yet is not started", () => {
  const p = dayProgress(undefined, null);
  assert.equal(p.stage, "not_started");
  assert.equal(p.complete, false);
});

test("watching alone starts the day but doesn't finish it", () => {
  const p = dayProgress(undefined, "2026-12-12T09:00:00Z");
  assert.equal(p.stage, "started");
  assert.equal(p.complete, false);
});

test("a failed check asks for changes, watched or not", () => {
  assert.equal(dayProgress(check(false, null), null).stage, "fix");
  assert.equal(dayProgress(check(false, null), "2026-12-12T09:00:00Z").stage, "fix");
});

test("a passed check completes the day without the video", () => {
  const p = dayProgress(check(true, "2026-12-12T10:00:00Z"), null);
  assert.equal(p.stage, "complete");
  assert.equal(p.complete, true);
  assert.equal(p.completedAt, "2026-12-12T10:00:00Z");
});

test("watching later doesn't move when the day was completed", () => {
  const p = dayProgress(check(true, "2026-12-12T10:00:00Z"), "2026-12-12T11:30:00Z");
  assert.equal(p.completedAt, "2026-12-12T10:00:00Z");
  assert.equal(p.watchedAt, "2026-12-12T11:30:00Z");
});

test("started means watched or pushed something", () => {
  assert.equal(hasStarted([dayProgress(undefined, null)]), false);
  assert.equal(hasStarted([dayProgress(undefined, "2026-12-12T09:00:00Z")]), true);
});
