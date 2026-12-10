import { strict as assert } from "node:assert";
import { test } from "node:test";
import { joinDetail, joinTagOf } from "../src/lib/join";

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
