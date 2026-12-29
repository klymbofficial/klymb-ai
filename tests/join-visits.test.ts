import { strict as assert } from "node:assert";
import { test } from "node:test";
import { joinCourseOf, joinDetail, joinLabel, joinLink, joinNext, joinTagOf } from "../src/lib/join";

test("the ?from= tag is read from the URL Google Analytics records, tidied like the form", () => {
  assert.equal(joinTagOf("/join?from=ig"), "ig");
  assert.equal(joinTagOf("/join?from=IG-Story_10Dec&fbclid=abc"), "ig-story10dec");
  assert.equal(joinTagOf("/join?fbclid=abc"), "");
  assert.equal(joinTagOf("/join"), "");
});

test("a tag's visits line up with its leads' source detail", () => {
  assert.equal(joinDetail(joinTagOf("/join?from=ig")), "Join form · ig");
  assert.equal(joinDetail(joinTagOf("/join")), "Join form");
});

test("a sent form goes to the System Design page, with its tag as the campaign", () => {
  assert.equal(joinNext(""), "/system-design?utm_campaign=join");
  assert.equal(joinNext("ig"), "/system-design?utm_campaign=join-ig");
  assert.equal(joinNext("webinar-21nov"), "/system-design?utm_campaign=join-webinar-21nov");
  assert.equal(joinNext("x".repeat(60)).startsWith("/system-design?utm_campaign=join-x"), true, "a very long tag still arrives");
});

test("the vibe coding page's form goes to that course, with its tag as the campaign", () => {
  assert.equal(joinNext("", "vibe-code"), "/learn/vibe-code-to-production?utm_campaign=join");
  assert.equal(joinNext("ig", "vibe-code"), "/learn/vibe-code-to-production?utm_campaign=join-ig");
  assert.equal(joinCourseOf("vibe-code"), "vibe-code");
  assert.equal(joinCourseOf("anything"), "system-design");
});

test("the two pages' visits and leads are counted apart, and a visit lines up with its lead", () => {
  assert.equal(joinTagOf("/join/vibe-code?from=ig&fbclid=abc"), "Vibe Code · ig");
  assert.equal(joinTagOf("/join/vibe-code"), "Vibe Code");
  assert.equal(joinLabel("vibe-code", "ig"), joinTagOf("/join/vibe-code?from=ig"));
  assert.equal(joinDetail(joinLabel("vibe-code", "ig")), "Join form · Vibe Code · ig");
  assert.equal(joinTagOf("/join?from=vibe-code"), "vibe-code", "a tag can't pose as the other course");
});

test("the report shows each label as its link", () => {
  assert.equal(joinLink(""), "/join");
  assert.equal(joinLink("ig"), "/join?from=ig");
  assert.equal(joinLink("Vibe Code"), "/join/vibe-code");
  assert.equal(joinLink("Vibe Code · ig"), "/join/vibe-code?from=ig");
});
