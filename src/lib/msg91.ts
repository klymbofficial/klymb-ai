import "server-only";

/**
 * Phone OTP through MSG91's OTP widget, the same set-up app.klymb.ai uses
 * (user, 3 Dec). The widget sends and checks the code in the browser and hands
 * back a short-lived access token; this confirms that token with the secret
 * auth key before the number is trusted.
 *
 * Keys: NEXT_PUBLIC_MSG91_WIDGET_ID and NEXT_PUBLIC_MSG91_TOKEN_AUTH (browser,
 * the widget), MSG91_AUTH_KEY (server only). Without them nothing is verified.
 */
const VERIFY_ACCESS_TOKEN_URL = "https://control.msg91.com/api/v5/widget/verifyAccessToken";

export type Msg91VerifyResult = { ok: true; mobile: string | null } | { ok: false; message: string };

export function msg91Configured() {
  return !!process.env.MSG91_AUTH_KEY;
}

export async function verifyAccessToken(accessToken: string): Promise<Msg91VerifyResult> {
  const authkey = process.env.MSG91_AUTH_KEY;
  if (!authkey) return { ok: false, message: "Phone verification isn't set up yet." };
  try {
    const res = await fetch(VERIFY_ACCESS_TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ authkey, "access-token": accessToken }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as { type?: string; message?: string };
    if (!res.ok || json.type !== "success") {
      console.error("msg91 token check failed:", res.status, json.type);
      return { ok: false, message: "That code didn't work. Try again." };
    }
    // On success MSG91 may echo the verified number (country code and number, no "+").
    const mobile = typeof json.message === "string" && /^\d{7,15}$/.test(json.message.trim()) ? json.message.trim() : null;
    return { ok: true, mobile };
  } catch (e) {
    console.error("msg91 token check threw:", String(e));
    return { ok: false, message: "We couldn't reach the OTP service. Try again." };
  }
}
