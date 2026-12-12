import { strict as assert } from "node:assert";
import { test } from "node:test";
import { STATE_TTL_SECONDS, signInstallState, verifyInstallState } from "../src/lib/github/state";

const SECRET = "test-auth-secret";
const NOW = 1_800_000_000;
const VALUE = { companyId: "6f1c1e0e-0000-4000-8000-000000000001", email: "asha@example.com", course: "ai-engineering-beginners" };

test("state: signs and verifies within the hour", () => {
  const token = signInstallState(VALUE, SECRET, NOW);
  assert.deepEqual(verifyInstallState(token, SECRET, NOW + 10), { ...VALUE, exp: NOW + STATE_TTL_SECONDS });
  assert.equal(STATE_TTL_SECONDS, 3600);
});

test("state: expires after an hour", () => {
  const token = signInstallState(VALUE, SECRET, NOW);
  assert.ok(verifyInstallState(token, SECRET, NOW + 3599));
  assert.equal(verifyInstallState(token, SECRET, NOW + 3600), null);
});

test("state: a different secret fails", () => {
  const token = signInstallState(VALUE, SECRET, NOW);
  assert.equal(verifyInstallState(token, "another-secret", NOW), null);
  assert.equal(verifyInstallState(token, undefined, NOW), null);
});

test("state: a changed body or signature fails", () => {
  const token = signInstallState(VALUE, SECRET, NOW);
  const [, mac] = token.split(".");
  const forgedBody = Buffer.from(JSON.stringify({ ...VALUE, email: "boss@example.com", exp: NOW + 3600 })).toString("base64url");
  assert.equal(verifyInstallState(`${forgedBody}.${mac}`, SECRET, NOW), null);
  const flipped = token.slice(0, -2) + (token.endsWith("AA") ? "BB" : "AA");
  assert.equal(verifyInstallState(flipped, SECRET, NOW), null);
});

test("state: malformed input fails", () => {
  for (const bad of [undefined, null, 42, "", "abc", "a.b.c", ".", "x".repeat(2000)]) {
    assert.equal(verifyInstallState(bad, SECRET, NOW), null);
  }
});

test("state: refuses to sign without a secret", () => {
  assert.throws(() => signInstallState(VALUE, "", NOW));
});
