import "server-only";
import { appJwt, normalisePem, webhookSignatureValid } from "@/lib/github/crypto";

/**
 * The GitHub App that reads learners' repositories (AI Engineering for
 * Beginners). Configured by four env vars:
 *
 *   GITHUB_APP_ID           the app's numeric id
 *   GITHUB_APP_PRIVATE_KEY  its private key, PEM ("\n" escapes accepted)
 *   GITHUB_WEBHOOK_SECRET   the webhook secret set on the app
 *   GITHUB_APP_SLUG         the app's URL name, github.com/apps/<slug>
 *
 * The app needs repository permissions Contents: read and Metadata: read,
 * and subscribes to Push. Installation events arrive without subscribing.
 *
 * Every call goes over fetch with no SDK. Failures throw GitHubError with the
 * status; callers (verify.ts, the routes) catch and log, never show it.
 */

const API = "https://api.github.com";
/** The most of one file we read. A learner's notes are far smaller. */
export const MAX_FILE_BYTES = 200 * 1024;

export class GitHubError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubError";
    this.status = status;
  }
}

export function githubConfigured(): boolean {
  return Boolean(process.env.GITHUB_APP_ID && process.env.GITHUB_APP_PRIVATE_KEY && process.env.GITHUB_WEBHOOK_SECRET && process.env.GITHUB_APP_SLUG);
}

function appCredentials(): { appId: string; key: string } {
  const appId = process.env.GITHUB_APP_ID;
  const key = process.env.GITHUB_APP_PRIVATE_KEY;
  if (!appId || !key) throw new GitHubError("GitHub App is not configured", 0);
  return { appId, key: normalisePem(key) };
}

function headers(auth: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    Authorization: auth,
    "User-Agent": "klymb-course-checker",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function gh<T>(path: string, auth: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, { ...init, headers: headers(auth), cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new GitHubError(`GitHub ${init.method ?? "GET"} ${path.split("?")[0]} failed`, res.status);
  return (await res.json()) as T;
}

// ── Installation tokens ─────────────────────────────────────
// An hour long; reused until five minutes before expiry. On globalThis so a
// hot reload in development doesn't throw the cache away.
const globalForGh = globalThis as typeof globalThis & { klymbGithubTokens?: Map<number, { token: string; expiresAt: number }> };
const tokens = (globalForGh.klymbGithubTokens ??= new Map());

export async function installationToken(installationId: number): Promise<string> {
  const cached = tokens.get(installationId);
  if (cached && cached.expiresAt - Date.now() > 5 * 60_000) return cached.token;
  const { appId, key } = appCredentials();
  const data = await gh<{ token: string; expires_at: string }>(`/app/installations/${installationId}/access_tokens`, `Bearer ${appJwt(appId, key)}`, { method: "POST" });
  tokens.set(installationId, { token: data.token, expiresAt: new Date(data.expires_at).getTime() });
  return data.token;
}

export interface InstallationRepo {
  id: number;
  fullName: string;
  defaultBranch: string;
}

/** Every repository the learner gave this installation, up to 300. */
export async function listInstallationRepos(installationId: number): Promise<InstallationRepo[]> {
  const token = await installationToken(installationId);
  const out: InstallationRepo[] = [];
  for (let page = 1; page <= 3; page += 1) {
    const data = await gh<{ total_count: number; repositories: { id: number; full_name: string; default_branch: string }[] }>(
      `/installation/repositories?per_page=100&page=${page}`,
      `token ${token}`,
    );
    for (const r of data.repositories) out.push({ id: r.id, fullName: r.full_name, defaultBranch: r.default_branch });
    if (data.repositories.length < 100 || out.length >= data.total_count) break;
  }
  return out;
}

const repoPath = (fullName: string) => fullName.split("/").map(encodeURIComponent).join("/");
const filePath = (path: string) => path.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");

/**
 * A file's text at a commit, or null when it isn't there (404, or the path is
 * a folder). Text past MAX_FILE_BYTES is cut off.
 */
export async function readFile(token: string, repoFullName: string, path: string, ref: string): Promise<string | null> {
  const res = await fetch(`${API}/repos/${repoPath(repoFullName)}/contents/${filePath(path)}?ref=${encodeURIComponent(ref)}`, {
    headers: headers(`token ${token}`),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError("GitHub file read failed", res.status);
  const data = (await res.json()) as unknown;
  if (!data || Array.isArray(data) || typeof data !== "object") return null;
  const file = data as { type?: string; encoding?: string; content?: string; size?: number };
  if (file.type !== "file") return null;
  // Over 1 MB the contents API leaves content empty; we would cut it anyway.
  if (file.encoding !== "base64" || typeof file.content !== "string") return "";
  const bytes = Buffer.from(file.content, "base64");
  return bytes.subarray(0, MAX_FILE_BYTES).toString("utf8");
}

/** The newest commit on a branch (the default branch when none is named), or null. */
export async function latestCommit(token: string, repoFullName: string, branch?: string): Promise<{ sha: string; branch: string } | null> {
  try {
    const name = branch ?? (await gh<{ default_branch: string }>(`/repos/${repoPath(repoFullName)}`, `token ${token}`)).default_branch;
    const commit = await gh<{ sha: string }>(`/repos/${repoPath(repoFullName)}/commits/${encodeURIComponent(name)}`, `token ${token}`);
    return { sha: commit.sha, branch: name };
  } catch (e) {
    // An empty repository has no commits (409); nothing to check yet.
    if (e instanceof GitHubError && (e.status === 404 || e.status === 409)) return null;
    throw e;
  }
}

/** Whether a webhook body really came from GitHub, signed with our secret. */
export function verifyWebhookSignature(rawBody: string, header: string | null): boolean {
  return webhookSignatureValid(rawBody, header, process.env.GITHUB_WEBHOOK_SECRET);
}

/** Where a learner installs the app; GitHub sends them back to the Setup URL with this state. */
export function installUrl(state: string): string {
  const slug = process.env.GITHUB_APP_SLUG ?? "";
  return `https://github.com/apps/${encodeURIComponent(slug)}/installations/new?state=${encodeURIComponent(state)}`;
}
