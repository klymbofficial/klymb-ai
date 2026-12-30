import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GET as openNext } from "../src/app/next/route";
import { ALL_HACKATHONS, HACKATHON, HACKATHONS, NEXT_HACKATHON, NEXT_PATH, XPECTRUM_HACKATHON, hackathonBySlug, hackathonPhase, openHackathon, rosterOpen } from "../src/data/hackathon";
import { postContestStage } from "../src/data/hackathon/post-contest";
import { HOLD_ON_ADDRESS, NEXT_ADDRESS } from "../src/lib/hackathon-certificate/wording";
import { makeTeamCode, normaliseLinkedinPost, normaliseLinkSlug, normaliseTeamCode, parseCount, parseEntry, parseMark, parseMemberDetails } from "../src/lib/hackathon-validate";
import { previewStageAllowed, previewStageFrom } from "../src/lib/hackathon-preview";

const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const dates = { registrationClosesUtc: "2026-12-04T12:30:00Z", kickoffUtc: "2026-12-04T14:30:00Z", deadlineUtc: "2026-12-06T15:15:00Z" };

test("no dates means coming soon, whatever the clock says", () => {
  const none = { registrationClosesUtc: null, kickoffUtc: null, deadlineUtc: null };
  assert.equal(hackathonPhase(false, Date.now(), none), "coming-soon");
});

test("both hackathons have distinct routes and enrollment is open", () => {
  assert.equal(HACKATHONS.length, 2);
  assert.equal(new Set(HACKATHONS.map((h) => h.eventId)).size, 2);
  assert.equal(new Set(HACKATHONS.map((h) => h.slug)).size, 2);
  assert.equal(hackathonBySlug(XPECTRUM_HACKATHON.slug), XPECTRUM_HACKATHON);
  assert.equal(hackathonPhase(false, Date.parse("2026-12-10T00:00:00Z"), XPECTRUM_HACKATHON), "registration");
});

test("no dates but registration open means people can register already", () => {
  const undated = { registrationClosesUtc: null, kickoffUtc: null, deadlineUtc: null, registrationOpen: true };
  assert.equal(hackathonPhase(false, Date.now(), undated), "registration");
});

test("the next hackathon has a page and an id of its own, and is not on /hackathons", () => {
  assert.equal(new Set(ALL_HACKATHONS.map((h) => h.eventId)).size, ALL_HACKATHONS.length);
  assert.equal(new Set(ALL_HACKATHONS.map((h) => h.slug)).size, ALL_HACKATHONS.length);
  assert.equal(hackathonBySlug(NEXT_HACKATHON.slug), NEXT_HACKATHON);
  assert.ok(!HACKATHONS.some((h) => h.eventId === NEXT_HACKATHON.eventId));
  // It is offered on certificates and in their email exactly while it takes registrations.
  assert.equal(openHackathon(), hackathonPhase(false, Date.now(), NEXT_HACKATHON) === "registration" ? NEXT_HACKATHON : null);
});

test("klymb.ai/next opens the next hackathon and keeps where someone came from", () => {
  assert.equal(NEXT_ADDRESS, `klymb.ai${NEXT_PATH}`);
  const res = openNext(new Request(`https://www.klymb.ai${NEXT_PATH}?utm_source=certificate-pdf`));
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location"), `https://www.klymb.ai/hackathons/${NEXT_HACKATHON.slug}?utm_source=certificate-pdf`);
});

test("klymb.ai/hold-on, printed on every certificate, opens that page", () => {
  assert.equal(HOLD_ON_ADDRESS, "klymb.ai/hold-on");
  assert.ok(readFileSync("next.config.ts", "utf8").includes('{ source: "/hold-on", destination: "/hold-on/index.html" }'));
});

test("the Hold On page's register button opens the next hackathon", () => {
  assert.match(readFileSync("public/hold-on/index.html", "utf8"), new RegExp(`<a id="cta" href="${NEXT_PATH}\\?`));
});

test("the phase follows the dates, and published results come last", () => {
  const at = (iso: string) => hackathonPhase(false, Date.parse(iso), dates);
  assert.equal(at("2026-12-01T00:00:00Z"), "registration");
  assert.equal(at("2026-12-04T13:00:00Z"), "closed");
  assert.equal(at("2026-12-05T00:00:00Z"), "live");
  assert.equal(at("2026-12-07T00:00:00Z"), "judging");
  assert.equal(hackathonPhase(true, Date.parse("2026-12-05T00:00:00Z"), dates), "results");
});

test("the roster stays open until its lock, or always without one", () => {
  assert.equal(rosterOpen(Date.parse("2026-12-01T00:00:00Z"), "2026-12-02T00:00:00Z"), true);
  assert.equal(rosterOpen(Date.parse("2026-12-03T00:00:00Z"), "2026-12-02T00:00:00Z"), false);
  assert.equal(rosterOpen(Date.now(), null), true);
});

test("team codes are six characters, without look-alikes, and typed codes are forgiven", () => {
  const code = makeTeamCode();
  assert.match(code, /^[A-HJKMNP-Z2-9]{6}$/);
  assert.equal(normaliseTeamCode(" abc 234 "), "ABC234");
  assert.equal(normaliseTeamCode("abc"), null);
});

test("a registrant's details are checked", () => {
  assert.deepEqual(Object.keys(parseMemberDetails(form({ name: "D", phone: "12", college: "", graduationYear: "27" })).errors).sort(), ["college", "graduationYear", "name", "phone"]);
  assert.deepEqual(parseMemberDetails(form({ name: "Divya Rao", phone: "+91 98765 43210", college: "COEP", graduationYear: "2027" })).errors, {});
});

test("a working professional gives a company and job title, not a college", () => {
  const pro = (extra: Record<string, string>) => parseMemberDetails(form({ name: "Arun Nair", phone: "9876543210", participantType: "professional", ...extra }));
  assert.deepEqual(Object.keys(pro({}).errors).sort(), ["company", "jobTitle"]);
  const ok = pro({ company: "Infosys", jobTitle: "Analyst" });
  assert.deepEqual(ok.errors, {});
  assert.deepEqual([ok.details.participantType, ok.details.company, ok.details.jobTitle, ok.details.college, ok.details.graduationYear], ["professional", "Infosys", "Analyst", null, null]);
});

test("an entry needs a known problem, a GitHub repo and https links", () => {
  const ids = HACKATHON.briefs.map((b) => b.id);
  const bad = parseEntry(form({ briefId: "nope", repoUrl: "https://gitlab.com/a/b", liveUrl: "http://x.com", aiLogUrl: "" }), ids);
  assert.deepEqual(Object.keys(bad.errors).sort(), ["aiLogUrl", "briefId", "liveUrl", "repoUrl"]);
  const good = parseEntry(form({ briefId: ids[0], repoUrl: "https://github.com/a/b", liveUrl: "https://b.vercel.app", aiLogUrl: "https://github.com/a/b/blob/main/PROMPTS.md" }), ids);
  assert.deepEqual(good.errors, {});
});

test("marks are whole numbers from 0 to 10", () => {
  assert.equal(parseMark("7"), 7);
  assert.equal(parseMark("11"), null);
  assert.equal(parseMark("6.5"), null);
});

test("the briefs carry no other brand", () => {
  assert.equal(HACKATHON.briefs.length, 3);
  assert.ok(!/abtalks|app\.klymb/i.test(JSON.stringify(HACKATHON.briefs)));
});

test("the Xpectrum briefs are public, workflow-specific and safe to demo", () => {
  assert.equal(XPECTRUM_HACKATHON.briefs.length, 3);
  const copy = JSON.stringify(XPECTRUM_HACKATHON.briefs);
  assert.match(copy, /Xpectrum Workflow/);
  assert.match(copy, /human approval/i);
  assert.match(copy, /synthetic/i);
});

test("the Xpectrum entry asks for a workflow, a walkthrough and a GitHub build journal", () => {
  const form = new FormData();
  form.set("briefId", XPECTRUM_HACKATHON.briefs[0].id);
  form.set("liveUrl", "https://xpectrum.dev/w/abc");
  form.set("aiLogUrl", "https://www.loom.com/share/xyz");
  form.set("repoUrl", "https://example.com/readme");
  const { entry, errors } = parseEntry(form, XPECTRUM_HACKATHON.briefs.map((b) => b.id), XPECTRUM_HACKATHON.entryFields);
  assert.equal(entry.liveUrl, "https://xpectrum.dev/w/abc");
  assert.equal(entry.aiLogUrl, "https://www.loom.com/share/xyz");
  assert.equal(errors.liveUrl, undefined);
  assert.equal(errors.aiLogUrl, undefined);
  assert.match(errors.repoUrl ?? "", /build journal must be a public GitHub repo/);
});

test("a college name becomes a short link name", () => {
  assert.equal(normaliseLinkSlug("ABES Engineering College, Ghaziabad"), "abes-engineering-college-ghaziabad");
  assert.equal(normaliseLinkSlug("  IIT  Delhi!! "), "iit-delhi");
  assert.equal(normaliseLinkSlug("G.L. Bajaj"), "g-l-bajaj");
  assert.equal(normaliseLinkSlug("x"), null);
  assert.equal(normaliseLinkSlug("---"), null);
  assert.equal(normaliseLinkSlug(undefined), null);
  assert.equal(normaliseLinkSlug("a".repeat(80))?.length, 60);
});

test("only the Klymb company account manages college links", async () => {
  const { canManageCollegeLinks } = await import("../src/lib/hackathon-validate");
  assert.equal(canManageCollegeLinks("klymbofficial@gmail.com"), true);
  assert.equal(canManageCollegeLinks(" KlymbOfficial@Gmail.com "), true);
  assert.equal(canManageCollegeLinks("judge@xpectrum.dev"), false);
  assert.equal(canManageCollegeLinks("dev-admin@klymb.test"), false);
  assert.equal(canManageCollegeLinks(null), false);
});

test("the preview stage switch never runs on production", () => {
  const prod = { VERCEL_ENV: "production", NODE_ENV: "production" };
  const preview = { VERCEL_ENV: "preview", NODE_ENV: "production" };
  const local = { NODE_ENV: "development" };
  const bareStart = { NODE_ENV: "production" };
  assert.equal(previewStageAllowed(prod), false);
  assert.equal(previewStageAllowed({ ...prod, NODE_ENV: "development" }), false);
  assert.equal(previewStageAllowed(bareStart), false);
  assert.equal(previewStageAllowed(preview), true);
  assert.equal(previewStageAllowed(local), true);
  assert.equal(previewStageFrom("live", prod), null);
  assert.equal(previewStageFrom("live", preview), "live");
  assert.equal(previewStageFrom("judging", local), "judging");
  assert.equal(previewStageFrom("results", preview), null);
  assert.equal(previewStageFrom("anything", preview), null);
  assert.equal(previewStageFrom(undefined, preview), null);
});

test("LinkedIn contest: one spelling per post, and only posts", () => {
  const clean = "https://www.linkedin.com/posts/asha_my-project-activity-7270000000000000000-AbCd";
  assert.equal(normaliseLinkedinPost(`${clean}/?utm_source=share&rcm=1`), clean);
  assert.equal(normaliseLinkedinPost("in.linkedin.com/posts/asha_my-project-activity-7270000000000000000-AbCd"), clean);
  assert.equal(normaliseLinkedinPost("https://www.linkedin.com/feed/update/urn:li:activity:7270000000000000000/"), "https://www.linkedin.com/feed/update/urn:li:activity:7270000000000000000");
  for (const bad of ["", "hello", "https://www.linkedin.com/in/asha", "https://www.linkedin.com/posts/", "https://evil-linkedin.com/posts/x", "https://linkedin.com.evil.com/posts/x", "javascript:alert(1)", null]) assert.equal(normaliseLinkedinPost(bad), null);
});

test("LinkedIn contest: links close at the end of 2 Jan IST, counting is 4 Jan 8 PM IST", () => {
  assert.equal(postContestStage(Date.parse("2027-01-02T23:59:59+05:30")), "open");
  assert.equal(postContestStage(Date.parse("2027-01-03T00:00:00+05:30")), "counting");
  assert.equal(postContestStage(Date.parse("2027-01-04T20:00:00+05:30")), "ended");
});

test("LinkedIn contest: a blank count is not zero", () => {
  assert.equal(parseCount("0"), 0);
  assert.equal(parseCount("128"), 128);
  for (const bad of ["", " ", "-1", "1.5", "x", null]) assert.equal(parseCount(bad), null);
});
