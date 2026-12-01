import { strict as assert } from "node:assert";
import { test } from "node:test";
import { couponCodeProblem, couponOf, couponProblem, endOfDayIST, withCoupon, type Coupon } from "../src/lib/sd-coupons";
import { offerPath } from "../src/lib/sd-offer";

const NOW = new Date("2026-11-16T10:00:00+05:30");
const live: Coupon = { code: "KLYMB499", price: 499, max_uses: null, ends_at: null, paused_at: null, used: 0 };

test("a typed code is cleaned to upper case, and anything odd is no code", () => {
  assert.equal(couponOf(" klymb499 "), "KLYMB499");
  assert.equal(couponOf("AB1"), null, "too short");
  assert.equal(couponOf("KLYMB 499"), null, "no spaces");
  assert.equal(couponOf("X".repeat(21)), null, "too long");
  assert.equal(couponOf(42), null);
  assert.equal(couponCodeProblem(""), null, "blank is fine");
  assert.match(couponCodeProblem("a b")!, /coupon code/);
});

test("a coupon works until it's paused, past its last day, or used up", () => {
  assert.equal(couponProblem(live, NOW), null);
  assert.match(couponProblem(null, NOW)!, /isn't valid/);
  assert.match(couponProblem({ ...live, paused_at: "2026-11-15T00:00:00Z" }, NOW)!, /isn't active/);
  assert.match(couponProblem({ ...live, ends_at: endOfDayIST("2026-11-15") }, NOW)!, /expired/);
  assert.equal(couponProblem({ ...live, ends_at: endOfDayIST("2026-11-16") }, NOW), null, "works through its whole last day in India");
  assert.match(couponProblem({ ...live, max_uses: 3, used: 3 }, NOW)!, /fully used/);
  assert.equal(couponProblem({ ...live, max_uses: 3, used: 2 }, NOW), null);
});

test("a coupon sets the price but never raises it", () => {
  assert.equal(withCoupon(1999, { price: 499 }), 499);
  assert.equal(withCoupon(299, { price: 499 }), 299, "a lower locked price stays");
  assert.equal(withCoupon(1999, null), 1999);
});

test("the last day is the end of that day in India", () => {
  assert.equal(endOfDayIST("2026-11-30"), "2026-11-30T23:59:59+05:30");
  assert.equal(endOfDayIST("30 Nov"), null);
});

test("the coupon rides along through the trip to Google", () => {
  assert.equal(offerPath(null, true, null, "KLYMB499"), "/system-design?claim=1&coupon=KLYMB499");
  assert.equal(offerPath("ig", false), "/system-design?utm_campaign=ig");
});

test("an intern's code must stay within their lowest price and the people cap, up to full price", async () => {
  const { repCouponProblem } = await import("../src/lib/sd-coupons");
  const rules = { min_price: 299, max_uses: 10 };
  assert.equal(repCouponProblem({ price: 299, maxUses: 10 }, rules, 1999), null);
  assert.equal(repCouponProblem({ price: 1999, maxUses: 1 }, rules, 1999), null);
  assert.match(repCouponProblem({ price: 298, maxUses: 5 }, rules, 1999) ?? "", /from 299 to 1999/);
  assert.match(repCouponProblem({ price: 2000, maxUses: 5 }, rules, 1999) ?? "", /from 299/);
  assert.match(repCouponProblem({ price: 349.5, maxUses: 5 }, rules, 1999) ?? "", /whole number/);
  assert.match(repCouponProblem({ price: 399, maxUses: 11 }, rules, 1999) ?? "", /1 to 10 people/);
  assert.match(repCouponProblem({ price: 399, maxUses: 0 }, rules, 1999) ?? "", /1 to 10 people/);
  assert.match(repCouponProblem({ price: 399, maxUses: 5 }, null, 1999) ?? "", /aren't open/);
});

test("coupons are on per intern, with their own lowest price winning over the default", async () => {
  const { repCouponRules } = await import("../src/lib/sd-coupons");
  const rules = { min_price: 299, max_uses: 10 };
  assert.equal(repCouponRules(rules, { coupons_on: false, coupon_min_price: null }), null);
  assert.equal(repCouponRules(rules, null), null);
  assert.equal(repCouponRules(null, { coupons_on: true, coupon_min_price: 499 }), null);
  assert.deepEqual(repCouponRules(rules, { coupons_on: true, coupon_min_price: null }), rules);
  assert.deepEqual(repCouponRules(rules, { coupons_on: true, coupon_min_price: 999 }), { min_price: 999, max_uses: 10 });
});

test("intern codes are random, six characters, valid and without look-alike characters", async () => {
  const { couponOf, randomCouponCode } = await import("../src/lib/sd-coupons");
  for (let i = 0; i < 200; i++) {
    const c = randomCouponCode();
    assert.equal(couponOf(c), c);
    assert.match(c, /^[A-HJKMNP-Z2-9]{6}$/);
  }
});

test("a coupon link names only the code; emails in their opens list are partly hidden", async () => {
  const { couponLink, maskEmail, furthest } = await import("../src/lib/sd-coupon-opens");
  assert.equal(couponLink("https://klymb.ai", "KLYMB499"), "https://klymb.ai/system-design?coupon=KLYMB499");
  assert.equal(maskEmail("rohan.k@gmail.com"), "ro***@gmail.com");
  assert.equal(furthest(["view", "form_start", "paid"]), "Paid");
  assert.equal(furthest(["view", "coupon"]), "Applied the code");
});
