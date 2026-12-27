import "server-only";
import { lookup } from "node:dns/promises";
import { isPrivateAddress, safePublicUrl } from "@/lib/hackathon-eval";

/**
 * Calls a team's live app from the server, as the hackathon FAQ promised:
 * one case at a time, each answered within 30 seconds, a timeout or failure
 * scoring zero. The URLs are typed by contestants, so every hop must be a
 * public https host that resolves to a public address. An API reply over
 * 200 KB is an error; a page read for the AI review keeps its first 200 KB.
 */

const MAX_BYTES = 200_000;
const MAX_REDIRECTS = 3;

export interface Fetched { status: number; text: string; ms: number }
export type FetchResult = { ok: true; value: Fetched } | { ok: false; error: string; ms: number };

async function publicHost(u: URL): Promise<boolean> {
  try {
    const addrs = await lookup(u.hostname, { all: true });
    return addrs.length > 0 && !addrs.some((a) => isPrivateAddress(a.address));
  } catch {
    return false;
  }
}

/** The reply's text up to 200 KB. Past that, an error for an API reply; for a page, the first 200 KB. */
async function readCapped(res: Response, truncate: boolean): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      if (!truncate) throw new Error("too-large");
      chunks.push(value.subarray(0, value.byteLength - (size - MAX_BYTES)));
      break;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** One request to a contestant's host, following up to three redirects, each checked again. */
export async function fetchPublic(raw: string, init: { method: "GET" | "POST"; body?: string; timeoutMs: number }): Promise<FetchResult> {
  const started = Date.now();
  const ms = () => Date.now() - started;
  const signal = AbortSignal.timeout(init.timeoutMs);
  let url = safePublicUrl(raw);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (!url) return { ok: false, error: "The URL is not a public https address.", ms: ms() };
    if (!(await publicHost(url))) return { ok: false, error: `${url.hostname} does not resolve to a public address.`, ms: ms() };
    let res: Response;
    try {
      res = await fetch(url, {
        method: init.method,
        headers: init.body ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "text/html,application/json,text/plain" },
        body: init.body,
        redirect: "manual",
        signal,
        cache: "no-store",
      });
    } catch (e) {
      const timeout = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
      return { ok: false, error: timeout ? `No answer within ${init.timeoutMs / 1000} seconds.` : "The request failed (could not connect).", ms: ms() };
    }
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const next = res.headers.get("location");
      if (!next) return { ok: false, error: `Redirect ${res.status} without a location.`, ms: ms() };
      url = safePublicUrl(new URL(next, url).toString());
      continue;
    }
    try {
      return { ok: true, value: { status: res.status, text: await readCapped(res, init.method === "GET"), ms: ms() } };
    } catch (e) {
      return { ok: false, error: e instanceof Error && e.message === "too-large" ? "The reply was larger than 200 KB." : "The reply could not be read.", ms: ms() };
    }
  }
  return { ok: false, error: "Too many redirects.", ms: ms() };
}

/** Sends one case to the team's endpoint and parses the JSON reply. */
export async function callTeamApi(liveUrl: string, endpoint: string, body: unknown): Promise<{ reply: unknown; error: string | null; ms: number; status: number | null }> {
  const base = safePublicUrl(liveUrl.trim());
  if (!base) return { reply: null, error: "The live URL is not a public https address.", ms: 0, status: null };
  const r = await fetchPublic(new URL(endpoint, base.origin).toString(), { method: "POST", body: JSON.stringify(body), timeoutMs: 30_000 });
  if (!r.ok) return { reply: null, error: r.error, ms: r.ms, status: null };
  const { status, text, ms } = r.value;
  if (status < 200 || status >= 300) return { reply: null, error: `HTTP ${status}${text ? `: ${text.slice(0, 120)}` : ""}`, ms, status };
  try {
    return { reply: JSON.parse(text), error: null, ms, status };
  } catch {
    return { reply: null, error: `The reply was not JSON: ${text.slice(0, 120)}`, ms, status };
  }
}
