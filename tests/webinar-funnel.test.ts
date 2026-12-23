import { strict as assert } from "node:assert";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { FUNNEL_STEPS, funnelCopy, funnelDue, type FunnelSeat, type FunnelStep } from "../src/lib/webinar-funnel";
import { SUBSCRIPTION_PRICE } from "../src/lib/subscription";

// A Saturday class, 8:30 to 9:30 PM IST.
const start = Date.parse("2026-12-26T20:30:00+05:30"), end = Date.parse("2026-12-26T21:30:00+05:30");
const ist = (s: string) => Date.parse(s + "+05:30");
const buyer: FunnelSeat = { state: "confirmed", emailed: true, reachable: true, offer: true, paid: true };
const lead: FunnelSeat = { ...buyer, paid: false };
const at = (row: FunnelSeat, when: string) => funnelDue(row, ist(when), start, end);
const ctx = { root: "https://www.klymb.ai", slug: "test-event", title: "Find jobs that fit your CV", when: "Saturday · 8:30 PM IST",
  ticket: "https://www.klymb.ai/api/webinar/ticket?t=abc", links: "Your personal ticket\nhttps://www.klymb.ai/api/webinar/ticket?t=abc", allAccess: false };

// The cron runs each evening, 7:30 to about 10:25 PM IST: every window must hold one of those runs.
test("each step's window holds an evening run of the scheduler", () => {
  assert.deepEqual(at(lead, "2026-12-24T20:35:00"), ["warmup"], "Thursday evening, two days before");
  assert.deepEqual(at(lead, "2026-12-27T19:35:00"), ["offer"], "Sunday evening");
  assert.deepEqual(at(lead, "2026-12-28T19:35:00"), ["offer2"], "Monday evening");
  assert.deepEqual(at(lead, "2026-12-29T19:35:00"), ["offer3"], "Tuesday evening");
  assert.deepEqual(at(buyer, "2026-12-27T19:35:00"), ["next"], "buyers get the next course instead");
});

test("nothing is due outside the windows or after the follow-ups end", () => {
  assert.deepEqual(at(lead, "2026-12-24T19:35:00"), [], "before the warmup opens");
  assert.deepEqual(at(lead, "2026-12-26T21:45:00"), [], "the recap evening carries no offer");
  assert.deepEqual(at(lead, "2026-12-29T21:30:00"), [], "72 hours after the class");
  assert.deepEqual(at(buyer, "2026-12-28T19:35:00"), [], "buyers get one email, not three");
});

test("people who bought anything never get the offers", () => {
  for (const when of ["2026-12-27T19:35:00", "2026-12-28T19:35:00", "2026-12-29T19:35:00"]) {
    assert.ok(!at(buyer, when).some((s) => s.startsWith("offer")), when);
  }
});

test("a stop, a cancellation or a missing ticket ends the funnel", () => {
  assert.deepEqual(at({ ...lead, reachable: false }, "2026-12-27T19:35:00"), []);
  assert.deepEqual(at({ ...lead, state: "cancelled" }, "2026-12-27T19:35:00"), []);
  assert.deepEqual(at({ ...lead, emailed: false }, "2026-12-24T20:35:00"), [], "no warmup before the ticket");
  assert.deepEqual(at({ ...lead, state: "waiting" }, "2026-12-24T20:35:00"), [], "the warmup is for confirmed seats");
  assert.deepEqual(at({ ...lead, state: "waiting" }, "2026-12-27T19:35:00"), ["offer"], "the waitlist still gets the follow-up");
});

test("people who did not agree to course emails get none of them", () => {
  for (const row of [{ ...lead, offer: false }, { ...buyer, offer: false }]) {
    for (const when of ["2026-12-27T19:35:00", "2026-12-28T19:35:00", "2026-12-29T19:35:00"]) assert.deepEqual(at(row, when), [], when);
    assert.deepEqual(at(row, "2026-12-24T20:35:00"), ["warmup"], "the warmup is about the class itself");
  }
});

test("the emails state the real price and invent no deadline", () => {
  const all = FUNNEL_STEPS.map((s: FunnelStep) => funnelCopy(s, ctx).join("\n")).join("\n");
  assert.match(all, new RegExp("₹" + SUBSCRIPTION_PRICE.toLocaleString("en-IN")));
  assert.doesNotMatch(all, /6,000|hours left|ends tonight|only \d+ seats|last chance|hurry/i);
  assert.match(funnelCopy("offer3", ctx)[1], /last email/i);
  assert.match(funnelCopy("offer2", ctx)[1], /not a job offer/i, "the refund says it promises interviews, not jobs");
});

test("offer links go through the ticket, so clicks are counted", () => {
  for (const s of ["offer", "offer2", "offer3"] as const) assert.match(funnelCopy(s, ctx)[1], /ticket\?t=abc&view=offer/);
  assert.match(funnelCopy("next", { ...ctx, allAccess: true })[1], /\/dashboard\?utm_source=webinar/);
  assert.doesNotMatch(funnelCopy("next", { ...ctx, allAccess: true })[1], /view=offer/, "All-Access holders are not sold All-Access");
});

test("the scheduler runs every evening and the funnel stays off unless named for the event", () => {
  const cron = JSON.parse(readFileSync("vercel.json", "utf8")).crons.find((c: { path: string }) => c.path === "/api/cron/webinar");
  assert.equal(cron.schedule, "0,5,15,25,35,45,50,55 14-16 * * *");
  const flow = readFileSync("src/lib/webinar-flow.ts", "utf8");
  assert.match(flow, /process\.env\.WEBINAR_FUNNEL === WEBINAR\.slug/);
  assert.match(flow, /isFunnelStep\(step\) && !funnelOn\(\)\) return false/);
  assert.match(flow, /List-Unsubscribe-Post/);
});
