import { strict as assert } from "node:assert";
import { test } from "node:test";
import { monthOfIST, partnerCodeOf, partnerCodes, partnerCommissionOf, partnerPriceLabel, partnerProblem, partnerTotals, stepRate, withPartner, type PartnerSale } from "../src/lib/partners";

test("link codes are 3 to 20 letters or digits, upper-cased", () => {
  assert.equal(partnerCodeOf(" pratham "), "PRATHAM");
  assert.equal(partnerCodeOf("AB"), null);
  assert.equal(partnerCodeOf("with space"), null);
  assert.equal(partnerCodeOf(42), null);
});

test("the partner's price never raises what the buyer would pay", () => {
  assert.equal(withPartner(1999, { price: 1499 }), 1499);
  assert.equal(withPartner(999, { price: 1499 }), 999);
  assert.equal(withPartner(1999, { price: null }), 1999);
  assert.equal(withPartner(1999, null), 1999);
});

test("the price label reads naturally", () => {
  assert.equal(partnerPriceLabel("Pratham"), "Pratham's price");
  assert.equal(partnerPriceLabel("Engineering Digest"), "Engineering Digest's price");
  assert.equal(partnerPriceLabel("Dr. Ross"), "Dr. Ross' price");
});

test("commission is the partner's own %, rounded to the rupee", () => {
  assert.equal(partnerCommissionOf(149900, 20), 30000);
  assert.equal(partnerCommissionOf(149900, 25), 37500);
  assert.equal(partnerCommissionOf(149900, 0), 0);
});

test("only paid sales earn; refunded and unpaid ones don't", () => {
  const sale = (status: string, created_at: string, pct = 20): PartnerSale => ({ partner_id: "a", amount: 149900, pct, status, created_at, email: "x@y.z" });
  const t = partnerTotals(
    [sale("paid", "2026-12-03T10:00:00Z"), sale("paid", "2026-11-20T10:00:00Z", 25), sale("refunded", "2026-12-04T10:00:00Z"), sale("created", "2026-12-04T11:00:00Z")],
    [{ partner_id: "a", month: "2026-11-01", amount: 37500, method: "upi", reference: null, paid_at: "2026-12-01T00:00:00Z" }],
    "2026-12",
  );
  assert.equal(t.sales, 2);
  assert.equal(t.refunded, 1);
  assert.equal(t.earned, 30000 + 37500);
  assert.equal(t.paid, 37500);
  assert.equal(t.owed, 30000);
  assert.equal(t.monthSales, 1);
  assert.equal(t.monthCommission, 30000);
});

test("months follow India time", () => {
  assert.equal(monthOfIST("2026-11-30T19:00:00Z"), "2026-12");
  assert.equal(monthOfIST("2026-11-30T18:00:00Z"), "2026-11");
});

test("form checks", () => {
  const ok = { name: "Pratham", kind: "creator", code: "PRATHAM", price: "1499", pct: "20", contact: "", note: "" };
  assert.equal(partnerProblem(ok, 1999), null);
  assert.equal(partnerProblem({ ...ok, price: "" }, 1999), null);
  assert.equal(partnerProblem({ ...ok, pct: "0", kind: "faculty" }, 1999), null);
  assert.match(partnerProblem({ ...ok, price: "2500" }, 1999)!, /price/);
  assert.match(partnerProblem({ ...ok, pct: "101" }, 1999)!, /Commission/);
  assert.match(partnerProblem({ ...ok, kind: "other" }, 1999)!, /creator or faculty/);
  assert.match(partnerProblem({ ...ok, code: "A B" }, 1999)!, /link code/);
});

test("step rates", () => {
  assert.equal(stepRate(25, 100), 25);
  assert.equal(stepRate(3, 0), null);
});

test("Creators & faculty is for the Klymb account only", async () => {
  const { isKlymbAccount } = await import("../src/lib/admin/access");
  assert.equal(isKlymbAccount("KlymbOfficial@gmail.com"), true);
  assert.equal(isKlymbAccount("anilbajpai1987@gmail.com"), false);
  assert.equal(isKlymbAccount("dev-admin@klymb.test"), false);
  assert.equal(isKlymbAccount("dev-admin@klymb.test", true), true);
  assert.equal(isKlymbAccount(null), false);
});

test("a partner's code is applied only from their link; the cookie only credits them", () => {
  assert.deepEqual(partnerCodes("UPASANA75", undefined), { applied: "UPASANA75", credited: "UPASANA75" });
  assert.deepEqual(partnerCodes(undefined, "UPASANA75"), { applied: null, credited: "UPASANA75" });
  assert.deepEqual(partnerCodes("PRATHAM", "UPASANA75"), { applied: "PRATHAM", credited: "PRATHAM" });
  assert.deepEqual(partnerCodes(undefined, undefined), { applied: null, credited: null });
});
