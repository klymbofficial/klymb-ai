import { strict as assert } from "node:assert";
import { test } from "node:test";
import { appOf, dailyOf, reelOf, splitBy, stepCounts, trailsOf, type PartnerEvent } from "../src/lib/partner-detail";

const ev = (anon: string, step: string, at: string, more: Partial<PartnerEvent> = {}): PartnerEvent =>
  ({ anon, email: null, step, campaign: null, inApp: false, device: "phone", at, ...more });

const events = [
  ev("a", "view", "2026-12-01T05:00:00Z", { campaign: "reel1", inApp: true }),
  ev("a", "open_browser", "2026-12-01T05:01:00Z", { inApp: true }),
  ev("a", "google", "2026-12-01T05:02:00Z", { email: "a@x.in" }),
  ev("a", "rzp_open", "2026-12-01T05:03:00Z", { email: "a@x.in" }),
  ev("a", "paid", "2026-12-01T05:04:00Z", { email: "a@x.in" }),
  ev("b", "view", "2026-12-02T10:00:00Z", { campaign: "story1", device: "desktop" }),
  ev("b", "rzp_open", "2026-12-02T10:05:00Z"),
  ev("b", "rzp_closed", "2026-12-02T10:06:00Z"),
  ev("c", "view", "2026-12-02T11:00:00Z"),
  ev("c", "view", "2026-12-02T11:01:00Z"),
];

test("a trail keeps each visitor's steps in order, without repeats", () => {
  const [c, b, a] = trailsOf(events);
  assert.equal(a.anon, "a");
  assert.deepEqual(a.steps.map((s) => s.step), ["view", "open_browser", "google", "rzp_open", "paid"]);
  assert.equal(a.email, "a@x.in");
  assert.equal(a.campaign, "reel1");
  assert.ok(a.inApp && a.bought);
  assert.deepEqual(c.steps.map((s) => s.step), ["view"]);
  assert.equal(b.furthest, "rzp_open");
  assert.equal(b.stuck, "rzp_closed");
});

test("a buyer counts as bought even if the paid step wasn't tracked", () => {
  const t = trailsOf([ev("x", "rzp_open", "2026-12-03T00:00:00Z", { email: "x@x.in" })], new Set(["x@x.in"]));
  assert.ok(t[0].bought);
  assert.equal(t[0].furthest, "paid");
});

test("step counts and splits", () => {
  const trails = trailsOf(events);
  const n = Object.fromEntries(stepCounts(trails).map((s) => [s.key, s.n]));
  assert.equal(n.view, 3);
  assert.equal(n.rzp_open, 2);
  assert.equal(n.rzp_closed, 1);
  assert.equal(n.paid, 1);
  const reels = splitBy(trails, reelOf);
  assert.deepEqual(reels.find((r) => r.label === "reel1"), { label: "reel1", visitors: 1, signIn: 1, checkout: 1, bought: 1 });
  assert.equal(reels.find((r) => r.label === "No tag")?.visitors, 1);
  assert.equal(splitBy(trails, appOf).find((r) => r.label.startsWith("Inside"))?.visitors, 1);
});

test("days run from the first activity to today, empty days included, newest first", () => {
  const days = dailyOf({ clicks: [{ day: "2026-12-01", n: 4 }], trails: trailsOf(events), sales: [{ at: "2026-12-01T05:04:00Z", amount: 49900 }] }, "2026-12-03");
  assert.deepEqual(days.map((d) => d.day), ["2026-12-03", "2026-12-02", "2026-12-01"]);
  assert.deepEqual(days[2], { day: "2026-12-01", clicks: 4, visitors: 1, checkouts: 1, sales: 1, revenue: 49900 });
  assert.equal(days[1].visitors, 2);
  assert.equal(days[0].clicks, 0);
  assert.deepEqual(dailyOf({ clicks: [], trails: [], sales: [] }, "2026-12-03"), []);
});

import { behaviourOf, clickSplits } from "../src/lib/partner-detail";
import { clickSourceOf, isLinkBot, partnerReturn } from "../src/lib/partners";

test("scroll and intro marks stay off the trail but are summed up", () => {
  const t = trailsOf([
    ev("s", "view", "2026-12-08T04:00:00Z"),
    ev("s", "intro_play", "2026-12-08T04:00:05Z"),
    ev("s", "intro_50", "2026-12-08T04:01:00Z"),
    ev("s", "scroll_75", "2026-12-08T04:02:00Z"),
    ev("s", "paid", "2026-12-09T04:30:00Z"),
  ]);
  assert.deepEqual(t[0].steps.map((s) => s.step), ["view", "paid"]);
  assert.equal(t[0].scroll, 75);
  assert.equal(t[0].intro, 50);
  assert.equal(t[0].visitDays, 2);
  assert.equal(t[0].minutesToBuy, 1470);
  const b = behaviourOf(t);
  assert.equal(b.cameBack, 1);
  assert.equal(b.intro.played, 1);
  assert.equal(b.introBuyers, 1);
  assert.equal(b.hours[9], 1);
  assert.deepEqual(b.scroll.map((x) => x.n), [1, 1, 1, 0]);
});

test("where an open came from, and link previews left out", () => {
  assert.equal(clickSourceOf("Mozilla/5.0 (iPhone) Instagram 300.0", null), "Instagram");
  assert.equal(clickSourceOf("Mozilla/5.0 Chrome", "https://www.youtube.com/"), "YouTube");
  assert.equal(clickSourceOf("Mozilla/5.0 Chrome", null), "Direct (no app or site told us)");
  assert.ok(isLinkBot("WhatsApp/2.23.20 A"));
  assert.ok(isLinkBot("facebookexternalhit/1.1"));
  assert.ok(!isLinkBot("Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Safari Instagram 312.0"));
  const s = clickSplits([
    { source: "Instagram", device: "phone", city: "Lucknow", region: "UP", country: "IN", repeat: false },
    { source: "Instagram", device: "phone", city: "Lucknow", region: "UP", country: "IN", repeat: true },
    { source: null, device: null, city: null, region: null, country: null, repeat: false },
  ]);
  assert.equal(s.tracked, 2);
  assert.equal(s.repeat, 1);
  assert.deepEqual(s.state[0], { label: "Uttar Pradesh", opens: 2, people: 1 });
  assert.equal(s.place[0].label, "Lucknow, Uttar Pradesh");
});

test("what a creator cost against what they brought", () => {
  // ₹10,000 fee, 25 sales of ₹499, no commission.
  const r = partnerReturn(10000, 25 * 49900, 0, 25);
  assert.equal(r.spent, 1_000_000);
  assert.equal(r.net, 247500);
  assert.equal(r.perSale, 40000);
  assert.equal(r.recovered, 125);
  assert.equal(partnerReturn(null, 0, 0, 0).perSale, null);
  assert.equal(partnerReturn(null, 0, 0, 0).recovered, null);
});

test("a visitor's typed name, phone and applied coupon reach the trail, details stay off the steps", () => {
  const [t] = trailsOf([
    ev("d", "view", "2026-12-10T04:00:00Z", { coupon: "LINKCODE" }),
    ev("d", "form_start", "2026-12-10T04:01:00Z", { coupon: "LINKCODE" }),
    ev("d", "details", "2026-12-10T04:02:00Z", { name: "Rah", phone: "+91 98765" }),
    ev("d", "details", "2026-12-10T04:03:00Z", { name: "Rahul Verma", phone: "+91 9876543210" }),
    ev("d", "coupon", "2026-12-10T04:04:00Z", { coupon: "SAVE100", name: "Rahul Verma", phone: "+91 9876543210" }),
  ]);
  assert.deepEqual(t.steps.map((s) => s.step), ["view", "form_start", "coupon"]);
  assert.equal(t.name, "Rahul Verma");
  assert.equal(t.phone, "+91 9876543210");
  assert.equal(t.coupon, "SAVE100");
  assert.equal(t.furthest, "coupon");
});
