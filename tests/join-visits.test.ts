import { strict as assert } from "node:assert";
import { test } from "node:test";
import { joinDetail, joinNext, joinTagOf } from "../src/lib/join";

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
