import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { after, before, describe, test } from "node:test";
import { Client } from "pg";
import type { Db, DbError } from "../src/lib/db/client";
import { connectionOptions } from "../src/lib/db/connection";
import { grantSeat, isFreeCourse, revokeSeat } from "../src/lib/free-access";

test("only the courses sold by enrolment can be given free", () => {
  assert.ok(isFreeCourse("system-design"));
  assert.ok(isFreeCourse("data-analyst"));
  assert.ok(isFreeCourse("subscription"));
  for (const v of ["junior-developer", "", "toString", "__proto__", null, undefined, 3]) assert.equal(isFreeCourse(v), false);
});

/** Opt-in, like tests/company-access-db.test.ts: a throwaway, migrated database, and everything is rolled back. */
const url = process.env.TEST_DATABASE_URL?.trim();
const skip = !url
  ? "TEST_DATABASE_URL is not set"
  : url === process.env.DATABASE_URL?.trim() || url === process.env.DATABASE_MIGRATE_URL?.trim()
    ? "TEST_DATABASE_URL is the app's own database; refusing"
    : false;

describe("free seats against a real database", { skip }, () => {
  const client = new Client(connectionOptions(url ?? ""));
  const run = randomUUID().slice(0, 8);
  const sql: Pick<Db, "row"> = {
    async row<T>(strings: TemplateStringsArray, ...values: unknown[]) {
      const text = strings.reduce((out, s, i) => `${out}$${i}${s}`);
      try {
        return { data: ((await client.query(text, values)).rows[0] as T) ?? null, error: null };
      } catch (e) {
        return { data: null, error: e as DbError };
      }
    },
  };
  const seat = async (email: string) =>
    (await client.query("select status, source, payment_id from course.enrollments where email = $1 and course = 'system-design'", [email])).rows[0];
  const paidSeat = async (email: string, status: string) => {
    const { rows } = await client.query(
      `insert into course.payments (email, track, cohort_start, amount, currency, razorpay_order_id, status)
       values ($1, 'system-design', current_date, 99900, 'INR', $2, $3) returning id`,
      [email, `order-${randomUUID()}`, status === "refunded" ? "refunded" : "paid"],
    );
    await client.query("insert into course.enrollments (email, course, status, source, payment_id) values ($1, 'system-design', $2, 'payment', $3)", [email, status, rows[0].id]);
  };

  before(async () => {
    await client.connect();
    await client.query("begin");
  });
  after(async () => {
    await client.query("rollback");
    await client.end();
  });

  test("give, give again, take back, give back", async () => {
    const email = `intern-${run}@test.invalid`;
    assert.ok((await grantSeat(sql, email, "system-design")).data);
    assert.deepEqual(await seat(email), { status: "active", source: "grant", payment_id: null });
    const again = await grantSeat(sql, email, "system-design");
    assert.equal(again.error, null);
    assert.equal(again.data, null);
    assert.ok((await revokeSeat(sql, email, "system-design")).data);
    assert.equal((await seat(email)).status, "revoked");
    assert.equal((await revokeSeat(sql, email, "system-design")).data, null);
    assert.ok((await grantSeat(sql, email, "system-design")).data);
    assert.equal((await seat(email)).status, "active");
  });

  test("a paid seat is never changed by giving or taking back", async () => {
    const email = `buyer-${run}@test.invalid`;
    await paidSeat(email, "active");
    const was = await seat(email);
    assert.equal((await grantSeat(sql, email, "system-design")).data, null);
    assert.equal((await revokeSeat(sql, email, "system-design")).data, null);
    assert.deepEqual(await seat(email), was);
  });

  test("a refunded buyer can be given the course, apart from the old payment", async () => {
    const email = `refunded-${run}@test.invalid`;
    await paidSeat(email, "refunded");
    assert.ok((await grantSeat(sql, email, "system-design")).data);
    assert.deepEqual(await seat(email), { status: "active", source: "grant", payment_id: null });
  });
});
