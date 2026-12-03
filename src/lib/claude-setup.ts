import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import { getLearnerState } from "@/lib/learner/data";

/**
 * Day 0 of the Claude bootcamp (setup: the welcome video, the starter kit) is
 * open from the moment someone enrolls, before the course itself opens
 * (user, 3 Dec). This says who may have it: an admin, or anyone enrolled on
 * the Claude track. Paid or not: setting up is free.
 */
export async function claudeSetupAccess(): Promise<"admin" | "learner" | null> {
  if (await getAdmin()) return "admin";
  const state = await getLearnerState("claude");
  return state.state === "enrolled" ? "learner" : null;
}

/** The files Day 0 hands out, by the name they're asked for: object key under claude/, and the name they save as. */
export const SETUP_FILES: Record<string, { key: string; download?: string }> = {
  "klymb-claude-starter.zip": { key: "klymb-claude-starter.zip", download: "klymb-claude-starter.zip" },
  "Acme_Policy_Handbook.pdf": { key: "Acme_Policy_Handbook.pdf" },
};
