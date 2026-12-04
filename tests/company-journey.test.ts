import { strict as assert } from "node:assert";
import { createHmac } from "node:crypto";
import { describe, test } from "node:test";
import { abtMailerCallbackValid } from "../src/lib/abt-mailer";
import { parseDeliveryReports } from "../src/lib/company/activity-store";
import {
  agoWords, atRisk, csvCell, headline, istDay, istWeekStart, journeyCsv, journeyFunnel, journeyOf, lastWeeks,
  matchesFilter, teamBreakdown, type PersonFacts,
} from "../src/lib/company/journey";

const NOW = new Date("2026-12-04T06:00:00Z"); // Friday, 11:30 India time
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86400000).toISOString();
const person = (over: Partial<PersonFacts> = {}): PersonFacts => ({
  email: "a@acme.test", name: "Asha", teamId: null, teamName: null, addedAt: daysAgo(1),
  sends: 0, everSent: false, autoReminders: 0, lastSend: null, setupAt: null, linkExpired: false,
  firstSeen: null, lastSeen: null, activeDays: 0, signins: 0,
  assigned: false, lessonsPassed: 0, totalLessons: 0, finalBest: null, courseActive: null,
  ...over,
});
const sent = (at: string, over: object = {}) => ({ kind: "invite" as const, at, outcome: "sent" as const, delivery: null, ...over });

describe("where a person stands", () => {
  test("just added, nothing recorded: Invited, no problem yet", () => {
    const j = journeyOf(person(), NOW);
    assert.equal(j.stage, "invited");
    assert.equal(j.problem, null);
    assert.equal(j.label, "Invited");
  });

  test("email accepted by the mailer: Email sent", () => {
    assert.equal(journeyOf(person({ sends: 1, everSent: true, lastSend: sent(daysAgo(1)) }), NOW).stage, "emailed");
  });

  test("3 days without signing in needs attention, and the label says so", () => {
    const j = journeyOf(person({ addedAt: daysAgo(3), sends: 1, everSent: true, lastSend: sent(daysAgo(3)) }), NOW);
    assert.equal(j.problem, "not_joined");
    assert.equal(j.label, "Not signed in");
  });

  test("a bounce or a suppressed address comes first, even on day one", () => {
    assert.equal(journeyOf(person({ sends: 1, everSent: true, lastSend: sent(daysAgo(0), { delivery: "bounced" }) }), NOW).problem, "bounced");
    assert.equal(journeyOf(person({ sends: 1, lastSend: sent(daysAgo(0), { outcome: "skipped" }) }), NOW).label, "Email bounced");
    assert.equal(journeyOf(person({ sends: 1, lastSend: sent(daysAgo(0), { outcome: "failed" }) }), NOW).problem, "failed");
  });

  test("an expired setup link is its own problem", () => {
    assert.equal(journeyOf(person({ linkExpired: true, sends: 1, everSent: true, lastSend: sent(daysAgo(8)) }), NOW).problem, "link_expired");
  });

  test("signed in: the bounce no longer matters", () => {
    const j = journeyOf(person({ firstSeen: daysAgo(0), lastSeen: daysAgo(0), lastSend: sent(daysAgo(2), { delivery: "bounced" }) }), NOW);
    assert.equal(j.stage, "joined");
    assert.equal(j.problem, null);
    assert.equal(j.label, "Signed in");
    assert.equal(j.activeThisWeek, true);
  });

  test("set up their account but never came back: Signed in, and Inactive after a week", () => {
    const j = journeyOf(person({ setupAt: daysAgo(9) }), NOW);
    assert.equal(j.stage, "joined");
    assert.equal(j.problem, "inactive");
    // The stage leads once they've joined; the problem is a second badge.
    assert.equal(j.label, "Signed in");
  });

  test("course activity only counts when the company assigned it", () => {
    assert.equal(journeyOf(person({ firstSeen: daysAgo(1), lessonsPassed: 3, courseActive: daysAgo(1) }), NOW).stage, "joined");
    assert.equal(journeyOf(person({ firstSeen: daysAgo(1), assigned: true, totalLessons: 10, lessonsPassed: 3, courseActive: daysAgo(1) }), NOW).stage, "learning");
    assert.equal(journeyOf(person({ firstSeen: daysAgo(1), assigned: true, totalLessons: 10, lessonsPassed: 10 }), NOW).stage, "completed");
  });

  test("learning from the course alone, with no workspace visit, still counts as active", () => {
    const j = journeyOf(person({ assigned: true, totalLessons: 10, courseActive: daysAgo(2) }), NOW);
    assert.equal(j.stage, "learning");
    assert.equal(j.activeThisWeek, true);
    assert.equal(j.lastActive, daysAgo(2));
  });

  test("completed is never inactive", () => {
    assert.equal(journeyOf(person({ firstSeen: daysAgo(60), lastSeen: daysAgo(60), assigned: true, totalLessons: 2, lessonsPassed: 2 }), NOW).problem, null);
  });
});

describe("company views", () => {
  const people = [
    journeyOf(person({ email: "a@x", teamId: "t1", teamName: "Eng" }), NOW),
    journeyOf(person({ email: "b@x", teamId: "t1", teamName: "Eng", addedAt: daysAgo(10), lastSend: sent(daysAgo(10), { outcome: "skipped" }), sends: 1 }), NOW),
    journeyOf(person({ email: "c@x", teamId: "t2", teamName: "Ops", firstSeen: daysAgo(1), lastSeen: daysAgo(1) }), NOW),
    journeyOf(person({ email: "d@x", firstSeen: daysAgo(20), lastSeen: daysAgo(20), assigned: true, totalLessons: 4, lessonsPassed: 4 }), NOW),
    journeyOf(person({ email: "e@x", setupAt: daysAgo(12) }), NOW),
  ];

  test("the funnel counts everyone who got at least that far", () => {
    assert.deepEqual(journeyFunnel(people).map((s) => s.count), [5, 3, 3, 1, 1]);
  });

  test("headline numbers", () => {
    assert.deepEqual(headline(people), { people: 5, joined: 3, activeThisWeek: 1, completed: 1, needsAttention: 2 });
  });

  test("at risk: bounced before inactive", () => {
    assert.deepEqual(atRisk(people).map((p) => p.email), ["b@x", "e@x"]);
  });

  test("teams, largest first, with people on no team grouped", () => {
    const t = teamBreakdown(people, "No team");
    assert.deepEqual(t.map((l) => [l.team, l.people, l.joined]), [["Eng", 2, 0], ["No team", 2, 2], ["Ops", 1, 1]]);
  });

  test("filters", () => {
    assert.deepEqual(people.filter((p) => matchesFilter(p, "not_joined")).map((p) => p.email), ["a@x", "b@x"]);
    assert.deepEqual(people.filter((p) => matchesFilter(p, "attention")).map((p) => p.email), ["b@x", "e@x"]);
    assert.equal(people.filter((p) => matchesFilter(p, "all")).length, 5);
  });

  test("the CSV has a header, one row each, and dates in India time", () => {
    const csv = journeyCsv(people).trim().split("\r\n");
    assert.equal(csv.length, 6);
    assert.match(csv[0], /^Name,Email,Team,Status/);
    assert.match(csv[2], /Email bounced/);
  });
});

describe("helpers", () => {
  test("CSV cells are quoted and never formulas", () => {
    assert.equal(csvCell("plain"), "plain");
    assert.equal(csvCell('a "b", c'), '"a ""b"", c"');
    assert.equal(csvCell("=HYPERLINK(1)"), "'=HYPERLINK(1)");
    assert.equal(csvCell("-1+2"), "'-1+2");
    assert.equal(csvCell(null), "");
    assert.equal(csvCell(3), "3");
  });

  test("India-time days and weeks", () => {
    assert.equal(istDay(new Date("2026-12-03T19:00:00Z")), "2026-12-04"); // 00:30 IST
    assert.equal(istWeekStart(NOW), "2026-11-30");
    assert.equal(istWeekStart(new Date("2026-11-30T00:00:00Z")), "2026-11-30"); // Monday 05:30 IST
    assert.equal(istWeekStart(new Date("2026-11-29T20:00:00Z")), "2026-11-30"); // Monday 01:30 IST
    assert.deepEqual(lastWeeks(NOW, 3), ["2026-11-16", "2026-11-23", "2026-11-30"]);
  });

  test("ago words", () => {
    assert.equal(agoWords(null, NOW), "Never");
    assert.equal(agoWords(daysAgo(0), NOW), "Today");
    assert.equal(agoWords(daysAgo(1), NOW), "Yesterday");
    assert.equal(agoWords(daysAgo(5), NOW), "5 days ago");
  });
});

describe("delivery reports from the mailer", () => {
  const secret = "s".repeat(32);
  const sign = (body: string, ts: number) => `v1=${createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex")}`;
  const now = 1_800_000_000_000;
  const ts = Math.floor(now / 1000);

  test("a valid signature passes; a wrong one, an old one or a missing one does not", () => {
    const body = '{"eventId":"x"}';
    assert.equal(abtMailerCallbackValid(body, String(ts), sign(body, ts), secret, now), true);
    assert.equal(abtMailerCallbackValid(body + " ", String(ts), sign(body, ts), secret, now), false);
    assert.equal(abtMailerCallbackValid(body, String(ts - 600), sign(body, ts - 600), secret, now), false);
    assert.equal(abtMailerCallbackValid(body, null, sign(body, ts), secret, now), false);
    assert.equal(abtMailerCallbackValid(body, String(ts), null, secret, now), false);
    assert.equal(abtMailerCallbackValid(body, String(ts), sign(body, ts), "", now), false);
  });

  test("reads one report, a list, or { events }; ignores opens, clicks and bad ids", () => {
    const id = "0b3c1d2e-3f40-4a5b-8c6d-7e8f9a0b1c2d";
    assert.deepEqual(parseDeliveryReports({ eventId: id, status: "delivered" }).map((r) => r.delivery), ["delivered"]);
    assert.deepEqual(parseDeliveryReports([{ eventId: `test:${id}`, status: "Bounce" }]).map((r) => [r.eventId, r.delivery]), [[id, "bounced"]]);
    assert.deepEqual(parseDeliveryReports({ events: [{ eventId: id, status: "complaint", at: "2026-12-04T05:00:00Z" }] })[0].at?.toISOString(), "2026-12-04T05:00:00.000Z");
    assert.deepEqual(parseDeliveryReports([{ eventId: id, status: "opened" }, { eventId: id, status: "click" }, { eventId: "nope", status: "delivered" }, null]), []);
  });
});

describe("company admin actions and onboarding (platform admin view)", async () => {
  const { actionWords, onboardingOf, ONBOARDING_ACTIONS } = await import("../src/lib/company/admin-actions");

  test("actions read as plain words, with the detail the log holds", () => {
    assert.deepEqual(actionWords({ action: "company.people_import", details: { added: 12 } }), { title: "Imported people from a CSV", detail: "12 people added" });
    assert.deepEqual(actionWords({ action: "company.team_create", details: { team: "Engineering" } }), { title: "Created a team", detail: "Engineering" });
    assert.deepEqual(actionWords({ action: "company.batch_send", details: { sent: 5, failed: 1 } }), { title: "Sent test invitations", detail: "5 emails sent, 1 failed" });
    assert.equal(actionWords({ action: "company.something_new", details: {} }).title, "something new");
  });

  test("onboarding: the admin's first sign-in, then the first time each step was done", () => {
    const steps = onboardingOf(new Map([["company.people_import", "2026-12-02T05:00:00.000Z"], ["company.person_add", "2026-12-01T05:00:00.000Z"]]), "2026-11-30T05:00:00.000Z");
    assert.deepEqual(steps.map((s) => [s.key, s.at]), [
      ["signed_in", "2026-11-30T05:00:00.000Z"], ["people", "2026-12-01T05:00:00.000Z"], ["team", null], ["course", null], ["test", null], ["brand", null],
    ]);
    assert.ok(ONBOARDING_ACTIONS.includes("company.batch_send"));
  });
});
