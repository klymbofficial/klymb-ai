import assert from "node:assert/strict";
import { test } from "node:test";
import { joinDetail, joinLabel, joinNext } from "../src/lib/join";
import { DIRECT, formFills, hackathonLink, isTestLink, notSaved, paymentLink, webinarLink, type OtherSignup, isMetaAd, leadOrigin, linkKind, linkName, linkOfCampaign, linkUrl, SHARE_LINKS, sourceReport, type SourceLead, type SourcePayment } from "../src/lib/lead-sources";

const TAG = "meta-sd-dec26";
const VIBE = "vibe-code-to-production";
const lead = (over: Partial<SourceLead> = {}): SourceLead => ({
  id: "l1", created_at: "2026-12-28T06:00:00.000Z", name: "Asha", phone: "919876543210", email: "asha@x.test", org: "VIT", stage: "new",
  source_detail: `Join form · ${TAG}`, notes: `Student · 3rd year · VIT\nSystem Design join form 2026-12-28 (${TAG})`, emails: ["asha@x.test"], ...over,
});
const pay = (over: Partial<SourcePayment> = {}): SourcePayment => ({
  email: "asha@x.test", campaign: `join-${TAG}`, status: "paid", created_at: "2026-12-28T07:00:00.000Z", track: "system-design", amount: 49900, ...over,
});
const report = (leads: SourceLead[], payments: SourcePayment[], more: Partial<Parameters<typeof sourceReport>[0]> = {}) =>
  sourceReport({ from: "2026-12-01", to: "2026-12-31", leads, payments, visits: [], ...more });
const row = (r: ReturnType<typeof report>, link: string) => r.links.find((l) => l.link === link);

test("a link's tag survives from the form to the payment, for both courses", () => {
  for (const [course, track] of [["system-design", "system-design"], ["vibe-code", VIBE]] as const) {
    for (const tag of [TAG, "ig", ""]) {
      const campaign = new URL(joinNext(tag, course), "https://x.test").searchParams.get("utm_campaign");
      const link = joinLabel(course, tag);
      assert.equal(linkOfCampaign(campaign, track), link);
      assert.deepEqual(formFills(lead({ source_detail: joinDetail(link), notes: null })).map((f) => f.link), [link]);
    }
  }
  assert.equal(linkOfCampaign(null, VIBE), null);
});

test("links are named and typed as the team reads them", () => {
  assert.deepEqual([linkKind(TAG), linkKind("Vibe Code · vibe-dec26"), linkKind("ig"), linkKind("whatsapp"), linkKind(""), linkKind("Vibe Code"), linkKind(DIRECT), linkKind("english-page")],
    ["Meta ad", "Meta ad", "Socials", "WhatsApp", "Not marked", "Not marked", "Not marked", "Other link"]);
  assert.equal(linkName("Vibe Code · ig"), "Instagram · Vibe Code");
  assert.equal(linkUrl("Vibe Code · vibe-dec26"), "/learn/vibe-code-to-production?utm_campaign=vibe-dec26");
  assert.equal(linkUrl(TAG), `/join?from=${TAG}`);
  for (const other of ["metaverse", "constructor", "ig"]) assert.equal(isMetaAd(other), false);
  assert.deepEqual(SHARE_LINKS[1].links[0], { place: "Instagram", path: "/join/vibe-code?from=ig" });
});

test("a lead shows the ad that brought it, even one who was already in Sales", () => {
  const base = { created_at: "2026-10-01T06:00:00.000Z", source: "hackathon", source_detail: "ViCodathon", notes: null };
  assert.deepEqual(leadOrigin({ ...base, notes: `Called\nWorking · TCS\nSystem Design join form 2026-12-27 (${TAG})` }), { label: "Meta ad", detail: linkName(TAG) });
  assert.deepEqual(leadOrigin(base), { label: "Hackathon", detail: "ViCodathon" });
  assert.deepEqual(leadOrigin({ ...base, source: "website", source_detail: "Join form" }), { label: "Website form", detail: "Join form, link not marked" });
});

test("old and new wordings of the notes line are both read", () => {
  const l = lead({ source_detail: "ViCodathon", notes: "Join form 2026-12-10 (ig)\nJoin form 2026-12-11\nVibe Code to Production join form 2026-12-12 (ig)\nSystem Design join form 2026-12-13" });
  assert.deepEqual(formFills(l), [
    { link: "ig", day: "2026-12-10" }, { link: "", day: "2026-12-11" }, { link: "Vibe Code · ig", day: "2026-12-12" }, { link: "", day: "2026-12-13" },
  ]);
});

test("running ads are listed at zero, so nobody has to guess", () => {
  const r = report([], [], { visits: null });
  assert.deepEqual(r.links.map((l) => [l.link, l.forms, l.paid]), [[TAG, 0, 0], ["Vibe Code · vibe-dec26", null, 0]]);
});

test("a buyer from the ad that skips the form is counted for that ad", () => {
  const r = report([], [pay({ track: VIBE, campaign: "vibe-dec26" })]);
  assert.equal(row(r, "Vibe Code · vibe-dec26")?.paid, 1);
  assert.equal(r.people[0].leadId, null);
});

test("one person counts once, however many times they send the form or try to pay", () => {
  const twice = lead({ notes: `System Design join form 2026-12-27 (${TAG})\nSystem Design join form 2026-12-28 (${TAG})` });
  const r = report([twice], [pay({ status: "created" }), pay({ status: "failed" }), pay()]);
  assert.equal(r.people.length, 1);
  const a = row(r, TAG)!;
  assert.deepEqual([a.forms, a.reached, a.paid, a.earned], [1, 1, 1, 49900]);
});

test("paying later without the link still counts for the form; paying before it doesn't", () => {
  const later = report([lead()], [pay({ campaign: null })]);
  assert.equal(row(later, TAG)?.paid, 1);
  assert.equal(later.people[0].paidLater, true);
  const before = report([lead()], [pay({ campaign: null, created_at: "2026-12-28T05:00:00.000Z" })]);
  assert.deepEqual([row(before, TAG)?.paid, row(before, DIRECT)?.paid], [0, 1]);
});

test("every payment lands on exactly one link, and a refund is not earnings", () => {
  const r = report([lead({ emails: ["asha@x.test", "asha.g@x.test"] })], [
    pay({ email: "Asha.G@x.test" }), pay({ email: "b@x.test", campaign: "join-ig" }), pay({ email: "c@x.test", campaign: null }), pay({ email: "d@x.test", campaign: "whatsapp", status: "refunded" }),
  ]);
  assert.equal(r.links.reduce((n, l) => n + l.paid, 0), 3);
  assert.deepEqual([row(r, "whatsapp")?.refunded, row(r, "whatsapp")?.earned], [1, 0]);
});

test("only the chosen days count, by the Indian calendar", () => {
  // 19:00 UTC on the 27th is already the 28th in India.
  const late = lead({ created_at: "2026-12-27T19:00:00.000Z", notes: null });
  assert.equal(row(report([late], [], { from: "2026-12-28", to: "2026-12-28" }), TAG)?.forms, 1);
  assert.equal(row(report([late], [], { from: "2026-12-27", to: "2026-12-27" }), TAG)?.forms, 0);
});

test("unknown visits are shown as unknown, never as zero", () => {
  assert.equal(row(report([lead()], [], { visits: null }), TAG)?.visitors, null);
  assert.equal(row(report([lead()], [], { visits: [{ tag: TAG, visitors: 621 }] }), TAG)?.visitors, 621);
  assert.equal(row(report([], [pay({ campaign: "whatsapp" })]), "whatsapp")?.visitors, null);
  assert.equal(row(report([], [pay({ campaign: "whatsapp" })]), "whatsapp")?.url, null);
});

const other = (over: Partial<OtherSignup> = {}): OtherSignup => ({
  id: "w1", created_at: "2026-12-29T06:00:00.000Z", name: "Ravi", email: "ravi@x.test", phone: null, org: null, what: "Webinar", link: webinarLink("meta", "webinar_26dec"), ...over,
});

test("an ad known only by Meta's campaign number still reads as an ad", () => {
  const r = report([], [pay({ track: VIBE, campaign: "meta-120257837134200583" }), pay({ email: "y@x.test", campaign: "meta-999999999999" })]);
  assert.deepEqual(r.links.filter((l) => l.paid).map((l) => l.name).sort(), ["Meta ad 999999999999 · System Design", "Vibe Code ad · campaign ending 4200583"]);
  assert.ok(r.links.filter((l) => l.paid).every((l) => l.ad));
});

test("every kind of registration is in the trail with its link, newest first", () => {
  const r = report([lead()], [pay({ email: "p@x.test", campaign: "whatsapp", name: "Priya", course: "System Design", link: paymentLink({ partner_code: "ravi", partner_name: "Ravi Sir", intern_code: null, intern_name: null, referred: false, by_hand: false }) })], {
    others: [other(), other({ id: "h1", what: "Hackathon", link: hackathonLink("abes", "ABES"), created_at: "2026-12-30T06:00:00.000Z" }), other({ id: "i1", what: "Internship", link: notSaved("Internship"), created_at: "2026-12-27T06:00:00.000Z" })],
  });
  assert.deepEqual(r.people.map((p) => [p.what, p.from, p.url]), [
    ["Hackathon", "ABES · Hackathon", "/h/abes"],
    ["Webinar", "Webinar ad · webinar_26dec", "/webinar?utm_source=meta&utm_campaign=webinar_26dec"],
    ["System Design", "Ravi Sir · partner link", "/p/ravi"],
    ["System Design form", linkName(TAG), `/join?from=${TAG}`],
    ["Internship", "Internship, link not saved", null],
  ]);
  assert.equal(r.people[2].name, "Priya");
  assert.equal(row(r, "webinar:meta/webinar_26dec")?.ad, true);
  assert.equal(r.links.reduce((n, l) => n + (l.forms ?? 0), 0), 4);
});

test("an ad's own tag beats the partner's link, and a coupon is only a clue", () => {
  const partner = paymentLink({ partner_code: "ravi", partner_name: null, intern_code: null, intern_name: null, referred: false, by_hand: false });
  const r = report([], [pay({ link: partner }), pay({ email: "c@x.test", campaign: null, coupon: "NEW50" })]);
  assert.equal(row(r, TAG)?.paid, 1);
  assert.equal(row(r, "coupon:NEW50")?.name, "Link not marked · coupon NEW50");
});

test("our own test links and accounts never show, but a real sale always does", () => {
  for (const t of ["test", "klymb-test", "internal_test", "webinar:internal_test/dec26_qa", "Vibe Code · test"]) assert.equal(isTestLink(t), true, t);
  for (const t of ["latest", "contest-dec", "ig", ""]) assert.equal(isTestLink(t), false, t);
  const r = report([lead({ source_detail: "Join form · test", notes: null })], [pay({ email: "a@x.test", campaign: "join-test", status: "created" }), pay({ email: "team@klymb.ai", status: "created" }), pay({ email: "b@x.test", campaign: "join-test" })], {
    visits: [{ tag: "test", visitors: 9 }], others: [other({ link: webinarLink("internal_test", "x") }), other({ id: "2", email: "klymbofficial@gmail.com" })],
  });
  assert.deepEqual(r.people.map((p) => p.email), ["b@x.test"]);
});
