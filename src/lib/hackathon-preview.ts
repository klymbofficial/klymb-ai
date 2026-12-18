import type { HackathonPhase } from "@/data/hackathon";

/**
 * The preview stage switch: on a Vercel preview (or `next dev`) a bar on the
 * hackathon page can force the event's stage, so "live" can be tried before
 * kickoff. The choice is a cookie in that browser. Kept free of Next so the
 * rule that decides whether it may run can be tested.
 *
 * Never on a Vercel production deployment: there the cookie is ignored and
 * the bar isn't drawn, whatever it says.
 */

export const PREVIEW_STAGE_COOKIE = "hk-preview-stage";

export const PREVIEW_STAGES = [
  { stage: "registration", label: "Registration open" },
  { stage: "closed", label: "Registration closed" },
  { stage: "live", label: "Live" },
  { stage: "judging", label: "Judging" },
] as const satisfies readonly { stage: HackathonPhase; label: string }[];

export type PreviewStage = (typeof PREVIEW_STAGES)[number]["stage"];

type Env = Record<string, string | undefined>;

/** Whether the switch may run here. Fails closed. */
export function previewStageAllowed(env: Env = process.env): boolean {
  if (env.VERCEL_ENV === "production") return false;
  return env.VERCEL_ENV === "preview" || env.NODE_ENV === "development";
}

/** The stage this browser forced, or null: not allowed here, no cookie, or not a stage the switch offers. */
export function previewStageFrom(value: string | undefined, env: Env = process.env): PreviewStage | null {
  if (!previewStageAllowed(env) || !value) return null;
  return PREVIEW_STAGES.find((s) => s.stage === value)?.stage ?? null;
}
