/**
 * Department learning paths (user, 16 Dec): each department is a team, and
 * its path is the courses it takes, in order. Set here in code, not by
 * companies. A team gets a path when its name is one of the path's team
 * names (case and spacing ignored), so "Medical Coding" and "coding" both
 * get the coding path.
 *
 * A path shows only the courses the company can see (lib/company/
 * course-display): a course hidden from the company drops out of it, and a
 * path with nothing left isn't shown. Pure, so it can be tested.
 */

export interface LearningPath {
  slug: string;
  /** The department, as the page names it. */
  department: string;
  /** One line on what the path is for. */
  summary: string;
  /** Team names that take this path. */
  teams: readonly string[];
  /** Course slugs, in the order to take them. */
  courses: readonly string[];
}

const CODING = "ai-medical-coding-billing";
const RCM = "ai-rcm-claims";
const ANALYTICS = "ai-healthcare-analytics";

export const LEARNING_PATHS: readonly LearningPath[] = [
  {
    slug: "medical-coding",
    department: "Medical Coding",
    summary: "Code faster and cleaner with AI, then see how each code shapes the claim.",
    teams: ["Medical Coding", "Coding", "Coding & Billing", "Mid-Office", "CDI"],
    courses: [CODING, RCM],
  },
  {
    slug: "billing-ar",
    department: "Billing & AR",
    summary: "Work denials, appeals and A/R with AI, then trace errors back to the coding.",
    teams: ["Billing & AR", "Billing", "AR", "A/R", "Revenue Cycle", "RCM", "Back-Office", "Denials"],
    courses: [RCM, CODING],
  },
  {
    slug: "analytics-operations",
    department: "Analytics & Operations",
    summary: "Turn A/R and productivity data into plans, then understand the claims behind it.",
    teams: ["Analytics & Operations", "Analytics", "Operations", "Ops", "Reporting"],
    courses: [ANALYTICS, RCM],
  },
  {
    slug: "quality-compliance",
    department: "Quality & Compliance",
    summary: "Audit AI-assisted coding, claims and reports, and keep every step within HIPAA.",
    teams: ["Quality & Compliance", "Quality", "Compliance", "QA", "Audit"],
    courses: [CODING, RCM, ANALYTICS],
  },
];

const key = (name: string) => name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9/]+/g, " ").trim();
const BY_TEAM = new Map(LEARNING_PATHS.flatMap((p) => p.teams.map((t) => [key(t), p] as const)));

/** The path a team with this name takes, or null. */
export function pathForTeam(teamName: string | null | undefined): LearningPath | null {
  return teamName ? BY_TEAM.get(key(teamName)) ?? null : null;
}

/** A path's courses the company can see, in order. */
export function visibleSteps(path: LearningPath, visible: (slug: string) => boolean): string[] {
  return path.courses.filter(visible);
}
