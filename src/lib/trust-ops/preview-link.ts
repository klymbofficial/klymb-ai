import { timingSafeEqual } from "node:crypto";

/**
 * The private preview link for AI Content Integrity & Trust Operations (user,
 * 17 Dec): klymb.ai/course-preview/<code>, sent to a client so they can see
 * the whole course the way an employer previews it, with no sign-in. Every
 * module is open, and checks, labs and the final are scored but never saved.
 *
 * The code lives only in CONTENT_INTEGRITY_PREVIEW_CODE (Vercel settings),
 * never in the code base. Unset, or shorter than 24 characters, and the link
 * is off: every preview page is a 404. Change it to turn the old link off.
 * Server only (node:crypto keeps it out of the browser); not marked
 * server-only so the tests can load it.
 */
const MIN_LENGTH = 24;

export function previewCodeOk(code: string, env: Record<string, string | undefined> = process.env): boolean {
  const want = env.CONTENT_INTEGRITY_PREVIEW_CODE?.trim();
  if (!want || want.length < MIN_LENGTH || !code) return false;
  const a = Buffer.from(code);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}
