import { createHmac, createSign, timingSafeEqual } from "node:crypto";

/**
 * The signing pieces of the GitHub App, kept free of env, network and Next so
 * they can be tested (tests/github-crypto.test.ts). src/lib/github/app.ts
 * wires them to the environment.
 */

/**
 * Whether a webhook body was signed with our secret. GitHub sends
 * `X-Hub-Signature-256: sha256=<hex HMAC-SHA256 of the raw body>`. The body
 * must be the exact bytes received, before any JSON parsing.
 */
export function webhookSignatureValid(rawBody: string, header: string | null | undefined, secret: string | undefined): boolean {
  if (!secret || typeof header !== "string" || !header.startsWith("sha256=")) return false;
  const hex = header.slice("sha256=".length);
  if (!/^[0-9a-f]{64}$/i.test(hex)) return false;
  const given = Buffer.from(hex, "hex");
  const want = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  return given.length === want.length && timingSafeEqual(given, want);
}

/** The header GitHub would send for this body, for tests and local replays. */
export function webhookSignature(rawBody: string, secret: string): string {
  return `sha256=${createHmac("sha256", secret).update(rawBody, "utf8").digest("hex")}`;
}

/**
 * A PEM from an env var. Hosting dashboards often store the key on one line
 * with literal "\n" escapes, and sometimes wrapped in quotes.
 */
export function normalisePem(value: string): string {
  let pem = value.trim();
  if ((pem.startsWith('"') && pem.endsWith('"')) || (pem.startsWith("'") && pem.endsWith("'"))) pem = pem.slice(1, -1);
  return pem.replace(/\\r/g, "").replace(/\\n/g, "\n").trim();
}

const b64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

/**
 * The app's own JWT, which GitHub accepts for /app endpoints: RS256, issued
 * 60 seconds in the past (clock drift), expiring 9 minutes on (GitHub's cap
 * is 10), issuer the app id.
 */
export function appJwt(appId: string, privateKeyPem: string, nowSeconds = Math.floor(Date.now() / 1000)): string {
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ iat: nowSeconds - 60, exp: nowSeconds + 9 * 60, iss: appId }));
  const signingInput = `${header}.${payload}`;
  const signature = createSign("RSA-SHA256").update(signingInput).end().sign(normalisePem(privateKeyPem));
  return `${signingInput}.${b64url(signature)}`;
}
