import { strict as assert } from "node:assert";
import { createPublicKey, createVerify, generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { appJwt, normalisePem, webhookSignature, webhookSignatureValid } from "../src/lib/github/crypto";

const SECRET = "test-webhook-secret";
const BODY = JSON.stringify({ zen: "Keep it logically awesome.", hook_id: 1 });

test("webhook signature: a good signature passes", () => {
  assert.equal(webhookSignatureValid(BODY, webhookSignature(BODY, SECRET), SECRET), true);
});

test("webhook signature: a wrong secret, an altered body or a bad header fails", () => {
  const sig = webhookSignature(BODY, SECRET);
  assert.equal(webhookSignatureValid(BODY, webhookSignature(BODY, "other"), SECRET), false);
  assert.equal(webhookSignatureValid(`${BODY} `, sig, SECRET), false);
  assert.equal(webhookSignatureValid(BODY, sig.replace("sha256=", "sha1="), SECRET), false);
  assert.equal(webhookSignatureValid(BODY, "sha256=zz", SECRET), false);
  assert.equal(webhookSignatureValid(BODY, `${sig}00`, SECRET), false);
});

test("webhook signature: a missing header or secret fails", () => {
  const sig = webhookSignature(BODY, SECRET);
  assert.equal(webhookSignatureValid(BODY, null, SECRET), false);
  assert.equal(webhookSignatureValid(BODY, undefined, SECRET), false);
  assert.equal(webhookSignatureValid(BODY, "", SECRET), false);
  assert.equal(webhookSignatureValid(BODY, sig, undefined), false);
  assert.equal(webhookSignatureValid(BODY, sig, ""), false);
});

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = privateKey.export({ type: "pkcs1", format: "pem" }).toString();

function decode(part: string) {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

test("app JWT: RS256 header, iat 60 s back, exp 9 min on, iss the app id", () => {
  const now = 1_800_000_000;
  const jwt = appJwt("123456", PEM, now);
  const [h, p, s] = jwt.split(".");
  assert.ok(h && p && s);
  assert.deepEqual(decode(h), { alg: "RS256", typ: "JWT" });
  assert.deepEqual(decode(p), { iat: now - 60, exp: now + 540, iss: "123456" });

  const ok = createVerify("RSA-SHA256").update(`${h}.${p}`).end().verify(publicKey, Buffer.from(s, "base64url"));
  assert.equal(ok, true);
});

test("app JWT: a key stored with literal \\n escapes still signs", () => {
  const escaped = `"${PEM.trim().replace(/\n/g, "\\n")}"`;
  assert.equal(normalisePem(escaped), PEM.trim());
  const [h, p, s] = appJwt("1", escaped, 1_800_000_000).split(".");
  const ok = createVerify("RSA-SHA256").update(`${h}.${p}`).end().verify(createPublicKey(PEM), Buffer.from(s, "base64url"));
  assert.equal(ok, true);
});

test("app JWT: a tampered payload no longer verifies", () => {
  const [h, , s] = appJwt("1", PEM, 1_800_000_000).split(".");
  const forged = Buffer.from(JSON.stringify({ iat: 0, exp: 9_999_999_999, iss: "1" })).toString("base64url");
  const ok = createVerify("RSA-SHA256").update(`${h}.${forged}`).end().verify(publicKey, Buffer.from(s, "base64url"));
  assert.equal(ok, false);
});
