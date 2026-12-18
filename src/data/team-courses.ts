/**
 * The courses the public For Teams page (/teams) lists, with their outlines
 * (user, 18 Dec: AI Engineering and AI Content Integrity; System Design was
 * taken off the page). Everything comes from the courses' own data, so an
 * outline follows its course.
 *
 * Both outlines look the same (user, 18 Dec): the first PREVIEW_UNITS open to
 * show their lessons, the rest are listed by name only, and "Want to see the
 * whole course?" takes the visitor to the call-back form.
 */
import { AI_ENG_DAYS, AI_ENG_SUMMARY, AI_ENG_TITLE, AI_ENG_UPCOMING } from "@/data/ai-engineering/course";
import { TRUST_OPS_LABS, TRUST_OPS_MODULES, TRUST_OPS_TITLE } from "@/data/trust-ops/course";
import { FINAL_PASS, FINAL_TRIES } from "@/data/trust-ops/final";

/** How many units of each outline a visitor can open. */
export const PREVIEW_UNITS = 2;

/** One row of an outline: a module or a day. */
export interface OutlineUnit {
  label: string;
  title: string;
  meta?: string;
  blurb?: string;
  items: { title: string; meta?: string }[];
}

export interface TeamCourse {
  slug: string;
  /** Who it is for, above the title. */
  audience: string;
  title: string;
  summary: string;
  facts: { value: string; label: string }[];
  /** How a learner works through it, one short line each. */
  format: string[];
  /** What a unit is called, for "7 days" or "8 modules". */
  unitName: string;
  units: OutlineUnit[];
}

const aiEngineering: TeamCourse = {
  slug: "ai-engineering-beginners",
  audience: "For people new to AI",
  title: AI_ENG_TITLE,
  summary: `${AI_ENG_SUMMARY} Each day ends with a small task the learner pushes to their own GitHub, checked automatically.`,
  facts: [
    { value: String(AI_ENG_DAYS.length + AI_ENG_UPCOMING.length), label: "daily lessons" },
    { value: `${Math.min(...AI_ENG_DAYS.map((d) => d.minutes))}–${Math.max(...AI_ENG_DAYS.map((d) => d.minutes))}`, label: "minutes a day" },
    { value: "Auto", label: "checked on GitHub" },
  ],
  format: ["A short video each day", "Try it in a chat app or in code", "A task checked from GitHub"],
  unitName: "days",
  units: [
    ...AI_ENG_DAYS.map((d) => ({
      label: `Day ${d.day}`,
      title: d.title,
      meta: `About ${d.minutes} min`,
      blurb: d.intro,
      items: d.keyIdeas.map((k) => ({ title: k })),
    })),
    ...AI_ENG_UPCOMING.map((t, i) => ({ label: `Day ${AI_ENG_DAYS.length + i + 1}`, title: t, items: [] })),
  ],
};

const contentIntegrity: TeamCourse = {
  slug: "content-integrity",
  audience: "For trust and safety teams",
  title: TRUST_OPS_TITLE,
  summary: "Spot AI-made and manipulated media, weigh the evidence, treat every language fairly, handle surges and write decisions that hold up on appeal.",
  facts: [
    { value: String(TRUST_OPS_MODULES.length), label: "modules, about 2 h each" },
    { value: String(TRUST_OPS_LABS.length), label: "hands-on labs" },
    { value: `${FINAL_PASS}%`, label: `to pass the final, ${FINAL_TRIES} tries` },
  ],
  format: ["A video and workbook per module", "Labs on real-world cases", "A final and a certificate"],
  unitName: "modules",
  units: TRUST_OPS_MODULES.map((m) => ({
    label: `Module ${m.no}`,
    title: m.title,
    meta: `${m.duration} · ${m.videoMinutes} min video`,
    blurb: m.subtitle,
    items: m.notes.map((n) => ({ title: n.title })),
  })),
};

export const TEAM_COURSES: readonly TeamCourse[] = [aiEngineering, contentIntegrity];
