import { claudeSetupAccess, SETUP_FILES } from "@/lib/claude-setup";
import { signedLink } from "@/lib/r2";

export const dynamic = "force-dynamic";

/**
 * Day 0's downloads (the starter kit, the policy handbook): a fresh signed
 * link to the private R2 copy, for anyone who may open Day 0. Only the files
 * named in SETUP_FILES, nothing else in the bucket.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/claude-kit/[file]">) {
  const { file } = await params;
  const entry = Object.hasOwn(SETUP_FILES, file) ? SETUP_FILES[file] : null;
  if (!entry) return new Response("Not found", { status: 404 });
  if (!(await claudeSetupAccess())) return new Response("Enroll in the Claude bootcamp to download the starter kit.", { status: 403 });
  const url = await signedLink(`claude/${entry.key}`, 15 * 60, entry.download);
  if (!url) return new Response("Downloads aren't set up here.", { status: 503 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
