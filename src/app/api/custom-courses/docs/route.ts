import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/company/access";
import { getWorkspaceMember } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { addFile } from "@/lib/custom-course/ops";
import { LIMITS } from "@/lib/custom-course/rules";

/**
 * One document from the workspace (multipart: slug, request_id or none for
 * the document library, file). A route rather than a server action so a
 * file of a few MB doesn't need the actions' body limit raised everywhere.
 * Only a company admin of that workspace may add one.
 */
export const maxDuration = 60;

/** Cookies ride along on a cross-site form post, so the upload must come from this site's own pages. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  try { return !!origin && new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Not allowed." }, { status: 403 });
  const form = await req.formData().catch(() => null);
  const slug = form?.get("slug");
  const file = form?.get("file");
  const requestId = form?.get("request_id");
  if (typeof slug !== "string" || !(file instanceof File)) return NextResponse.json({ ok: false, error: "Choose a file." }, { status: 400 });
  const member = await getWorkspaceMember(slug);
  const sql = db();
  if (!member || !isAdmin(member) || !sql) return NextResponse.json({ ok: false, error: "Not allowed." }, { status: 403 });
  if (file.size > LIMITS.fileBytes) return NextResponse.json({ ok: false, error: `Files can be up to ${LIMITS.fileBytes / 1024 / 1024} MB.` }, { status: 413 });
  const res = await addFile(
    sql,
    { companyId: member.companyId, by: member.email },
    typeof requestId === "string" && requestId ? requestId : null,
    file.name,
    new Uint8Array(await file.arrayBuffer()),
  );
  return NextResponse.json(res.ok ? { ok: true, id: res.id } : { ok: false, error: res.error }, { status: res.ok ? 200 : res.status ?? 400 });
}
