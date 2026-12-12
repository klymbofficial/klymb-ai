import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";

/**
 * The `state` we hand GitHub when sending a learner to install the app, and
 * get back on the Setup URL. It binds the install to one company member and
 * course, so /api/github/setup never takes a company or email from the query
 * string on trust: only from a state we signed, within the hour.
 *
 * A token is base64url(JSON) + "." + base64url(HMAC), keyed from AUTH_SECRET
 * with its own derived key. Pure; tests/github-state.test.ts covers it.
 */

export interface InstallState {
  companyId: string;
  email: string;
  course: string;
  /** Expiry, in seconds since the epoch. */
  exp: number;
}

export const STATE_TTL_SECONDS = 60 * 60;

const stateKey = (secret: string) => Buffer.from(hkdfSync("sha256", secret, "klymb.ai github", "install state", 32));
const macOf = (secret: string, body: string) => createHmac("sha256", stateKey(secret)).update(body).digest();

export function signInstallState(
  value: { companyId: string; email: string; course: string },
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): string {
  if (!secret) throw new Error("AUTH_SECRET missing");
  const state: InstallState = { companyId: value.companyId, email: value.email, course: value.course, exp: nowSeconds + STATE_TTL_SECONDS };
  const body = Buffer.from(JSON.stringify(state)).toString("base64url");
  return `${body}.${macOf(secret, body).toString("base64url")}`;
}

/** The state a token was signed with, or null if altered, expired or malformed. */
export function verifyInstallState(
  token: unknown,
  secret: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): InstallState | null {
  if (!secret || typeof token !== "string" || token.length > 1000) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, mac] = parts;
  const given = Buffer.from(mac, "base64url");
  const want = macOf(secret, body);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const s = parsed as Record<string, unknown>;
  if (typeof s.companyId !== "string" || typeof s.email !== "string" || typeof s.course !== "string" || typeof s.exp !== "number") return null;
  if (!s.companyId || !s.email || !s.course) return null;
  if (s.exp <= nowSeconds) return null;
  return { companyId: s.companyId, email: s.email, course: s.course, exp: s.exp };
}
