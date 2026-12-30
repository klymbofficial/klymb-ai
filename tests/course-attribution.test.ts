import assert from "node:assert/strict";
import { test } from "node:test";
import { carryCourseTags, courseCampaign, courseReturn, joinFrom } from "../src/lib/course-attribution";
import { joinNext, joinTagOf } from "../src/lib/join";
import { sourceReport } from "../src/lib/lead-sources";
import { campaignOf, externalBrowserUrl, offerPath } from "../src/lib/sd-offer";
import { VIBE_COURSE, VIBE_PATH } from "../src/lib/vibe-course";

const origin = "https://www.klymb.ai";
const sd = "from=meta-sd-dec26&utm_source=meta&utm_medium=paid&utm_campaign=system_design_dec26&utm_content=interview_skit&fbclid=example-CliCk_123";
const read = (url: string) => Object.fromEntries(new URL(url, origin).searchParams);
const headers = (path: string) => new Headers({ origin, referer: origin + path });

function sale(track: string, campaign: string | null) {
  const payment = { email: "test@example.test", campaign: campaignOf(campaign), track, amount: 49900, status: "paid", created_at: "2026-12-30T00:00:00Z" };
  const rows = sourceReport({ from: "2026-12-30", to: "2026-12-30", leads: [], payments: [payment], visits: [] }).links;
  assert.equal(rows.filter(r => r.paid).length, 1);
  return rows.find(r => r.paid)!;
}

test("live System Design link through join, app browser handoff, Google return and paid report", () => {
  const params = new URLSearchParams(sd);
  const tag = joinFrom(Object.fromEntries(params));
  const next = carryCourseTags(joinNext(tag), params, true);
  assert.equal(read(next).utm_campaign, "system_design_dec26");
  for (const agent of ["Android", "iPhone"]) {
    assert.match(externalBrowserUrl(origin + next, agent)!, /fbclid=example-CliCk_123/);
  }
  const result = courseReturn(offerPath(courseCampaign(read(next)), true, "ABCD2345", "SAVE"), headers(next));
  const returned = read(result);
  assert.equal(returned.utm_source, "meta");
  assert.equal(returned.utm_content, "interview_skit");
  assert.equal(returned.claim, "1");
  assert.equal(returned.ref, "ABCD2345");
  assert.equal(returned.coupon, "SAVE");
  assert.equal(returned.fbclid, undefined);
  const row = sale("system-design", courseCampaign(returned));
  assert.equal(row.link, joinTagOf("/join?" + sd));
  assert.equal(row.ad, true);
  assert.equal(row.earned, 49900);
});

test("Vibe direct ad retains the correct course and source on sign-in", () => {
  const page = VIBE_PATH + "?utm_campaign=vibe-dec26&utm_source=meta&utm_medium=paid_social";
  const returned = courseReturn(VIBE_PATH + "?utm_campaign=vibe-dec26", headers(page));
  assert.equal(read(returned).utm_medium, "paid_social");
  assert.equal(sale(VIBE_COURSE, courseCampaign(read(returned))).link, "Vibe Code · vibe-dec26");
});

test("distinct paid campaign IDs survive identical creative names, direct and via join", () => {
  for (const id of ["120257832037900583", "120249963507230240"]) {
    const params = new URLSearchParams(sd + "&utm_id=" + id);
    const tag = "meta-" + id;
    assert.equal(joinTagOf("/join?" + params), tag);
    for (const page of [carryCourseTags(joinNext(tag), params, true), "/system-design?" + params]) {
      const returned = courseReturn(offerPath(courseCampaign(read(page)), true), headers(page));
      assert.equal(sale("system-design", courseCampaign(read(returned))).link, tag);
    }
  }
});

test("no consent, invalid keys and unrelated query parameters do not leak", () => {
  const source = new URLSearchParams(sd + "&email=private&next=https://evil.test&coupon=bogus");
  const next = carryCourseTags(joinNext("meta-sd-dec26"), source, false);
  assert.doesNotMatch(next, /fbclid|private|next=|coupon|evil/);
  source.set("fbclid", "bad&secret");
  assert.doesNotMatch(carryCourseTags(joinNext("test"), source, true), /fbclid/);
  assert.equal(joinTagOf("/join?utm_campaign=system_design_dec26"), "meta-sd-dec26");
  assert.equal(courseCampaign({ utm_source: "google", utm_medium: "paid", utm_id: "120249963507230240" }), null);
  assert.equal(courseCampaign({ utm_campaign: ["a", "b"] }), null);
  assert.equal(courseCampaign({}), null);
  assert.equal(joinTagOf("/join?fbclid=x"), "");
});

test("a missing, mismatched or foreign referrer cannot change a payment source", () => {
  const path = offerPath("whatsapp", true);
  for (const h of [new Headers(), headers("/system-design?" + sd), headers("/else?utm_campaign=whatsapp&utm_medium=paid"), new Headers({ origin, referer: "https://wrong.test" + path + "&utm_source=meta" })]) {
    assert.equal(courseReturn(path, h), path);
  }
});
