import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { CONSENT_COOKIE, CONSENT_VERSION, type ConsentChoice } from "@/lib/consent";
import { META_PIXEL_ID, metaJoinLead, metaPurchase, metaWebinarLead } from "@/lib/meta-pixel";

/** A browser with just enough in it for the pixel: a cookie, a head, and a window. */
function browser(choice: ConsentChoice | null, hostname = "www.klymb.ai") {
  const scripts: string[] = [];
  const cookie = choice ? `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify({ choice, version: CONSENT_VERSION }))}` : "";
  const win: { fbq?: { queue: unknown[][] } } = {};
  Object.assign(globalThis, { window: Object.assign(win, { location: { hostname } }), document: { cookie, createElement: () => ({}), head: { appendChild: (s: { src: string }) => scripts.push(s.src) } } });
  return { scripts, sent: () => win.fbq?.queue ?? [] };
}

afterEach(() => { Reflect.deleteProperty(globalThis, "window"); Reflect.deleteProperty(globalThis, "document"); });

const SLUG = "claude-global-2027-01-02";

test("a saved seat or waitlist place reaches Meta as a Lead once the visitor has tapped OK", () => {
  for (const state of ["confirmed", "waiting"]) {
    const b = browser("all");
    metaWebinarLead(state, SLUG);
    assert.deepEqual(b.sent(), [["init", META_PIXEL_ID], ["track", "Lead", { content_name: SLUG }]]);
    assert.deepEqual(b.scripts, ["https://connect.facebook.net/en_US/fbevents.js"]);
  }
});

test("a cancelled seat and the answer bots get are not Leads", () => {
  for (const state of ["cancelled", undefined]) {
    const b = browser("all");
    metaWebinarLead(state, SLUG);
    assert.deepEqual(b.sent(), []);
  }
});

test("nothing loads or is sent without an OK", () => {
  for (const choice of ["necessary", null] as const) {
    const b = browser(choice);
    metaWebinarLead("confirmed", SLUG);
    assert.deepEqual(b.sent(), []);
    assert.deepEqual(b.scripts, []);
  }
});

test("a saved join form is a Lead, with only the course name; an unsaved one is not", () => {
  const b = browser("all");
  metaJoinLead(true);
  assert.deepEqual(b.sent(), [["init", META_PIXEL_ID], ["track", "Lead", { content_name: "System Design" }]]);
  for (const saved of [false, undefined]) {
    const none = browser("all");
    metaJoinLead(saved);
    assert.deepEqual(none.sent(), []);
  }
  const refused = browser("necessary");
  metaJoinLead(true);
  assert.deepEqual(refused.sent(), []);
});

const live = { order_id: "order_example", amount: 49900, currency: "INR", key_id: "rzp_live_example" };

test("previews, absent consent, opt outs, free and test orders send no purchase", () => {
  for (const choice of ["necessary", null] as const) {
    const b = browser(choice);
    metaPurchase(live, "Example");
    assert.deepEqual(b.sent(), []);
  }
  const preview = browser("all", "preview.vercel.app");
  metaPurchase(live, "Example");
  metaJoinLead(true);
  assert.deepEqual(preview.scripts, []);
  const b = browser("all");
  metaPurchase({ ...live, key_id: "rzp_test_example" }, "Example");
  metaPurchase({ ...live, amount: 0 }, "Example");
  assert.deepEqual(b.sent(), []);
});

test("paid callbacks count once per order with exact value and no prefill data", () => {
  const b = browser("all", "klymb.ai");
  const order = { ...live, prefill: { name: "private" } };
  metaPurchase(order, "System Design");
  metaPurchase(order, "System Design");
  metaPurchase({ ...order, order_id: "order_second", currency: "USD", amount: 1299 }, "Data Analyst");
  assert.deepEqual(b.sent(), [
    ["init", META_PIXEL_ID],
    ["track", "Purchase", { value: 499, currency: "INR", content_name: "System Design" }, { eventID: "purchase_order_example" }],
    ["track", "Purchase", { value: 12.99, currency: "USD", content_name: "Data Analyst" }, { eventID: "purchase_order_second" }],
  ]);
});

test("order currency determines minor units for international checkouts", () => {
  const b = browser("all");
  metaPurchase({ ...live, order_id: "order_jpy", currency: "JPY", amount: 900 }, "System Design");
  metaPurchase({ ...live, order_id: "order_kwd", currency: "KWD", amount: 1950 }, "System Design");
  assert.deepEqual(b.sent().slice(1).map(call => (call[2] as { value: number }).value), [900, 1.95]);
});
