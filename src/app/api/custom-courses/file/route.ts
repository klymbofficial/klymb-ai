import { db } from "@/lib/db/client";
import { getRequest, listLessons } from "@/lib/custom-course/data";
import { exportCourse } from "@/lib/custom-course/engine";
import { buildExport, EXPORTS } from "@/lib/custom-course/rules";
import { isFileKey, localResponse, r2Link, readToken } from "@/lib/custom-course/storage";

/**
 * A custom-course file or export, by a signed link that works for 6 hours
 * (src/lib/custom-course/storage.ts). The link is the permission: it is
 * only handed out after the company's access was checked, so it also works
 * in a <video> tag or a download without a header. Videos support byte
 * ranges (seeking, Safari): R2 serves them itself; locally this route does.
 */
export async function GET(req: Request) {
  const token = readToken(new URL(req.url).searchParams.get("t"));
  if (!token) return new Response("This link has expired. Reload the page for a fresh one.", { status: 403 });

  if (token.t === "file" && isFileKey(token.k)) {
    const remote = await r2Link(token.k);
    if (remote) return Response.redirect(remote, 302);
    return localResponse(token.k, req.headers.get("range"));
  }

  if (token.t === "export") {
    const sql = db();
    const r = sql ? await getRequest(sql, token.c, token.r) : null;
    const spec = EXPORTS.find((e) => e.key === token.e);
    if (!sql || !r || !spec) return new Response("Not found", { status: 404 });
    const body = buildExport(spec.key, exportCourse(r, await listLessons(sql, r.id)));
    const safe = r.title.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "course";
    return new Response(body, {
      headers: {
        "content-type": spec.type,
        "content-disposition": `attachment; filename="${safe}-${spec.file}"`,
        "cache-control": "private, no-store",
      },
    });
  }
  return new Response("Not found", { status: 404 });
}
