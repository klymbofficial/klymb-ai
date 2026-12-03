/**
 * MSG91's OTP widget in the browser, loaded the way app.klymb.ai loads it
 * (src/components/shared/phone-verify-field.tsx there): one script from
 * verify.msg91.com, started once, then sendOtp / retryOtp / verifyOtp. A
 * verified code comes back as an access token the server checks with
 * MSG91_AUTH_KEY before it trusts the number (src/lib/msg91.ts).
 *
 * The widget puts the phone number into its error objects, so errors are
 * never logged whole.
 */
type Callback = (data: unknown) => void;

declare global {
  interface Window {
    initSendOTP?: (config: { widgetId: string; tokenAuth: string; exposeMethods: boolean; success?: Callback; failure?: Callback }) => void;
    sendOtp?: (identifier: string, success: Callback, failure: Callback) => void;
    verifyOtp?: (otp: string, success: Callback, failure: Callback) => void;
    retryOtp?: (channel: string | null, success: Callback, failure: Callback) => void;
  }
}

const WIDGET_ID = process.env.NEXT_PUBLIC_MSG91_WIDGET_ID;
const TOKEN_AUTH = process.env.NEXT_PUBLIC_MSG91_TOKEN_AUTH;

/** Whether this build has the widget's keys. Without them Indian numbers can't be verified, so the step says so. */
export const otpConfigured = !!WIDGET_ID && !!TOKEN_AUTH;

/** Codes MSG91 sends on app.klymb.ai's widget are 4 digits. */
export const OTP_LENGTH = 4;

let started: Promise<void> | null = null;
/** MSG91 sometimes hands the final token to the init `success` callback instead of verifyOtp's. */
let lastToken: string | null = null;

/** The token, from whichever shape this widget version returns. */
function tokenOf(data: unknown): string | null {
  if (typeof data === "string") return data.trim() || null;
  if (data && typeof data === "object") {
    const o = data as Record<string, unknown>;
    for (const key of ["message", "accessToken", "access-token", "access_token", "token", "jwt"]) {
      const v = o[key];
      if (typeof v === "string" && v.trim()) return v.trim();
    }
  }
  return null;
}

function start(): Promise<void> {
  if (started) return started;
  started = new Promise<void>((resolve, reject) => {
    if (!WIDGET_ID || !TOKEN_AUTH) return reject(new Error("not configured"));
    const init = () => {
      if (typeof window.initSendOTP !== "function") return reject(new Error("widget did not start"));
      // success and failure are required, or sendOtp throws "success callback function missing".
      window.initSendOTP({
        widgetId: WIDGET_ID, tokenAuth: TOKEN_AUTH, exposeMethods: true,
        success: (d) => { const t = tokenOf(d); if (t) lastToken = t; },
        failure: () => {},
      });
      resolve();
    };
    if (window.initSendOTP) return init();
    const script = document.createElement("script");
    script.src = "https://verify.msg91.com/otp-provider.js";
    script.async = true;
    script.addEventListener("load", init);
    script.addEventListener("error", () => reject(new Error("widget did not load")));
    document.body.appendChild(script);
  }).catch((e) => {
    started = null; // A failed load can be tried again.
    throw e;
  });
  return started;
}

/** Until the widget has attached the method we need. */
async function ready<T>(get: () => T | undefined, ms = 5000): Promise<T> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const fn = get();
    if (typeof fn === "function") return fn;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("widget method missing");
}

/**
 * What to tell the learner when MSG91 won't send. Its errors come back as
 * { message, type: "error", code }, sometimes inside apiResponse. "IPBlocked"
 * (408) is MSG91's per-network limit, not a wrong number: seen 3 Dec, when
 * testing from one office connection used it up.
 */
export function sendProblem(error: unknown, again = false): string {
  const e = (error && typeof error === "object" ? error : {}) as { message?: unknown; apiResponse?: { message?: unknown } };
  const reason = String(e.apiResponse?.message ?? e.message ?? "");
  if (/ip\s*blocked/i.test(reason)) return "Too many codes have been requested from your internet connection. Try again later, or switch to mobile data.";
  return again ? "We couldn't send another code. Try again." : "We couldn't send a code to that number. Check it and try again.";
}

const call = (fn: (ok: Callback, fail: Callback) => void) => new Promise<unknown>((resolve, reject) => fn(resolve, reject));

/** Sends a code to `phone` (+<country code><number>). */
export async function sendCode(phone: string) {
  await start();
  const send = await ready(() => window.sendOtp);
  await call((ok, fail) => send(phone.replace(/^\+/, ""), ok, fail));
}

/** Sends the code again, on the channel MSG91 chooses. */
export async function resendCode() {
  await start();
  const retry = await ready(() => window.retryOtp);
  await call((ok, fail) => retry(null, ok, fail));
}

/** Checks the code with MSG91; the access token for the server, or null when it's wrong. */
export async function checkCode(code: string): Promise<string | null> {
  await start();
  const verify = await ready(() => window.verifyOtp);
  lastToken = null;
  const data = await call((ok, fail) => verify(code, ok, fail)).catch(() => null);
  return data === null ? null : tokenOf(data) ?? lastToken;
}
