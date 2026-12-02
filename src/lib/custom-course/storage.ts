import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, open, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { brandStorageMode } from "@/lib/company/brand-storage-mode";
import type { ExportKind } from "@/lib/custom-course/rules";

/**
 * Custom-course videos and subtitles. In R2 (the lesson-video bucket, under
 * custom-courses/) on Vercel; in .data/ on a developer's machine, as brand
 * files are, so trying it locally never writes to the real bucket.
 *
 * Videos are too big to pass through a server function (Vercel refuses
 * bodies over 4.5 MB), so the browser uploads them straight to storage with
 * a short-lived signed PUT link: R2's own, or this app's local route.
 *
 * Every link handed out is signed and expires: 6 hours for playback and
 * exports, 30 minutes for an upload.
 */

const BUCKET = process.env.R2_BUCKET || "klymb-videos";
const LOCAL_ROOT = path.join(process.cwd(), ".data");
export const LINK_SECONDS = 6 * 60 * 60;
const UPLOAD_SECONDS = 30 * 60;

export const FILE_TYPES = { mp4: "video/mp4", srt: "application/x-subrip", vtt: "text/vtt" } as const;
export type FileExt = keyof typeof FILE_TYPES;

const KEY_RE = /^custom-courses\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f]{16}\.(mp4|srt|vtt)$/;
export const isFileKey = (k: string) => KEY_RE.test(k);
export const extOf = (k: string) => k.split(".").pop() as FileExt;

export function newFileKey(requestId: string, lessonId: string, ext: FileExt): string {
  return `custom-courses/${requestId}/${lessonId}/${randomBytes(8).toString("hex")}.${ext}`;
}

function r2(write: boolean): AwsClient | null {
  const id = write ? process.env.R2_WRITE_ACCESS_KEY_ID : process.env.R2_ACCESS_KEY_ID || process.env.R2_WRITE_ACCESS_KEY_ID;
  const secret = write ? process.env.R2_WRITE_SECRET_ACCESS_KEY : process.env.R2_SECRET_ACCESS_KEY || process.env.R2_WRITE_SECRET_ACCESS_KEY;
  if (!id || !secret || !process.env.R2_ACCOUNT_ID) return null;
  return new AwsClient({ accessKeyId: id, secretAccessKey: secret, service: "s3", region: "auto" });
}
const objectUrl = (key: string) => `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${BUCKET}/${key}`;

// ── Signed tokens for this app's own routes ────────────────

type Token =
  | { t: "file"; k: string; exp: number }
  | { t: "put"; k: string; exp: number }
  | { t: "export"; r: string; c: string; e: ExportKind; exp: number };

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET missing");
  return s;
}
const mac = (body: string) => createHmac("sha256", `custom-course:${secret()}`).update(body).digest("base64url");

export function signToken(t: Token): string {
  const body = Buffer.from(JSON.stringify(t)).toString("base64url");
  return `${body}.${mac(body)}`;
}

export function readToken(raw: string | null): Token | null {
  if (!raw) return null;
  const [body, sig] = raw.split(".");
  if (!body || !sig) return null;
  const want = Buffer.from(mac(body));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const t = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Token;
    return t.exp > Date.now() / 1000 ? t : null;
  } catch {
    return null;
  }
}

const exp = (s: number) => Math.floor(Date.now() / 1000) + s;

/** A 6-hour link to play or download one lesson file, through this app's file route. */
export function fileLink(key: string): string {
  return `/api/custom-courses/file?t=${signToken({ t: "file", k: key, exp: exp(LINK_SECONDS) })}`;
}

/** A 6-hour link to one export of a course. */
export function exportLink(requestId: string, companyId: string, kind: ExportKind): string {
  return `/api/custom-courses/file?t=${signToken({ t: "export", r: requestId, c: companyId, e: kind, exp: exp(LINK_SECONDS) })}`;
}

/** Where the browser PUTs a new file: R2's own signed link, or this app's local route. */
export async function uploadTarget(key: string): Promise<{ url: string; headers: Record<string, string> } | null> {
  const type = FILE_TYPES[extOf(key)];
  if (brandStorageMode() === "local") {
    return { url: `/api/custom-courses/upload?t=${signToken({ t: "put", k: key, exp: exp(UPLOAD_SECONDS) })}`, headers: { "content-type": type } };
  }
  const client = r2(true);
  if (!client) return null;
  const url = new URL(objectUrl(key));
  url.searchParams.set("X-Amz-Expires", String(UPLOAD_SECONDS));
  const signed = await client.sign(new Request(url, { method: "PUT", headers: { "content-type": type } }), { aws: { signQuery: true } });
  return { url: signed.url, headers: { "content-type": type } };
}

/** True when the file is really there (after the browser says it uploaded it). */
export async function fileExists(key: string): Promise<boolean> {
  if (!isFileKey(key)) return false;
  if (brandStorageMode() === "local") {
    try { return (await stat(path.join(LOCAL_ROOT, key))).size > 0; } catch { return false; }
  }
  const client = r2(false);
  if (!client) return false;
  const res = await client.fetch(objectUrl(key), { method: "HEAD" });
  return res.ok;
}

/** Local mode only: saves an uploaded file. */
export async function writeLocalFile(key: string, bytes: Uint8Array): Promise<void> {
  if (!isFileKey(key) || brandStorageMode() !== "local") throw new Error("not allowed");
  const file = path.join(LOCAL_ROOT, key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
}

/** R2: a signed GET link. Local: null (the file route streams it). */
export async function r2Link(key: string): Promise<string | null> {
  if (brandStorageMode() === "local") return null;
  const client = r2(false);
  if (!client) return null;
  const url = new URL(objectUrl(key));
  url.searchParams.set("X-Amz-Expires", String(LINK_SECONDS));
  const signed = await client.sign(new Request(url, { method: "GET" }), { aws: { signQuery: true } });
  return signed.url;
}

/** Local mode: serves a file with byte ranges (seeking, Safari). */
export async function localResponse(key: string, range: string | null): Promise<Response> {
  const file = path.join(LOCAL_ROOT, key);
  let size: number;
  try { size = (await stat(file)).size; } catch { return new Response("Not found", { status: 404 }); }
  const type = FILE_TYPES[extOf(key)];
  const m = range?.match(/^bytes=(\d*)-(\d*)$/);
  let start = 0;
  let end = size - 1;
  if (m) {
    start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  }
  const fh = await open(file, "r");
  const buf = Buffer.alloc(end - start + 1);
  await fh.read(buf, 0, buf.length, start);
  await fh.close();
  return new Response(new Uint8Array(buf), {
    status: m ? 206 : 200,
    headers: {
      "content-type": type,
      "content-length": String(buf.length),
      "accept-ranges": "bytes",
      ...(m ? { "content-range": `bytes ${start}-${end}/${size}` } : {}),
      "cache-control": "private, max-age=3600",
    },
  });
}
