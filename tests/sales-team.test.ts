import { strict as assert } from "node:assert";
import { test } from "node:test";
import { dailyOutreachOf, isTeamRange, monthOfTarget, percent, signupsNeededToday, splitEqually, targetOf, targetPace, teamRange } from "../src/lib/sales-team";

// Wednesday 10 December 2026, 15:00 India time.
const now = new Date("2026-12-10T09:30:00Z");

test("today and this month start at midnight India time and run to now", () => {
  const today = teamRange("today", now);
  assert.equal(today.start.toISOString(), "2026-12-09T18:30:00.000Z");
  assert.equal(today.end, now);
  const month = teamRange("month", now);
  assert.equal(month.start.toISOString(), "2026-11-30T18:30:00.000Z");
  assert.equal(month.month, "2026-12-01");
  assert.equal(month.dayOfMonth, 10);
  assert.equal(month.daysInMonth, 31);
});

test("this week starts on Monday, even across a month boundary", () => {
  assert.equal(teamRange("week", now).start.toISOString(), "2026-12-06T18:30:00.000Z");
  // Wednesday 2 December: Monday was 30 November.
  assert.equal(teamRange("week", new Date("2026-12-02T06:00:00Z")).start.toISOString(), "2026-11-29T18:30:00.000Z");
  // A Monday starts its own week.
  assert.equal(teamRange("week", new Date("2026-12-07T06:00:00Z")).start.toISOString(), "2026-12-06T18:30:00.000Z");
});

test("last month is the whole month before, and January looks back to December", () => {
  const last = teamRange("last_month", now);
  assert.equal(last.start.toISOString(), "2026-10-31T18:30:00.000Z");
  assert.equal(last.end.toISOString(), "2026-11-30T18:30:00.000Z");
  assert.equal(last.month, "2026-11-01");
  assert.equal(last.dayOfMonth, 30);
  assert.equal(teamRange("last_month", new Date("2027-01-05T06:00:00Z")).month, "2026-12-01");
});

test("just after midnight India time is already the next day", () => {
  // 00:10 IST on 1 January 2027 is still 31 December in UTC.
  const r = teamRange("month", new Date("2026-12-31T18:40:00Z"));
  assert.equal(r.month, "2027-01-01");
  assert.equal(r.dayOfMonth, 1);
});

test("pace is linear through the month, and there is none without a target", () => {
  assert.deepEqual(targetPace(3, 10, 10, 31), { target: 10, signed: 3, expected: 3, onPace: true, done: false });
  assert.equal(targetPace(2, 10, 20, 30)!.onPace, false);
  assert.equal(targetPace(10, 10, 5, 30)!.done, true);
  assert.equal(targetPace(4, null, 10, 31), null);
  assert.equal(targetPace(4, 0, 10, 31), null);
});

test("targets are whole numbers up to 10,000; months are first days", () => {
  assert.equal(targetOf("12"), 12);
  assert.equal(targetOf(" 0 "), 0);
  assert.equal(targetOf("-1"), null);
  assert.equal(targetOf("2.5"), null);
  assert.equal(targetOf("10001"), null);
  assert.equal(targetOf(""), null);
  assert.equal(monthOfTarget("2026-12-01"), "2026-12-01");
  assert.equal(monthOfTarget("2026-12-02"), null);
  assert.equal(monthOfTarget("2026-13-01"), null);
});

test("percent and range keys", () => {
  assert.equal(percent(1, 4), "25%");
  assert.equal(percent(1, 0), "—");
  assert.ok(isTeamRange("week"));
  assert.ok(!isTeamRange("ytd"));
});

test("sign-ups needed today spread what's left over the days left, today included", () => {
  // 20 a month, 5 signed before the 10th of a 31-day month: 15 over 22 days.
  assert.equal(signupsNeededToday(20, 5, 10, 31), 1);
  assert.equal(signupsNeededToday(30, 0, 31, 31), 30);
  assert.equal(signupsNeededToday(10, 12, 15, 30), 0);
  assert.equal(signupsNeededToday(null, 0, 1, 30), null);
  assert.equal(signupsNeededToday(0, 0, 1, 30), null);
});

test("a daily outreach target is a whole number from 1 to 1,000", () => {
  assert.equal(dailyOutreachOf("30"), 30);
  assert.equal(dailyOutreachOf(" 5 "), 5);
  assert.equal(dailyOutreachOf("0"), null);
  assert.equal(dailyOutreachOf("1001"), null);
  assert.equal(dailyOutreachOf("2.5"), null);
  assert.equal(dailyOutreachOf(""), null);
});

test("an equal split gives the first people the extras and uses every lead once", () => {
  const parts = splitEqually([1, 2, 3, 4, 5, 6, 7], ["a", "b", "c"]);
  assert.deepEqual(parts.map((p) => p.ids), [[1, 2, 3], [4, 5], [6, 7]]);
  assert.deepEqual(splitEqually([1], ["a", "b"]).map((p) => p.ids.length), [1, 0]);
  assert.deepEqual(splitEqually([1, 2], []), []);
});
