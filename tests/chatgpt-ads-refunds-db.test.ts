import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { after, before, describe, test } from "node:test";
import { Client } from "pg";
import { buildReport } from "../src/lib/chatgpt-ads-report";
import type { Db, DbError } from "../src/lib/db/client";
import { connectionOptions } from "../src/lib/db/connection";
import { webhookAction } from "../src/lib/razorpay-webhook";

/**
 * Opt-in: partial and cumulative refunds through the real payment code, the
 * real dashboard query and the real report. Needs a throwaway database with
 * migration 0139, and everything is rolled back at the end.
 *
 *   TEST_DATABASE_URL=postgres://... node --conditions=react-server --import tsx --test tests/chatgpt-ads-refunds-db.test.ts
 */
const url = process.env.TEST_DATABASE_URL?.trim();
const skip = !url
  ? "TEST_DATABASE_URL is not set"
  : url === process.env.DATABASE_URL?.trim() || url === process.env.DATABASE_MIGRATE_URL?.trim()
    ? "TEST_DATABASE_URL is the app's own database; refusing"
    : false;

describe("ChatGPT Ads refunds against a real database", { skip }, () => {
  const client = new Client(connectionOptions(url ?? ""));
  const run = randomUUID().slice(0, 8);
  const email = `refund-${run}@test.invalid`, order = `order_${run}`, payment = `pay_${run}`, ad = `ad_${run}`;
  let lib: typeof import("../src/lib/payments"), ads: typeof import("../src/lib/admin/chatgpt-ads-queries"), day = "";

  const query = async (strings: TemplateStringsArray, values: unknown[]) => {
    try {
      return { result: await client.query(strings.reduce((t, s, i) => `${t}$${i}${s}`), values), error: null };
    } catch (e) {
      return { result: null, error: e as DbError };
    }
  };
  /** The app's Db over this test's one connection, so the app's own statements run unchanged. */
  const sql: Db = {
    async rows<T>(s: TemplateStringsArray, ...v: unknown[]) { const { result, error } = await query(s, v); return { data: (result?.rows as T[]) ?? null, error }; },
    async row<T>(s: TemplateStringsArray, ...v: unknown[]) { const { result, error } = await query(s, v); return { data: (result?.rows[0] as T) ?? null, error }; },
    async scalar<T>(s: TemplateStringsArray, ...v: unknown[]) { const { result, error } = await query(s, v); return { data: (Object.values(result?.rows[0] ?? {})[0] as T) ?? null, error }; },
    async run(s: TemplateStringsArray, ...v: unknown[]) { const { result, error } = await query(s, v); return { data: result?.rowCount ?? null, error }; },
  };

  /** What the webhook route does with one refund.processed event. */
  async function refund(id: string, amount: number) {
    const action = webhookAction({ event: "refund.processed", payload: { refund: { entity: { id: `${id}_${run}`, payment_id: payment, amount, currency: "INR" } } } });
    assert.ok(action.kind === "refunded" && action.refund);
    assert.equal((await lib.recordRefundAmount(sql, action.paymentId, action.refund)).error, null);
    assert.equal((await lib.recordRefund(sql, action.paymentId)).error, null);
  }
  /** This ad's row on the dashboard. */
  async function shown() {
    const data = await ads.readAdsData(sql, day, day);
    assert.ok(data);
    const row = buildReport(data, { from: day, to: day, today: day }).ads.find((a) => a.adId === ad);
    assert.ok(row);
    return { gross: row.gross, refunds: row.refunds, net: row.net, partial: row.partialRefunds, full: row.fullRefunds, payments: row.payments, customers: row.customers };
  }
  const seat = async () => (await client.query("select status from course.enrollments where email = $1", [email])).rows[0].status;

  before(async () => {
    // Loaded here: they are server-only, and the skipped run must not need the flag.
    [lib, ads] = await Promise.all([import("../src/lib/payments"), import("../src/lib/admin/chatgpt-ads-queries")]);
    await client.connect();
    await client.query("begin");
    day = (await client.query("select (now() at time zone 'Asia/Kolkata')::date::text as d")).rows[0].d;
    const touch = (await client.query("insert into course.ad_touches (visitor_id, day, landing, offer, ad_id) values ($1, $2, 'subscription', 'subscription', $3) returning id", [randomUUID(), day, ad])).rows[0].id;
    await client.query("insert into course.payments (email, track, cohort_start, amount, currency, razorpay_order_id, ad_touch_id) values ($1, 'subscription', $2, 200000, 'INR', $3, $4)", [email, day, order, touch]);
    assert.ok((await lib.recordPaid(sql, order, payment)).data);
  });
  after(async () => { await client.query("rollback").catch(() => {}); await client.end(); });

  const sale = { gross: 200000, payments: 1, customers: 1 };

  test("before any refund the whole ₹2,000 is net", async () => {
    assert.deepEqual(await shown(), { ...sale, refunds: 0, net: 200000, partial: 0, full: 0 });
    assert.equal(await seat(), "active");
  });

  test("a ₹150 partial refund takes off ₹150, not the whole payment", async () => {
    await refund("rfnd_1", 15000);
    assert.deepEqual(await shown(), { ...sale, refunds: 15000, net: 185000, partial: 1, full: 0 });
  });

  // Not an endorsement: this pins behaviour that predates the dashboard, so changing it is a deliberate decision.
  test("KNOWN, unchanged: that partial refund also ends the buyer's access", async () => {
    assert.equal(await seat(), "refunded");
    assert.equal((await client.query("select status from course.payments where razorpay_payment_id = $1", [payment])).rows[0].status, "refunded");
  });

  test("a repeated webhook for the same refund adds nothing", async () => {
    await refund("rfnd_1", 15000);
    assert.deepEqual(await shown(), { ...sale, refunds: 15000, net: 185000, partial: 1, full: 0 });
  });

  test("a second partial refund adds up: ₹150 + ₹350 = ₹500, still one partly refunded payment", async () => {
    await refund("rfnd_2", 35000);
    assert.deepEqual(await shown(), { ...sale, refunds: 50000, net: 150000, partial: 1, full: 0 });
  });

  test("refunding the rest makes it one full refund with nothing left", async () => {
    await refund("rfnd_3", 150000);
    assert.deepEqual(await shown(), { ...sale, refunds: 200000, net: 0, partial: 0, full: 1 });
  });
});
