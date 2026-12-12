import { after, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/github/app";
import { linksForRepo, unlinkInstallation } from "@/lib/github/links";
import { rulesFor } from "@/lib/github/registry";
import { verifyLinkAtCommit } from "@/lib/github/verify";

/**
 * The GitHub App's webhook.
 *
 *   push                     to a linked repo's default branch: check the
 *                            learner's open days at the pushed commit
 *   installation deleted     the app was uninstalled: end its links
 *   installation_repositories removed: end links to those repos
 *   ping                     GitHub's hello when the hook is set up
 *
 * The body is verified against GITHUB_WEBHOOK_SECRET before anything is read.
 * Answers at once (GitHub gives up after 10 seconds) and checks after the
 * response. Never says why something failed.
 */

const ZERO_SHA = /^0+$/;

interface PushPayload {
  ref?: string;
  after?: string;
  deleted?: boolean;
  repository?: { id?: number; default_branch?: string };
}

interface InstallationPayload {
  action?: string;
  installation?: { id?: number };
  repositories_removed?: { id?: number }[];
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  const event = req.headers.get("x-github-event");

  try {
    if (event === "ping") return NextResponse.json({ ok: true });

    if (event === "push") {
      const p = body as PushPayload;
      const repoId = Number(p.repository?.id);
      const sha = typeof p.after === "string" ? p.after : "";
      const branch = p.repository?.default_branch;
      const onDefault = Boolean(branch) && p.ref === `refs/heads/${branch}`;
      if (!onDefault || p.deleted || !sha || ZERO_SHA.test(sha) || !Number.isSafeInteger(repoId)) {
        return NextResponse.json({ ok: true, ignored: true });
      }
      after(async () => {
        const links = await linksForRepo(repoId);
        for (const link of links) {
          try {
            await verifyLinkAtCommit(link, sha, "push", rulesFor);
          } catch (e) {
            console.error("github webhook: verify failed", link.id, e instanceof Error ? e.message : "unknown");
          }
        }
      });
      return NextResponse.json({ ok: true });
    }

    if (event === "installation" || event === "installation_repositories") {
      const p = body as InstallationPayload;
      const installationId = Number(p.installation?.id);
      if (!Number.isSafeInteger(installationId)) return NextResponse.json({ ok: true, ignored: true });
      if (event === "installation" && p.action === "deleted") {
        await unlinkInstallation(installationId);
      } else if (event === "installation_repositories" && p.action === "removed") {
        const ids = (p.repositories_removed ?? []).map((r) => Number(r.id)).filter(Number.isSafeInteger);
        if (ids.length > 0) await unlinkInstallation(installationId, ids);
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true, ignored: true });
  } catch (e) {
    console.error("github webhook failed:", event, e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
