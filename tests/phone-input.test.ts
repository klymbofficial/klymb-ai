import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isPhoneText, phoneTyping } from "../src/lib/phone-input";
import { phoneFromForm, normalisePhone } from "../src/lib/sales";
import { mobileOf, phoneOf } from "../src/lib/sd-offer";
import { readCompanyDetails, readProfile } from "../src/lib/company/settings-rules";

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

test("Indian mobile validation never silently chops extra digits off a typed number", () => {
  for (const bad of ["19876543210", "12345678909876543210", "+449876543210", "98765432109"]) {
    assert.equal(mobileOf(bad), null, bad);
    assert.equal(phoneOf("91", bad), null, bad);
  }
  for (const ok of ["9876543210", "09876543210", "919876543210", "+91 98765 43210"]) {
    assert.equal(mobileOf(ok), "9876543210", ok);
  }
});

test("company and personal settings reject letters and punctuation-only phones", () => {
  for (const phone of ["98765abc43210", "------", "((((((", "+      "]) {
    assert.equal(readProfile({ name: "Learner", phone, timeZone: "UTC", language: "en" }).ok, false, phone);
    assert.equal(readCompanyDetails({ phone }).ok, false, phone);
  }
  assert.equal(readCompanyDetails({ phone: "+91 22 4000 1234" }).ok, true);
  assert.equal(readCompanyDetails({ phone: "" }).ok, true, "phone remains optional");
});

test("a browser validation bypass cannot save alphabetic phone input", () => {
  for (const bad of ["abc9876543210", "9876543210abc", "98765abc43210", "98765💡43210"]) {
    assert.equal(phoneOf("91", bad), null, bad);
    assert.equal(phoneFromForm(bad), null, bad);
  }
});
