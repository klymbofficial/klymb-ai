import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { isKlymbAccount } from "../src/lib/admin/access";
import { adCookieOf, adTagOf, CHATGPT_CAMPAIGN, isDay, parseSpendImport, spendRowOf } from "../src/lib/chatgpt-ads";
import { buildReport, refundInr, type Facts, type PaymentFact } from "../src/lib/chatgpt-ads-report";
import { choiceOf } from "../src/lib/consent";
import { webhookAction } from "../src/lib/razorpay-webhook";

const link = (extra: string) => adTagOf(new URLSearchParams(`utm_source=chatgpt&utm_medium=paid&${extra}`));
const range = { from: "2026-12-24", to: "2026-12-27", today: "2026-12-25" };
const SD = { offer: "system-design" as const, ad_id: "ad_sd" };
const SUB = { offer: "subscription" as const, ad_id: "ad_sub" };
const none = { offer: null, ad_id: null };

const pay = (p: Partial<PaymentFact>): PaymentFact => ({
  ...SD, day: "2026-12-24", email: "a@x.test", track: "system-design", payment_id: "pay_1", from_ad: true,
  amount: 49900, currency: "INR", amount_inr: 49900, status: "paid", refunded: null, ...p,
});
const spend = (day: string, ad: typeof SD | typeof SUB, amount_paise: number, clicks: number | null = null) => ({ day, ...ad, amount_paise, impressions: null, clicks });
const ALL_SPEND = [spend("2026-12-24", SD, 40000, 20), spend("2026-12-25", SD, 10000, 5), spend("2026-12-24", SUB, 30000), spend("2026-12-25", SUB, 0)];
const facts = (f: Partial<Facts>): Facts => ({ touches: [], registrations: [], payments: [], spend: [], ...f });

test("reads the ad from the campaign's link tags", () => {
  assert.deepEqual(link("utm_campaign=klymb_in_courses&utm_content=system-design&ad_id=123"), { offer: "system-design", adId: "123", campaign: "klymb_in_courses" });
  assert.deepEqual(link("utm_campaign=klymb_in_courses&utm_content=subscription&ad_id=ad-9_B"), { offer: "subscription", adId: "ad-9_B", campaign: "klymb_in_courses" });
});

test("a tag that names no ad is unassigned, and organic ChatGPT links are not ads", () => {
  assert.equal(link("utm_campaign=klymb_in_courses&utm_content=system-design&ad_id={ad_id}")?.adId, null, "the macro was never filled in");
  assert.equal(link("utm_campaign=klymb_in_courses&utm_content=other&ad_id=1")?.offer, null);
  assert.equal(link("utm_campaign=another&utm_content=system-design&ad_id=1")?.offer, null);
  assert.equal(link("ad_id=someone@example.com")?.adId, null, "never keeps an email");
  assert.equal(adTagOf(new URLSearchParams("utm_source=chatgpt.com")), null);
  assert.equal(adTagOf(new URLSearchParams("utm_source=google&utm_medium=paid")), null);
});

test("the cookie holds two random ids and nothing else", () => {
  const a = "11111111-1111-4111-8111-111111111111", b = "22222222-2222-4222-8222-222222222222";
  assert.deepEqual(adCookieOf(`${a}.${b}`), { visitor: a, touch: b });
  for (const bad of [undefined, "", a, `${a}.${b}x`, `${a}.'; drop table`]) assert.equal(adCookieOf(bad), null);
});

test("reads the consent choice on the server, encoded or not", () => {
  const raw = JSON.stringify({ choice: "necessary", version: "old" });
  assert.equal(choiceOf(raw), "necessary");
  assert.equal(choiceOf(encodeURIComponent(raw)), "necessary");
  assert.equal(choiceOf("junk"), null);
  assert.equal(choiceOf(undefined), null);
});

const entry = { day: "2026-12-24", adId: "ad_sd", offer: "system-design", amount: "1,234.50", impressions: "", clicks: "12" };
test("spend is checked before it is saved, and an explicit 0 is allowed", () => {
  assert.deepEqual(spendRowOf(entry, "2026-12-25"), { row: { day: "2026-12-24", ad_id: "ad_sd", offer: "system-design", amount_paise: 123450, impressions: null, clicks: 12 } });
  const zero = spendRowOf({ ...entry, amount: "0" }, "2026-12-25");
  assert.ok("row" in zero && zero.row.amount_paise === 0);
  for (const bad of [{ amount: "" }, { amount: "-5" }, { amount: "1e3" }, { amount: "12.345" }, { amount: "1800 budget" }, { amount: "100000.01" }, { day: "2026-12-26" }, { day: "2026-02-30" }, { adId: "{ad_id}" }, { offer: "webinar" }, { clicks: "1.5" }]) {
    assert.ok("problem" in spendRowOf({ ...entry, ...bad }, "2026-12-25"), JSON.stringify(bad));
  }
  assert.equal(isDay("2026-13-01"), false);
});

test("an import is all or nothing, and names the bad lines", () => {
  const head = "date,ad_id,offer,spend_inr,impressions,clicks";
  const good = parseSpendImport(`\uFEFF${head}\r\n2026-12-24,ad_sd,system-design,"1,200.50",900,14\r\n2026-12-24,ad_sub,subscription,0,,\r\n`, "2026-12-25");
  assert.ok("rows" in good);
  assert.deepEqual(good.rows.map((r) => r.amount_paise), [120050, 0]);
  const bad = parseSpendImport(`${head}\n2026-12-24,ad_sd,system-design,10,,\n2026-12-24,ad_sd,system-design,20,,\n2026-12-24,ad_sub,subscription,1,200,5,1\nx,ad,subscription,5,,`, "2026-12-25");
  assert.ok("problems" in bad);
  assert.equal(bad.problems.length, 3);
  assert.match(bad.problems[0], /Line 3: same date and ad as line 2/);
  assert.ok("problems" in parseSpendImport("day,cost\n1,2", "2026-12-25"));
  assert.ok("rows" in parseSpendImport("date\tad_id\toffer\tspend_inr\n2026-12-24\tad_sd\tsystem-design\t1,200", "2026-12-25"));
});

test("revenue, refunds, cost, return, ROI and ROAS follow their formulas", () => {
  const r = buildReport(facts({
    touches: [{ ...SD, day: "2026-12-24", visitor_id: "v1" }, { ...SD, day: "2026-12-25", visitor_id: "v1" }, { ...SUB, day: "2026-12-24", visitor_id: "v1" }, { ...none, day: "2026-12-24", visitor_id: "v2" }],
    registrations: [{ ...SD, day: "2026-12-24", email: "a@x.test", registered: "system-design" }, { ...SD, day: "2026-12-24", email: "unpaid@x.test", registered: "system-design" }],
    payments: [
      pay({}),
      pay({ payment_id: "pay_2", email: "b@x.test", refunded: 10000, status: "refunded" }),
      pay({ ...SUB, payment_id: "pay_3", email: "A@x.test", track: "subscription", amount: 200000, amount_inr: 200000 }),
      pay({ ...none, payment_id: "pay_4", email: "organic@x.test", from_ad: false }),
    ],
    spend: ALL_SPEND,
  }), range);
  assert.equal(r.total.visitors, 2);
  assert.equal(r.total.registrations, 2);
  assert.equal(r.total.payments, 3);
  assert.equal(r.total.customers, 2, "the same person buying twice is one customer");
  assert.equal(r.total.gross, 299800);
  assert.equal(r.total.refunds, 10000);
  assert.deepEqual([r.total.partialRefunds, r.total.fullRefunds], [1, 0]);
  assert.equal(r.total.net, 289800);
  assert.equal(r.total.spend, 80000);
  assert.equal(r.total.costPerCustomer, 40000);
  assert.equal(r.total.returnAfterSpend, 209800);
  assert.equal(r.total.roi, 209800 / 80000);
  assert.equal(r.total.roas, 299800 / 80000);
  assert.notEqual(r.total.roi, r.total.roas);
  assert.equal(r.total.clicks, 25, "clicks come only from what ChatGPT Ads reported");
  assert.equal(r.unassigned.visitors, 1);
  assert.deepEqual([r.others.payments, r.others.gross], [1, 49900]);
  assert.deepEqual(r.ads.map((a) => [a.adId, a.gross, a.spend]), [["ad_sd", 99800, 50000], ["ad_sub", 200000, 30000]]);
  assert.equal(r.days.reduce((n, d) => n + d.gross, 0), r.total.gross);
});

test("missing spend blanks every figure that needs it, and never falls back to the budget", () => {
  const partial = buildReport(facts({ touches: [{ ...SD, day: "2026-12-25", visitor_id: "v" }], payments: [pay({})], spend: ALL_SPEND.filter((s) => !(s.day === "2026-12-25" && s.ad_id === "ad_sd")) }), range);
  assert.deepEqual(partial.missing, [{ day: "2026-12-25", offer: "system-design", adId: "ad_sd" }]);
  assert.equal(partial.total.spend, 70000);
  for (const t of [partial.total, partial.ads[0]]) assert.deepEqual([t.costPerCustomer, t.returnAfterSpend, t.roi, t.roas], [null, null, null, null]);
  assert.notEqual(partial.ads[1].returnAfterSpend, null, "the other ad's costs are complete");

  const nothing = buildReport(facts({}), range);
  assert.equal(nothing.total.spend, null);
  assert.equal(nothing.missing.length, 4, "two offers, two campaign days so far; future days don't count");
  assert.equal(buildReport(facts({}), { ...range, today: "2026-12-21" }).missing.length, 0);
});

test("a day entered as 0 is not missing, and ROI is never divided by zero", () => {
  const r = buildReport(facts({ payments: [pay({})], spend: ALL_SPEND.map((s) => ({ ...s, amount_paise: 0 })) }), range);
  assert.equal(r.missing.length, 0);
  assert.equal(r.total.returnAfterSpend, 49900);
  assert.deepEqual([r.total.roi, r.total.roas], [null, null]);
});

test("a late sale does not ask for spend on a day the ads weren't running", () => {
  const r = buildReport(facts({ payments: [pay({ day: "2027-01-05" })] }), { from: "2026-12-28", to: "2027-01-10", today: "2027-01-10" });
  assert.equal(r.missing.length, 0);
});

test("refunds use the amount returned, in rupees", () => {
  assert.equal(refundInr(pay({ refunded: 10000 })), 10000);
  assert.equal(refundInr(pay({ status: "refunded" })), 49900, "a refund from before amounts were kept was a full one");
  assert.equal(refundInr(pay({ amount: 2000, currency: "USD", amount_inr: 178000, refunded: 500 })), 44500);
  const r = buildReport(facts({ payments: [pay({ currency: "USD", amount_inr: null })], spend: ALL_SPEND }), range);
  assert.equal(r.unvalued, 1);
  assert.equal(r.total.returnAfterSpend, null);
});

test("the refund webhook carries the refund's own id and amount", () => {
  const event = { event: "refund.processed", payload: { refund: { entity: { id: "rfnd_1", payment_id: "pay_1", amount: 10000, currency: "INR", created_at: 1798200000 } } } };
  assert.deepEqual(webhookAction(event), { kind: "refunded", paymentId: "pay_1", refund: { id: "rfnd_1", amount: 10000, currency: "INR", at: new Date(1798200000000).toISOString() } });
});

test("only the Klymb account can see or change ChatGPT Ads, or read it in Admin activity", () => {
  assert.equal(isKlymbAccount("klymbofficial@gmail.com"), true);
  assert.equal(isKlymbAccount("other-owner@example.com"), false);
  assert.match(readFileSync("src/app/admin/(dashboard)/chatgpt-ads/page.tsx", "utf8"), /await requireKlymbAdmin\(\)/);
  const actions = readFileSync("src/app/admin/chatgpt-ads-actions.ts", "utf8");
  assert.equal(actions.match(/export async function/g)?.length, actions.match(/await getKlymbAdmin\(\)/g)?.length);
  assert.match(readFileSync("src/lib/admin/chatgpt-ads.ts", "utf8"), /await getKlymbAdmin\(\)/);
  assert.match(readFileSync("src/components/admin/AdminNav.tsx", "utf8"), /klymb \? \[\.\.\.base, adsLink\] : base/);
  assert.match(readFileSync("src/app/admin/(dashboard)/audit/page.tsx", "utf8"), /action not like 'ads\.%'/);
});

test("the plan is a plan: targets add up to the cap", () => {
  const { offers, cap } = CHATGPT_CAMPAIGN;
  assert.equal(offers["system-design"].target + offers.subscription.target, cap);
});
