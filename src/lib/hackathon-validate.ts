import { safeUrl } from "@/lib/validation";

/** A team's join code: six characters, without the ones people misread (0/O, 1/I/L). */
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeTeamCode(random: () => number = Math.random): string {
  return Array.from({ length: 6 }, () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]).join("");
}

/** What someone types as a code: case and spaces forgiven. Null unless it could be one. */
export function normaliseTeamCode(input: unknown): string | null {
  const code = typeof input === "string" ? input.replace(/[\s-]/g, "").toUpperCase() : "";
  return /^[A-Z0-9]{6}$/.test(code) ? code : null;
}

/**
 * A college link's slug, as typed or as it arrives in a URL or cookie:
 * lower-case words joined by single hyphens, 2 to 60 characters.
 * "ABES Engineering College" becomes "abes-engineering-college". Null if nothing usable is left.
 */
export function normaliseLinkSlug(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const slug = input.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return slug.length >= 2 ? slug : null;
}

/**
 * Only the Klymb company account sees and makes college links: not every
 * admin (a sponsor's judge may be one). Checked on the admin page and again
 * in the server action that makes a link.
 */
export const COLLEGE_LINKS_OWNER = "klymbofficial@gmail.com";
export const canManageCollegeLinks = (email: string | null | undefined) => email?.trim().toLowerCase() === COLLEGE_LINKS_OWNER;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export type ParticipantType = "student" | "professional";

/** A student gives a college and graduation year; a working professional gives a company and job title. */
export interface MemberDetails {
  name: string;
  phone: string;
  participantType: ParticipantType;
  college: string | null;
  graduationYear: number | null;
  company: string | null;
  jobTitle: string | null;
  /** The college link (klymb.ai/h/<slug>) this person came through; set by the server, never by the form. */
  sourceLink?: string | null;
}
export type DetailErrors = Partial<Record<keyof MemberDetails | "teamName" | "code", string>>;

/** A registrant's details, checked field by field. */
export function parseMemberDetails(form: FormData): { details: MemberDetails; errors: DetailErrors } {
  const errors: DetailErrors = {};
  const name = text(form.get("name"), 120);
  if (name.length < 2) errors.name = "Enter your full name.";
  const phone = text(form.get("phone"), 20).replace(/[\s()-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) errors.phone = "Enter a valid phone number (10–15 digits).";
  const participantType: ParticipantType = form.get("participantType") === "professional" ? "professional" : "student";
  const details: MemberDetails = { name, phone, participantType, college: null, graduationYear: null, company: null, jobTitle: null };
  if (participantType === "professional") {
    details.company = text(form.get("company"), 160);
    if (details.company.length < 2) errors.company = "Enter your company.";
    details.jobTitle = text(form.get("jobTitle"), 120);
    if (details.jobTitle.length < 2) errors.jobTitle = "Enter your job title.";
  } else {
    details.college = text(form.get("college"), 160);
    if (details.college.length < 2) errors.college = "Enter your college.";
    const year = Number(text(form.get("graduationYear"), 4));
    if (!(Number.isInteger(year) && year >= 1990 && year <= 2035)) errors.graduationYear = "Enter your graduation year, like 2027.";
    details.graduationYear = year;
  }
  return { details, errors };
}

export interface EntryDetails { briefId: string; repoUrl: string; liveUrl: string; aiLogUrl: string; notes: string }
export type EntryErrors = Partial<Record<keyof EntryDetails, string>>;

type LinkKey = "repoUrl" | "liveUrl" | "aiLogUrl";
/** How an event names its three links, and which must be a GitHub repo. */
export type EntryLinkRule = { key: LinkKey; short: string; github: boolean };

/** The Vibe Code Hackathon's links: a GitHub repo, a live URL, an AI-usage log. */
const DEFAULT_LINKS: EntryLinkRule[] = [
  { key: "repoUrl", short: "GitHub repository", github: true },
  { key: "liveUrl", short: "live URL", github: false },
  { key: "aiLogUrl", short: "AI-usage log", github: false },
];

/** A team's submission. Every link must be a full https:// address; a GitHub link must be a repo. */
export function parseEntry(form: FormData, briefIds: string[], links: EntryLinkRule[] = DEFAULT_LINKS): { entry: EntryDetails; errors: EntryErrors } {
  const errors: EntryErrors = {};
  const briefId = text(form.get("briefId"), 64);
  if (!briefIds.includes(briefId)) errors.briefId = "Choose the problem you built for.";
  const urls = { repoUrl: "", liveUrl: "", aiLogUrl: "" };
  for (const { key, short: name, github } of links) {
    // "Build journal" reads as "the build journal"; an acronym such as "AI-usage log" keeps its capitals.
    const short = /^[A-Z]{2}/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);
    const raw = text(form.get(key), 500);
    const url = raw ? safeUrl(raw, 500) : null;
    if (!url || !url.startsWith("https://")) errors[key] = `Enter the ${short} as a full https:// link.`;
    else if (github && !/^https:\/\/(www\.)?github\.com\/[^/\s]+\/[^/\s]+/.test(url)) errors[key] = `The ${short} must be a public GitHub repo: https://github.com/you/project.`;
    urls[key] = url ?? "";
  }
  const notes = typeof form.get("notes") === "string" ? String(form.get("notes")).trim().slice(0, 2000) : "";
  return { entry: { briefId, ...urls, notes }, errors };
}

/** A judge's mark on one criterion: a whole number from 0 to 10. */
export function parseMark(v: unknown): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 10 ? n : null;
}

/**
 * A LinkedIn post's address in one form, so the same post can't be saved
 * twice under different spellings: www, no tracking query, no end slash.
 * Null when it isn't a post.
 */
export function normaliseLinkedinPost(input: unknown): string | null {
  const raw = text(input, 1000);
  const url = safeUrl(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`, 1000);
  if (!url) return null;
  const { hostname, pathname } = new URL(url);
  if (!/^([a-z]{1,3}\.)?linkedin\.com$/.test(hostname)) return null;
  const path = pathname.replace(/\/+$/, "");
  if (!/^\/(posts|feed\/update)\/[^/]+$/.test(path)) return null;
  const clean = `https://www.linkedin.com${path}`;
  return clean.length <= 500 ? clean : null;
}

/** A count an admin typed from LinkedIn: a whole number, not blank. */
export function parseCount(v: unknown): number | null {
  const raw = text(v, 12);
  const n = Number(raw);
  return raw && Number.isInteger(n) && n >= 0 && n <= 10_000_000 ? n : null;
}
