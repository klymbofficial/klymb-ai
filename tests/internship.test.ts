import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { INTERNSHIP, INTERNSHIP_COMMITMENT, INTERNSHIP_PAY, internshipApplicationOf, internshipProblems } from "../src/lib/internship";

const good = { name: " Rohan  Sharma ", email: "Rohan@Gmail.com", dial: "91", phone: "98765 43210", role: "student", why: "I talk to people all day and love selling things I use.", linkedin: "", instagram: "@rohan", city: " Pune ", org: "DTU, 3rd year", experience: "" };

test("the internship starts on 28 Dec 2026, for 3 months, 6 to 8 hours a day, with fixed pay and commission", () => {
  assert.equal(INTERNSHIP.startsLabel, "28 December 2026");
  assert.equal(new Date(INTERNSHIP.startsAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }), INTERNSHIP.startsLabel);
  assert.equal(INTERNSHIP.months, 3);
  assert.equal(INTERNSHIP.dailyHours, "6 to 8 hours a day");
  assert.equal(INTERNSHIP.fixedPay, "₹5,000");
  assert.equal(INTERNSHIP.commissionPct, 20);
});

test("the page, form and emails use the shared date, hours and pay, and never give the commission rate", () => {
  assert.equal(INTERNSHIP_PAY, "₹5,000 fixed every month, plus performance-based earnings");
  // mail.ts is server-only, so its templates are checked as written.
  const mail = readFileSync("src/lib/mail.ts", "utf8");
  const emails = mail.slice(mail.indexOf("export function internshipApplicationEmail"), mail.indexOf("export function sdAnnouncementEmail"));
  const [applied, shortlisted, welcome] = emails.split("export function ").slice(1);
  for (const m of [applied, shortlisted, welcome]) for (const field of ["p.starts", "p.hours"]) assert.ok(m.split(field).length > 2, `${field} is in the text and the HTML`);
  for (const m of [applied, welcome]) assert.match(m, /row\("Pay", p\.pay\)/);
  assert.doesNotMatch(emails, /p\.pct|20%|commission|no fixed stipend/i);
  for (const file of ["src/app/(register)/internship/page.tsx", "src/components/internship/InternshipForm.tsx"]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /commission|20%|15 December/i);
  }
});

test("a full application becomes a clean row", () => {
  const r = internshipApplicationOf(good);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.row.name, "Rohan Sharma");
  assert.equal(r.row.email, "rohan@gmail.com");
  assert.equal(r.row.phone, "+919876543210");
  assert.equal(r.row.instagram, "rohan");
  assert.equal(r.row.city, "Pune");
  assert.equal(r.row.sales_experience, null);
  assert.equal(r.row.linkedin, null);
  assert.equal(r.row.hours, "over20");
});

test("name, email, phone, city, role and a reason are needed; a bad LinkedIn link is caught", () => {
  const missing = internshipProblems({ name: "", email: "x", dial: "91", phone: "12", city: " ", role: "", why: "short", linkedin: "not a link" });
  assert.equal(missing.length, 7);
  assert.ok(missing.includes("your city"));
});

test("the time commitment is a step under How it works, and the form doesn't ask for it", () => {
  assert.equal(INTERNSHIP_COMMITMENT, "You give 6 to 8 hours a day for 3 months, from 28 December 2026.");
  assert.match(readFileSync("src/app/(register)/internship/page.tsx", "utf8"), /\["Give your time", `\$\{INTERNSHIP_COMMITMENT\}/);
  assert.doesNotMatch(readFileSync("src/components/internship/InternshipForm.tsx", "utf8"), /checkbox|COMMITMENT|commits/);
});

test("the applications table keeps emails lowercase, one per email per intake", () => {
  const sql = readFileSync("db/migrations/0044_internship_applications.sql", "utf8");
  assert.match(sql, /internship_applications_email_lowercase check \(email = lower\(email\)\)/);
  assert.match(sql, /unique \(batch, email\)/);
  assert.doesNotMatch(sql, /create table (?!if not exists)/);
});

test("commission is 20% of what the buyer paid, rounded to the rupee", async () => {
  const { commissionOf } = await import("../src/lib/internship");
  assert.equal(commissionOf(49900), 10000); // ₹499 → ₹100
  assert.equal(commissionOf(199900), 40000); // ₹1,999 → ₹400
  assert.equal(commissionOf(29900), 6000); // ₹299 → ₹60
});

test("orders count in the India-time month they were made", async () => {
  const { monthOf, monthLabel } = await import("../src/lib/internship");
  assert.equal(monthOf("2026-11-30T19:00:00Z"), "2026-12"); // 00:30 IST on 1 Dec
  assert.equal(monthOf("2026-11-30T18:00:00Z"), "2026-11");
  assert.equal(monthLabel("2026-12"), "December 2026");
});

test("an intern's totals count paid and refunded sales, and subtract payouts", async () => {
  const { internTotals } = await import("../src/lib/internship");
  const sales = [
    { intern_code: "ROHAN27", amount: 49900, status: "paid", created_at: "2026-12-05T10:00:00Z", email: "a@x.com" },
    { intern_code: "ROHAN27", amount: 49900, status: "refunded", created_at: "2026-12-06T10:00:00Z", email: "b@x.com" },
    { intern_code: "ROHAN27", amount: 49900, status: "created", created_at: "2026-12-07T10:00:00Z", email: "c@x.com" },
    { intern_code: "ROHAN27", amount: 199900, status: "paid", created_at: "2027-01-02T10:00:00Z", email: "d@x.com" },
  ];
  const payouts = [{ email: "r@x.com", month: "2026-12-01", amount: 20000, paid_at: "2027-01-03T10:00:00Z", method: "upi", reference: null }];
  const dec = internTotals(sales, payouts, "2026-12");
  assert.equal(dec.monthSales, 2);
  assert.equal(dec.monthCommission, 20000);
  assert.equal(dec.monthPaid, 20000);
  assert.equal(dec.earned, 60000);
  assert.equal(dec.owed, 40000);
});

test("intern codes are random, say nothing about the intern, and are checked by shape", async () => {
  const { makeInternCode, internCodeOf, internLink } = await import("../src/lib/internship");
  assert.equal(makeInternCode(() => 0), "AAAAAAAA");
  assert.equal(makeInternCode(() => 0.999999), "99999999");
  const codes = new Set(Array.from({ length: 200 }, () => makeInternCode()));
  assert.ok(codes.size > 190);
  for (const c of codes) {
    assert.match(c, /^[A-HJKMNP-Z2-9]{8}$/);
    assert.equal(internCodeOf(c), c);
  }
  assert.equal(internCodeOf(" rohan27 "), "ROHAN27");
  assert.equal(internCodeOf("x"), null);
  assert.equal(internLink("https://www.klymb.ai", "ROHAN27"), "https://www.klymb.ai/i/ROHAN27");
});

test("the commissions migration is safe to run twice and keeps emails lowercase", () => {
  const sql = readFileSync("db/migrations/0045_intern_commissions.sql", "utf8");
  assert.match(sql, /intern_codes_email_lowercase check \(email = lower\(email\)\)/);
  assert.match(sql, /add column if not exists intern_code/);
  assert.doesNotMatch(sql, /create table (?!if not exists)/);
});

test("the random-codes migration keeps old codes as aliases and swaps only once", () => {
  const sql = readFileSync("db/migrations/0115_intern_random_codes.sql", "utf8");
  assert.match(sql, /create table if not exists course\.intern_code_aliases/);
  assert.match(sql, /if exists \(select 1 from course\.intern_code_aliases\) then\s+return;/);
  assert.match(sql, /insert into course\.intern_code_aliases \(code, email\) values \(r\.code, r\.email\)/);
  assert.match(sql, /'ABCDEFGHJKMNPQRSTUVWXYZ23456789'/);
});
