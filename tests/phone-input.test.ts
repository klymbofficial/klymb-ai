import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isPhoneText, phoneTyping } from "../src/lib/phone-input";
import { phoneFromForm, normalisePhone } from "../src/lib/sales";
import { mobileOf, phoneOf } from "../src/lib/sd-offer";

test("a phone box keeps only digits, spaces and one leading +", () => {
  assert.equal(phoneTyping("98765abc43210"), "9876543210");
  assert.equal(phoneTyping("+91 98765 43210"), "+91 98765 43210");
  assert.equal(phoneTyping("+91-98765-43210"), "+919876543210");
  assert.equal(phoneTyping("98+765"), "98765");
  assert.equal(phoneTyping("ninety eight"), " ");
  assert.equal(phoneTyping("９８７"), "");
});

test("a typed number with letters or symbols is never phone text", () => {
  for (const ok of ["9876543210", "+91 98765 43210", "(022) 4000-1234", "98765.43210", ""]) assert.equal(isPhoneText(ok), true, ok);
  for (const bad of ["98765abc43210", "9876543210x", "call 9876543210", "+91+9876543210", "98765#43210", null, undefined, {}]) assert.equal(isPhoneText(bad), false, String(bad));
});

test("the Claude bootcamp's phone step (phoneOf) refuses letters, in India and elsewhere", () => {
  assert.equal(phoneOf("91", "98765abc43210"), null);
  assert.equal(phoneOf("91", "98765 43210"), "+919876543210");
  assert.equal(phoneOf("44", "07700 900abc123"), null);
  assert.equal(phoneOf("44", "07700 900123"), "+447700900123");
  assert.equal(mobileOf("9876543210a"), null);
});

test("form numbers refuse letters; imported sheets keep the lenient reading", () => {
  assert.equal(phoneFromForm("98765abc43210"), null);
  assert.equal(phoneFromForm("+91 98765 43210"), "919876543210");
  assert.equal(normalisePhone("98765abc43210"), "919876543210");
});
