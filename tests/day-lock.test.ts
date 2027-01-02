import { strict as assert } from "node:assert";
import { test } from "node:test";
import { dayActionLabel, dayLockFor, dayZeroHref, nextDayFor } from "../src/lib/day-lock";
import { opensLater } from "../src/lib/release";

const at = (iso: string) => Date.parse(iso);

test("Day 1 is always open", () => {
  assert.equal(dayLockFor({ day: 1, price: 6999, paid: false, submittedDays: [] }), "open");
});

test("days unlock in order", () => {
  assert.equal(dayLockFor({ day: 3, price: 6999, paid: true, submittedDays: [1] }), "previous");
  assert.equal(dayLockFor({ day: 3, price: 6999, paid: true, submittedDays: [1, 2] }), "open");
});

test("a paid track asks for payment before Day 2, and before the order rule", () => {
  assert.equal(dayLockFor({ day: 2, price: 6999, paid: false, submittedDays: [1] }), "pay");
  assert.equal(dayLockFor({ day: 5, price: 6999, paid: false, submittedDays: [] }), "pay");
});

test("free tracks only follow the order rule", () => {
  assert.equal(dayLockFor({ day: 2, price: 0, paid: false, submittedDays: [1] }), "open");
  assert.equal(dayLockFor({ day: 3, price: 0, paid: false, submittedDays: [1] }), "previous");
});

test("a submitted day stays open for review", () => {
  assert.equal(dayLockFor({ day: 4, price: 6999, paid: false, submittedDays: [4] }), "open");
});

test("an admin on a challenge opens any day: out of order and unpaid", () => {
  assert.equal(dayLockFor({ day: 9, price: 0, paid: false, submittedDays: [1], admin: true }), "open");
  assert.equal(dayLockFor({ day: 30, price: 6999, paid: false, submittedDays: [], admin: true }), "open");
  assert.equal(dayLockFor({ day: 9, price: 0, paid: false, submittedDays: [1], admin: false }), "previous");
});

test("the next day is the first one not submitted, and none once all are in", () => {
  assert.equal(nextDayFor([], 30), 1);
  assert.equal(nextDayFor([1, 2, 3], 30), 4);
  assert.equal(nextDayFor(Array.from({ length: 30 }, (_, i) => i + 1), 30), null);
});

test("a day's button says start, continue or review", () => {
  assert.equal(dayActionLabel(1, false), "Start Day 1");
  assert.equal(dayActionLabel(7, false), "Continue Day 7");
  assert.equal(dayActionLabel(7, true), "Review Day 7");
});

test("Day 0 is always open: unpaid, nothing submitted", () => {
  assert.equal(dayLockFor({ day: 0, price: 6999, paid: false, submittedDays: [] }), "open");
  assert.equal(dayLockFor({ day: 0, price: 0, paid: false, submittedDays: [] }), "open");
});

test("the Claude bootcamp's Day 0 is there on every date: before, on and after the course opens", () => {
  for (const now of ["2026-11-27T12:00:00+05:30", "2026-12-05T00:00:00+05:30", "2026-12-05T15:00:00+05:30", "2027-01-20T09:00:00+05:30"]) {
    assert.equal(dayZeroHref("claude"), "/learn/tracks/claude/setup", now);
  }
  // Day 1 still waits for the release: only Day 0 ignores the date.
  assert.equal(opensLater("claude", at("2026-12-04T12:00:00+05:30")), "2026-12-05");
});

test("a track without a setup day has no Day 0", () => {
  assert.equal(dayZeroHref("data-science"), null);
  assert.equal(dayZeroHref("not-a-track"), null);
});

test("AI Product Manager is paid before Day 1; other paid tracks keep Day 1 free", () => {
  const pm = { price: 999, track: "ai-product-manager" };
  assert.equal(dayLockFor({ ...pm, day: 1, paid: false, submittedDays: [] }), "pay");
  assert.equal(dayLockFor({ ...pm, day: 1, paid: true, submittedDays: [] }), "open");
  assert.equal(dayLockFor({ ...pm, day: 2, paid: true, submittedDays: [] }), "previous");
  assert.equal(dayLockFor({ ...pm, day: 1, paid: false, submittedDays: [1] }), "open", "work already submitted stays open");
  assert.equal(dayLockFor({ ...pm, day: 2, paid: false, submittedDays: [1] }), "pay");
  assert.equal(dayLockFor({ day: 1, price: 999, paid: false, submittedDays: [], track: "qa-engineer" }), "open");
});
