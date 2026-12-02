import { brandStorageMode } from "@/lib/company/brand-storage-mode";
import { readToken, writeLocalFile } from "@/lib/custom-course/storage";

/**
 * On a developer's machine only: where the browser PUTs a lesson's video or
 * subtitles, by a signed 30-minute link the Klymb team's page asked for. In
 * R2 mode the browser PUTs to R2 directly and this route refuses.
 */
export async function PUT(req: Request) {
  if (brandStorageMode() !== "local") return new Response("Not found", { status: 404 });
  const token = readToken(new URL(req.url).searchParams.get("t"));
  if (!token || token.t !== "put") return new Response("This upload link has expired.", { status: 403 });
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (!bytes.byteLength) return new Response("Empty file", { status: 400 });
  await writeLocalFile(token.k, bytes);
  return new Response(null, { status: 204 });
}
