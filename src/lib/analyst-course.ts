/**
 * The Data Analyst course as a product: what it costs, what a buyer must tell
 * us, and what finishing means. Pure, so the server routes and the browser
 * share it and it is unit-tested (tests/analyst-course.test.ts).
 */
import { experienceOptions } from "@/data/program";
import { phoneOf } from "@/lib/sd-offer";
import { LIMITS } from "@/lib/validation";

/** The course's slug in the registry, in course.enrollments.course and in course.payments.track. */
export const ANALYST_COURSE = "data-analyst";
export const ANALYST_PATH = "/courses/data-analyst";
export const ANALYST_JOIN_PATH = "/courses/data-analyst/join";

/** One fee, in rupees. The server turns it into paise for the order; the browser never sends an amount. */
export const ANALYST_PRICE = 199;
export const ANALYST_PRICE_PAISE = ANALYST_PRICE * 100;

/** To earn the interview: every module marked done, and at least this share right on each module's quiz. */
export const ANALYST_PASS_PERCENT = 70;

/** Shown beside the consent box and kept with the date they ticked it. */
export const ANALYST_CONSENT =
  "I agree that Klymb.ai may use my name, phone number, city, experience and LinkedIn profile (if I add one) to contact me about this course and to arrange my interview.";

/** Under the last enrolment step: pressing it is the agreement (user, 5 Dec: no checkbox, as on Apple's setup screens). */
export const ANALYST_CONSENT_LINE =
  "By continuing, you agree that Klymb.ai may use your name, phone number, city, experience and LinkedIn profile (if you add one) to contact you about this course and to arrange your interview.";

/** The step-by-step enrolment, after Google sign-in. */
export const ANALYST_WELCOME_PATH = "/learn/data-analyst/welcome";

export const CITY_MAX = 80;
export const LINKEDIN_MAX = 200;

const LINKEDIN_PROFILE = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]{3,100}\/?$/i;

/** A LinkedIn profile link, optional: blank is fine, anything else must look like linkedin.com/in/your-name. */
export function linkedInState(value: string): "empty" | "ok" | "bad" {
  const v = value.trim();
  if (!v) return "empty";
  return v.length <= LINKEDIN_MAX && LINKEDIN_PROFILE.test(v) ? "ok" : "bad";
}

export interface JoinInput {
  name: string;
  dial: string;
  phone: string;
  city: string;
  experience: string;
  /** Optional. */
  linkedin?: string;
  consent: boolean;
}

/** What is wrong with a join form, in the order the form shows its fields. Empty when it can be saved. */
export function joinProblems(d: JoinInput): string[] {
  const out: string[] = [];
  if (!d.name.trim()) out.push("your name");
  else if (d.name.trim().length > LIMITS.name) out.push(`a name under ${LIMITS.name} characters`);
  if (!phoneOf(d.dial, d.phone)) out.push("a valid phone number");
  if (!d.city.trim()) out.push("your city");
  else if (d.city.trim().length > CITY_MAX) out.push(`a city under ${CITY_MAX} characters`);
  if (!experienceOptions.includes(d.experience)) out.push("your experience");
  if (linkedInState(d.linkedin ?? "") === "bad") out.push("a LinkedIn link like linkedin.com/in/your-name, or leave it blank");
  if (!d.consent) out.push("your agreement to be contacted");
  return out;
}

export interface CourseProgressLike {
  done: string[];
  quiz: Record<string, { score: number; total: number }>;
}

export interface InterviewStatus {
  total: number;
  done: number;
  /** Modules whose quiz has been taken and passed. */
  passed: number;
  /** The modules still to finish, with what is missing from each. */
  missing: { module: string; needs: "complete" | "quiz" | "both" }[];
  eligible: boolean;
}

const quizPassed = (q: { score: number; total: number } | undefined) =>
  !!q && q.total > 0 && Math.round((100 * q.score) / q.total) >= ANALYST_PASS_PERCENT;

/** How far a learner is from the interview: every module done, and every quiz passed. */
export function interviewStatus(modules: string[], progress: CourseProgressLike): InterviewStatus {
  const done = new Set(progress.done);
  const missing: InterviewStatus["missing"] = [];
  let passed = 0;
  for (const m of modules) {
    const doneM = done.has(m);
    const quizM = quizPassed(progress.quiz[m]);
    if (quizM) passed += 1;
    if (!doneM || !quizM) missing.push({ module: m, needs: !doneM && !quizM ? "both" : !doneM ? "complete" : "quiz" });
  }
  return { total: modules.length, done: modules.filter((m) => done.has(m)).length, passed, missing, eligible: modules.length > 0 && missing.length === 0 };
}

/** Courses sold by enrolment through this offer: anyone else is sent to the join page. */
export const isPaidCourse = (slug: string) => slug === ANALYST_COURSE;

/**
 * The free taste: the start of Module 1, up to and including this many of its
 * sections (one h2 each). Everything after, and every other module, needs the fee.
 */
export const ANALYST_FREE_SECTIONS = 3;

/** The blocks a learner may read before paying: the intro and the first ANALYST_FREE_SECTIONS sections. */
export function freePreview<B extends { type: string }>(blocks: B[], sections = ANALYST_FREE_SECTIONS): B[] {
  let seen = 0;
  const cut = blocks.findIndex((b) => b.type === "h2" && ++seen > sections);
  return cut < 0 ? blocks : blocks.slice(0, cut);
}
