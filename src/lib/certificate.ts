/**
 * Course certificates: the reference printed on one, the name it carries, and
 * where its pages live. Pure and browser-safe, so the claim form and the
 * server check a name the same way. Unit-tested in tests/certificate.test.ts.
 */

import { FINAL_MARK, type FinalAttempt } from "@/lib/sd-pace";

/** Digits and capitals that can't be misread for one another: no 0/O, 1/I/L, U/V. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTWXYZ";

/** A fresh certificate reference, KLY-XXXX-XXXX. Random, so one can't be guessed from another. */
export function newCertificateId(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const bytes = random(8);
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `KLY-${chars.slice(0, 4)}-${chars.slice(4)}`;
}

/** A reference as someone typed or pasted it ("kly 7f3k92qd"), in its stored form, or null when it can't be one. */
export function certificateIdOf(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const raw = input.toUpperCase().replace(/[^0-9A-Z]/g, "");
  const body = raw.startsWith("KLY") ? raw.slice(3) : raw;
  if (body.length !== 8) return null;
  return `KLY-${body.slice(0, 4)}-${body.slice(4)}`;
}

export const CERT_NAME_MIN = 2;
export const CERT_NAME_MAX = 80;

/** The name as it will be printed: trimmed, single-spaced. */
export const tidyCertificateName = (value: string) => value.trim().replace(/\s+/g, " ");

/** What is wrong with a name for the certificate, or null when it can be printed. */
export function certificateNameProblem(value: string): string | null {
  const name = tidyCertificateName(value);
  if (name.length < CERT_NAME_MIN) return "Enter your full name.";
  if (name.length > CERT_NAME_MAX) return `Keep it under ${CERT_NAME_MAX} characters.`;
  // English letters, accents allowed (José, Zoë), and the spaces and punctuation names use. The PDF can't
  // join the letters of scripts like Devanagari, so the printed name stays in what it draws right (user, 5 Dec).
  if (!/^\p{Script=Latin}[\p{Script=Latin}\p{M} .'’-]*$/u.test(name)) return "Type your name in English letters, as you want it printed.";
  return null;
}

/** The certificate as a PDF file. */
export const certificatePdfPath = (id: string) => `/learn/certificates/${id}/pdf`;
/** The learner's own page for a certificate, with the download and LinkedIn buttons. */
export const certificatePath = (id: string) => `/learn/certificates/${id}`;
/** The public page anyone can open to check a certificate is real. */
export const verifyPath = (id: string) => `/verify/${id}`;
/** A hackathon certificate's page. It opens without signing in: many who took part have no account here. */
export const hackathonCertificatePath = (id: string) => `/hackathons/certificate/${id}`;

/** "5 December 2026", on India time: the date printed on a certificate. */
export const certificateDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/**
 * LinkedIn's "Add licence or certification" form, filled in. The learner
 * checks it and saves it on their profile; nothing is posted.
 */
export function linkedInAddUrl(p: { courseTitle: string; issuedAt: string; id: string; verifyUrl: string }) {
  const issued = new Date(p.issuedAt);
  const q = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: p.courseTitle,
    organizationName: "Klymb.ai",
    issueYear: String(issued.getUTCFullYear()),
    issueMonth: String(issued.getUTCMonth() + 1),
    certUrl: p.verifyUrl,
    certId: p.id,
  });
  return `https://www.linkedin.com/profile/add?${q}`;
}

/**
 * Whether the final earned a certificate: any try at the mark, practice
 * retakes included (user, 5 Dec). The date is the first such try; the score
 * printed is the best one.
 */
export function sdCertificateBasis(finals: FinalAttempt[]): { passedAt: string; score: number } | null {
  const passing = finals.filter((f) => f.score >= FINAL_MARK).sort((a, b) => a.at.localeCompare(b.at));
  if (!passing.length) return null;
  return { passedAt: passing[0].at, score: Math.max(...finals.map((f) => f.score)) };
}
