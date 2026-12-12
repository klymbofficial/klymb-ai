import "server-only";
import { getMemberships } from "@/lib/company/auth";
import type { CompanyMember } from "@/lib/company/access";
import { githubConfigured, installUrl, installationToken, latestCommit, listInstallationRepos, type InstallationRepo } from "@/lib/github/app";
import { linkRepo, linksForRepo, type GithubLink } from "@/lib/github/links";
import { rulesFor } from "@/lib/github/registry";
import { signInstallState, verifyInstallState, type InstallState } from "@/lib/github/state";
import { verifyLinkAtCommit } from "@/lib/github/verify";

/**
 * Connecting a learner's repo: from "Connect GitHub" to a linked repo with a
 * first check run.
 *
 *   1. installLink(member, course) → the github.com install page, carrying a
 *      signed state for this member and course.
 *   2. GitHub sends them back to /api/github/setup, which calls
 *      completeSetup(state, installationId).
 *   3. If they gave the app several repos, the picker page calls
 *      linkChosenRepo(state, installationId, repoId).
 *
 * Every step re-verifies the state AND that the signed-in person is that
 * company member, so neither a forwarded link nor a hand-edited URL can link
 * a repo to someone else.
 *
 * Known limit: GitHub does not prove that the person returning from the
 * install owns `installation_id` (that needs a user OAuth step). So a repo
 * already linked by another learner can't be linked again; see claimRepo.
 */

export type SetupOutcome =
  | { kind: "linked"; companySlug: string; course: string; link: GithubLink }
  | { kind: "pick"; companySlug: string; course: string; repos: InstallationRepo[] }
  | { kind: "error"; companySlug: string | null; course: string | null; reason: SetupError };

export type SetupError = "not-configured" | "bad-state" | "not-member" | "no-repos" | "repo-not-found" | "repo-taken" | "github" | "database";

/** The github.com install link for this member and course, or null when the app isn't configured. */
export function installLink(member: Pick<CompanyMember, "companyId" | "email">, course: string): string | null {
  const secret = process.env.AUTH_SECRET;
  if (!githubConfigured() || !secret) return null;
  return installUrl(signInstallState({ companyId: member.companyId, email: member.email, course }, secret));
}

/** The verified state and the signed-in member it names, or why not. */
async function stateAndMember(stateToken: unknown): Promise<{ state: InstallState; member: CompanyMember } | SetupError> {
  const state = verifyInstallState(stateToken, process.env.AUTH_SECRET);
  if (!state) return "bad-state";
  const memberships = await getMemberships();
  const member = memberships.find((m) => m.companyId === state.companyId && m.email.toLowerCase() === state.email.toLowerCase());
  return member ? { state, member } : "not-member";
}

/** Links one repo, unless another learner already holds it, then runs a first check. */
async function claimRepo(member: CompanyMember, state: InstallState, installationId: number, repo: InstallationRepo): Promise<GithubLink | SetupError> {
  const holders = await linksForRepo(repo.id);
  const someoneElse = holders.some((l) => !(l.companyId === member.companyId && l.email === member.email && l.course === state.course));
  if (someoneElse) return "repo-taken";

  const link = await linkRepo({
    companyId: member.companyId,
    email: member.email,
    course: state.course,
    installationId,
    repoId: repo.id,
    repoFullName: repo.fullName,
  });
  if (!link) return "database";

  // The first check, on what is already there. A failure here still leaves
  // the repo linked; the next push checks again.
  try {
    const token = await installationToken(installationId);
    const head = await latestCommit(token, repo.fullName, repo.defaultBranch);
    if (head) await verifyLinkAtCommit(link, head.sha, "manual", rulesFor);
  } catch (e) {
    console.error("github connect: first check failed", link.id, e instanceof Error ? e.message : "unknown");
  }
  return link;
}

/** After GitHub's install: link the only repo, or ask which one. */
export async function completeSetup(stateToken: unknown, installationId: number): Promise<SetupOutcome> {
  if (!githubConfigured()) return { kind: "error", companySlug: null, course: null, reason: "not-configured" };
  const found = await stateAndMember(stateToken);
  if (typeof found === "string") return { kind: "error", companySlug: null, course: null, reason: found };
  const { state, member } = found;
  const where = { companySlug: member.companySlug, course: state.course };

  let repos: InstallationRepo[];
  try {
    repos = await listInstallationRepos(installationId);
  } catch (e) {
    console.error("github setup: repo list failed", e instanceof Error ? e.message : "unknown");
    return { kind: "error", ...where, reason: "github" };
  }
  if (repos.length === 0) return { kind: "error", ...where, reason: "no-repos" };
  if (repos.length > 1) return { kind: "pick", ...where, repos };

  const link = await claimRepo(member, state, installationId, repos[0]);
  return typeof link === "string" ? { kind: "error", ...where, reason: link } : { kind: "linked", ...where, link };
}

/** The picker's choice. Re-checks the state, the member and that the repo belongs to the installation. */
export async function linkChosenRepo(stateToken: unknown, installationId: unknown, repoId: unknown): Promise<SetupOutcome> {
  if (!githubConfigured()) return { kind: "error", companySlug: null, course: null, reason: "not-configured" };
  const installation = Number(installationId);
  const repoNumber = Number(repoId);
  const found = await stateAndMember(stateToken);
  if (typeof found === "string") return { kind: "error", companySlug: null, course: null, reason: found };
  const { state, member } = found;
  const where = { companySlug: member.companySlug, course: state.course };
  if (!Number.isSafeInteger(installation) || installation <= 0 || !Number.isSafeInteger(repoNumber) || repoNumber <= 0) {
    return { kind: "error", ...where, reason: "repo-not-found" };
  }

  let repos: InstallationRepo[];
  try {
    repos = await listInstallationRepos(installation);
  } catch (e) {
    console.error("github pick: repo list failed", e instanceof Error ? e.message : "unknown");
    return { kind: "error", ...where, reason: "github" };
  }
  const repo = repos.find((r) => r.id === repoNumber);
  if (!repo) return { kind: "error", ...where, reason: "repo-not-found" };

  const link = await claimRepo(member, state, installation, repo);
  return typeof link === "string" ? { kind: "error", ...where, reason: link } : { kind: "linked", ...where, link };
}
