import { joinFrom } from "@/lib/course-attribution";
import { campaignOf, offerPath } from "@/lib/sd-offer";
import { phoneFromForm, type Source } from "@/lib/sales";
import { VIBE_NAME, VIBE_PATH } from "@/lib/vibe-course";

/**
 * The /join interest form: someone who saw a story, a webinar or a hackathon
 * post leaves their details and becomes a sales lead. Pure, so it can be
 * tested without a database.
 */

/** The courses with a join page. Each has its own address; the form and where its leads go are shared. */
export const JOIN_COURSES = {
  "system-design": { name: "System Design", path: "/join" },
  "vibe-code": { name: VIBE_NAME, path: "/join/vibe-code" },
} as const;
export type JoinCourse = keyof typeof JOIN_COURSES;

/** The course a sent form names, or System Design for anything else. */
export const joinCourseOf = (v: unknown): JoinCourse => (v === "vibe-code" ? v : "system-design");

export const STATUSES = [
  { key: "student", label: "Student" },
  { key: "working", label: "Working" },
] as const;
export type Status = (typeof STATUSES)[number]["key"];

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduated"] as const;
export const EXPERIENCE = ["Under 1 year", "1–3 years", "3–5 years", "5+ years"] as const;

export interface JoinInput {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  status?: unknown;
  org?: unknown;
  level?: unknown;
}

export interface JoinData {
  name: string;
  phone: string;
  email: string;
  status: Status;
  org: string;
  level: string;
}

export type JoinErrors = Partial<Record<keyof JoinData, string>>;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateJoin(input: JoinInput): { ok: true; data: JoinData } | { ok: false; errors: JoinErrors } {
  const errors: JoinErrors = {};
  const name = text(input.name, 120);
  const phone = phoneFromForm(text(input.phone, 30));
  const email = text(input.email, 200).toLowerCase();
  const status = STATUSES.some((s) => s.key === input.status) ? (input.status as Status) : null;
  const org = text(input.org, 120);
  const levels: readonly string[] = status === "working" ? EXPERIENCE : YEARS;
  const level = typeof input.level === "string" && levels.includes(input.level) ? input.level : "";

  if (name.length < 2) errors.name = "Tell us your name.";
  if (!phone) errors.phone = "Enter a WhatsApp number we can reach, like 98765 43210.";
  if (!EMAIL.test(email)) errors.email = "Enter an email like you@gmail.com.";
  if (!status) errors.status = "Pick one.";
  if (status && org.length < 2) errors.org = status === "working" ? "Where do you work?" : "Which college?";
  if (status && !level) errors.level = status === "working" ? "Pick your experience." : "Pick your year.";

  if (Object.keys(errors).length || !phone || !status) return { ok: false, errors };
  return { ok: true, data: { name, phone, email, status, org, level } };
}

/**
 * ?from= on the link says where the person came from: ig, webinar-21nov,
 * hackathon-dec, college-vit, ref-rohan. It sets the lead's source so the
 * report can say which story or event brought people in.
 */
export function joinSource(from: unknown): { source: Source; tag: string } {
  const tag = typeof from === "string" ? from.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) : "";
  const starts = (...p: string[]) => p.some((x) => tag.startsWith(x));
  const source: Source =
    starts("ig", "insta", "yt", "youtube", "linkedin", "li-", "x-", "twitter", "story", "social") ? "socials"
      : starts("webinar") ? "webinar"
        : starts("hack") ? "hackathon"
          : starts("college", "clg") ? "college"
            : starts("ref") ? "referral"
              : starts("b2b") ? "b2b"
                : "website";
  return { source, tag };
}

/** What the sales team reads on the lead: "Student · 3rd year · VIT". */
export function joinSummary(d: Pick<JoinData, "status" | "level" | "org">): string {
  return [d.status === "working" ? "Working" : "Student", d.level, d.org].filter(Boolean).join(" · ");
}

const VIBE_LABEL = "Vibe Code";

/**
 * One name per course and tag, so the two pages' visits and leads never mix:
 * "ig" is System Design, "Vibe Code · ig" is the vibe coding page. A tag has
 * no spaces or capitals, so a link can't fake the course.
 */
export function joinLabel(course: JoinCourse, tag: string): string {
  return course === "vibe-code" ? [VIBE_LABEL, tag].filter(Boolean).join(" · ") : tag;
}

/** The label of a join URL as GA records it ("/join?from=ig&x=1" → "ig"), tidied the way the form tidies it. */
export function joinTagOf(pathAndQuery: string): string {
  const [path, q = ""] = pathAndQuery.split("?");
  const query = new URLSearchParams(q);
  const { tag } = joinSource(joinFrom(Object.fromEntries(query)));
  return joinLabel(path === JOIN_COURSES["vibe-code"].path ? "vibe-code" : "system-design", tag);
}

/** A label as the link people were given, for the Sales report. */
export function joinLink(label: string): string {
  const vibe = label === VIBE_LABEL || label.startsWith(`${VIBE_LABEL} · `);
  const tag = vibe ? label.slice(VIBE_LABEL.length + 3) : label;
  return `${JOIN_COURSES[vibe ? "vibe-code" : "system-design"].path}${tag ? `?from=${tag}` : ""}`;
}

/** Where the form was filled in, for the lead's source detail. */
export function joinDetail(tag: string): string {
  return tag ? `Join form · ${tag}` : "Join form";
}

/**
 * Where a sent form goes: the page where that course is bought. The ?from= tag
 * goes along as the campaign, so a sale there can still be traced to its story or event.
 */
export function joinNext(from: unknown, course: JoinCourse = "system-design"): string {
  const { tag } = joinSource(from);
  const campaign = tag ? `join-${tag}` : "join";
  return course === "vibe-code" ? `${VIBE_PATH}?utm_campaign=${campaign}` : offerPath(campaignOf(campaign));
}
