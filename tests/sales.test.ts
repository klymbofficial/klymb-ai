import { strict as assert } from "node:assert";
import { test } from "node:test";
import { canWorkLead, formatPhone, normalisePhone, pace, parseCsv, parseLeadsCsv, pastMonths, period, reportRange } from "../src/lib/sales";

test("phones become digits with a country code, Indian by default", () => {
  assert.equal(normalisePhone("98765 43210"), "919876543210");
  assert.equal(normalisePhone("+91-98765-43210"), "919876543210");
  assert.equal(normalisePhone("09876543210"), "919876543210");
  assert.equal(normalisePhone("0044 20 7946 0958"), "442079460958");
  assert.equal(normalisePhone("12345"), null);
  assert.equal(normalisePhone(""), null);
  assert.equal(formatPhone("919876543210"), "+91 98765 43210");
});

test("CSV parsing handles quotes, commas and newlines inside fields", () => {
  const rows = parseCsv('name,notes\r\n"Gupta, A","said ""later""\nafter exams"\n\n');
  assert.deepEqual(rows, [["name", "notes"], ["Gupta, A", 'said "later"\nafter exams']]);
});

test("lead import maps common headers, cleans values and skips bad rows", () => {
  const csv = [
    "Full Name,Mobile Number,Email,College,Source,Status",
    "Asha,98765 43210,ASHA@x.com,IIT,Webinar,warm",
    "Ravi,98765-43210,,,,", // same phone as Asha
    ",9999999999,,,,",
    "Meena,12,bad-email,,,",
    "Kabir,,kabir@y.in,,unknown,nonsense",
  ].join("\n");
  const r = parseLeadsCsv(csv, "bought");
  assert.deepEqual(r.missingHeaders, []);
  assert.equal(r.rows.length, 2);
  assert.deepEqual(r.rows[0], { name: "Asha", phone: "919876543210", email: "asha@x.com", source: "webinar", source_detail: null, org: "IIT", stage: "connected", notes: null });
  assert.equal(r.rows[1].source, "bought");
  assert.equal(r.rows[1].stage, "new");
  assert.deepEqual(r.skipped.map((s) => s.line), [3, 4, 5]);
});

test("lead import refuses a file without name and contact columns", () => {
  assert.deepEqual(parseLeadsCsv("foo,bar\n1,2", "other").missingHeaders, ["name", "phone or email"]);
});

test("MTD starts at IST midnight on the 1st and compares the same days last month", () => {
  // 13 Nov 2026, 10:00 IST
  const now = new Date("2026-11-13T04:30:00Z");
  const p = period("mtd", now);
  assert.equal(p.start.toISOString(), "2026-10-31T18:30:00.000Z");
  assert.equal(p.prevStart.toISOString(), "2026-09-30T18:30:00.000Z");
  assert.equal(p.prevEnd.getTime() - p.prevStart.getTime(), now.getTime() - p.start.getTime());
  assert.equal(p.month, "2026-11-01");
  assert.equal(p.dayOfMonth, 13);
  assert.equal(p.daysInMonth, 30);
});

test("MTD just after midnight IST on the 1st belongs to the new month", () => {
  const p = period("mtd", new Date("2026-11-30T18:45:00Z")); // 1 Dec, 00:15 IST
  assert.equal(p.month, "2026-12-01");
});

test("YTD is the Indian financial year", () => {
  assert.equal(period("ytd", new Date("2026-11-13T04:30:00Z")).start.toISOString(), "2026-03-31T18:30:00.000Z");
  assert.equal(period("ytd", new Date("2027-02-01T04:30:00Z")).label, "FY 2026–27");
});

test("a finished month is the whole month in IST, compared with the whole month before", () => {
  const p = period("month", new Date("2026-12-01T10:00:00Z"), "2026-11");
  assert.equal(p.label, "November 2026");
  assert.equal(p.start.toISOString(), "2026-10-31T18:30:00.000Z");
  assert.equal(p.end.toISOString(), "2026-11-30T18:30:00.000Z");
  assert.equal(p.prevStart.toISOString(), "2026-09-30T18:30:00.000Z");
  assert.equal(p.prevEnd.toISOString(), p.start.toISOString());
  assert.equal(p.month, "2026-11-01");
  assert.equal(p.prevLabel, "October");
});

test("past months start with the month sales started and never include this month", () => {
  assert.deepEqual(pastMonths(new Date("2026-11-20T10:00:00Z")), []);
  assert.deepEqual(pastMonths(new Date("2026-12-01T10:00:00Z")).map((m) => m.key), ["2026-11"]);
  assert.deepEqual(pastMonths(new Date("2027-02-03T10:00:00Z")).map((m) => m.key), ["2027-01", "2026-12", "2026-11"]);
  const now = new Date("2026-12-01T10:00:00Z");
  assert.deepEqual(reportRange("2026-11", now), { key: "month", month: "2026-11" });
  assert.deepEqual(reportRange("2026-12", now), { key: "mtd" });
  assert.deepEqual(reportRange("2026-10", now), { key: "mtd" });
  assert.deepEqual(reportRange("ytd", now), { key: "ytd" });
});

test("pace is linear through the month", () => {
  assert.deepEqual(pace(5, 15, 13, 30), { expected: 7, onPace: false, needPerDay: 1 });
  assert.equal(pace(10, 15, 13, 30).onPace, true);
});

test("rows pasted from Google Sheets are tab-separated and may have no header", () => {
  const pasted = "Asha Verma\t98765 43210\tAsked about EMI\nRavi\t+91 98765 00002\t";
  const r = parseLeadsCsv(pasted, "other");
  assert.deepEqual(r.missingHeaders, []);
  assert.deepEqual(r.rows.map((x) => [x.name, x.phone, x.notes]), [["Asha Verma", "919876543210", "Asked about EMI"], ["Ravi", "919876500002", null]]);
  const withHeader = parseLeadsCsv("Name\tMobile\tStatus\nMeena\t9876500003\tWarm", "other");
  assert.equal(withHeader.rows[0].stage, "connected");
});

test("the morning digest lists due leads, flags overdue ones and escapes names", async () => {
  const { salesDigestEmail } = await import("../src/lib/sales-digest");
  const mail = salesDigestEmail({
    name: "Sarthak", today: "2026-11-14", siteUrl: "https://www.klymb.ai",
    leads: [
      { id: "a", name: "Asha <b>", phone: "919876500001", stage: "interested", next_follow_up: "2026-11-12", notes: "EMI?" },
      { id: "b", name: "Ravi", phone: null, stage: "connected", next_follow_up: "2026-11-14", notes: null },
    ],
  });
  assert.equal(mail.subject, "2 follow-ups today (1 overdue)");
  assert.ok(mail.html.includes("Asha &lt;b&gt;"));
  assert.ok(mail.text.includes("Asha <b> (+91 98765 00001), Shown interest, overdue since 2026-11-12: EMI?"));
  assert.ok(mail.html.includes("https://www.klymb.ai/admin/sales/leads/a"));
});

test("addDays steps calendar days across a month end", async () => {
  const { addDays } = await import("../src/lib/sales");
  assert.equal(addDays("2026-11-30", 1), "2026-12-01");
});

test("an owner may work any lead; an intern only their own", () => {
  const owner = { email: "boss@x.test", role: "owner" as const };
  const intern = { email: "rohan@gmail.com", role: "rep" as const };
  assert.equal(canWorkLead(owner, null), true);
  assert.equal(canWorkLead(owner, "someone@x.test"), true);
  assert.equal(canWorkLead(intern, "rohan@gmail.com"), true);
  assert.equal(canWorkLead(intern, "ROHAN@gmail.com"), true);
  assert.equal(canWorkLead(intern, "priya@gmail.com"), false);
  assert.equal(canWorkLead(intern, null), false);
});

test("an intern's digest links to /sales, not admin", async () => {
  const { salesDigestEmail } = await import("../src/lib/sales-digest");
  const lead = { id: "11111111-1111-1111-1111-111111111111", name: "Asha", phone: null, stage: "new", next_follow_up: "2026-11-18", notes: null };
  const rep = salesDigestEmail({ name: "Rohan", today: "2026-11-18", leads: [lead], siteUrl: "https://k.test", rep: true });
  assert.match(rep.html, /https:\/\/k\.test\/sales\/leads\/1111/);
  assert.doesNotMatch(rep.html, /\/admin\//);
  const own = salesDigestEmail({ name: "S", today: "2026-11-18", leads: [lead], siteUrl: "https://k.test" });
  assert.match(own.html, /\/admin\/sales\/leads\/1111/);
});

test("column names with underscores or dashes are read like spaced ones", () => {
  const r = parseLeadsCsv("name,phone,source_detail,E-mail\nAsha,9876500001,ViCodathon 2026,a@x.com", "other");
  assert.equal(r.rows[0].source_detail, "ViCodathon 2026");
  assert.equal(r.rows[0].email, "a@x.com");
});

test("the stages are New, Connected, Shown interest, Need follow-up, Signed and Rejected, and old names still import", async () => {
  const { STAGES, parseLeadsCsv } = await import("../src/lib/sales");
  assert.deepEqual(STAGES.map((s) => s.label), ["New", "Connected", "Shown interest", "Need follow-up", "Signed", "Rejected"]);
  const r = parseLeadsCsv("name,phone,stage\nA,9876543210,Potential convert\nB,9876543211,Need follow-up\nC,9876543212,almost", "other");
  assert.deepEqual(r.rows.map((x) => x.stage), ["interested", "follow_up", "interested"]);
});
