import { NextResponse } from "next/server";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { db, type Db } from "@/lib/db/client";
import { companyForKey, type KeyCompany } from "@/lib/custom-course/api-key";
import { getRequest, listDocs, listLessons, listRequests, loadProfile } from "@/lib/custom-course/data";
import { requestDetail } from "@/lib/custom-course/engine";
import {
  addFile, addPasted, approveCourse, assessCourse, createCourse, dropDoc, removeCourse, requestOutline, storeOutline,
  updateCourse, updateProfile, type Actor, type OpResult,
} from "@/lib/custom-course/ops";
import { STATUS_LABEL, videoLook } from "@/lib/custom-course/rules";

/**
 * The Klymb for Business API. A company calls it with its access key
 * (Authorization: Bearer klymb_…, made in Settings › API details); every call
 * acts on that company only, and another company's ids answer 404. POSTs must
 * be JSON, which a plain cross-site form can't send. Links in answers are
 * signed and work for 6 hours.
 */
export const maxDuration = 60;

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
const err = (error: string, status: number) => json({ ok: false, error }, status);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Turns this app's relative signed links into full ones. */
function absolute<T>(value: T, origin: string): T {
  return JSON.parse(JSON.stringify(value, (_, v) => (typeof v === "string" && v.startsWith("/api/custom-courses/file?") ? `${origin}${v}` : v)));
}

async function auth(req: Request): Promise<{ sql: Db; company: KeyCompany } | NextResponse> {
  const sql = db();
  if (!sql) return err("Unavailable right now.", 503);
  const company = await companyForKey(sql, req.headers.get("authorization"));
  if (!company) return err("Send your access key as: Authorization: Bearer klymb_…", 401);
  return { sql, company };
}

async function orgView(sql: Db, c: KeyCompany) {
  const [profile, brand, library] = await Promise.all([
    loadProfile(sql, c.id),
    getPublishedBrand({ companyId: c.id, companySlug: c.slug, companyName: c.name }),
    listDocs(sql, c.id, null),
  ]);
  const { video_header, spoken_name, primary_color, accent_color, ...rest } = profile;
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    profile: rest,
    brand: { header: video_header, spoken: spoken_name, primary: primary_color, accent: accent_color, logo: brand.logoUrl, look: videoLook(profile, brand.accent ?? "#e0464d") },
    library: library.map((d) => ({ id: d.id, name: d.name, kind: d.kind, chars: d.chars })),
  };
}

async function detail(sql: Db, c: KeyCompany, id: string) {
  const r = UUID.test(id) ? await getRequest(sql, c.id, id) : null;
  if (!r) return null;
  const [lessons, docs] = await Promise.all([listLessons(sql, r.id), listDocs(sql, c.id, r.id)]);
  return requestDetail(r, lessons, docs.map((d) => ({ id: d.id, name: d.name, kind: d.kind, chars: d.chars })));
}

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const a = await auth(req);
  if (a instanceof NextResponse) return a;
  const { sql, company } = a;
  const path = (await ctx.params).path.join("/");
  const origin = new URL(req.url).origin;

  if (path === "me") return json({ role: "org", org: { id: company.id, slug: company.slug, name: company.name } });
  if (path === "org") return json(await orgView(sql, company));
  if (path === "requests") {
    const rows = await listRequests(sql, company.id);
    if (!rows) return err("Unavailable right now.", 503);
    return json({
      requests: rows.map((r) => ({
        id: r.id, title: r.title, status: r.status, status_label: STATUS_LABEL[r.status],
        progress: { videos_ready: r.lessons_ready, videos: r.lessons_total }, created_at: r.created_at,
      })),
    });
  }
  const m = path.match(/^requests\/([^/]+)$/);
  if (m) {
    const d = await detail(sql, company, m[1]);
    return d ? json(absolute(d, origin)) : err("Not found.", 404);
  }
  return err("Not found.", 404);
}

export async function POST(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return err("Send JSON with Content-Type: application/json.", 415);
  const a = await auth(req);
  if (a instanceof NextResponse) return a;
  const { sql, company } = a;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) return err("The body must be a JSON object.", 400);
  const path = (await ctx.params).path.join("/");
  const actor: Actor = { companyId: company.id, by: `api:${company.slug}` };
  const requestId = str(body.request_id);
  const needId = () => (UUID.test(requestId) ? null : err("Send request_id.", 400));
  const reply = async (r: OpResult<object>, then?: () => Promise<unknown>) =>
    r.ok ? json({ ok: true, ...(then ? { request: absolute(await then(), new URL(req.url).origin) } : {}), ...("id" in r ? { id: r.id } : {}) }) : err(r.error, r.status ?? 400);

  switch (path) {
    case "orgs/update": {
      const brand = (body.brand && typeof body.brand === "object" ? body.brand : {}) as Record<string, unknown>;
      const profile = (body.profile && typeof body.profile === "object" ? body.profile : {}) as Record<string, unknown>;
      const input: Record<string, unknown> = { ...profile };
      if ("header" in brand) input.video_header = brand.header;
      if ("spoken" in brand) input.spoken_name = brand.spoken;
      if ("primary" in brand) input.primary_color = brand.primary;
      if ("accent" in brand) input.accent_color = brand.accent;
      const r = await updateProfile(sql, actor, input);
      return r.ok ? json(await orgView(sql, company)) : err(r.error, r.status ?? 400);
    }
    case "requests/create": {
      const r = await createCourse(sql, actor, body);
      return r.ok ? json(absolute(await detail(sql, company, r.id), new URL(req.url).origin)) : err(r.error, r.status ?? 400);
    }
    case "requests/update":
      return needId() ?? reply(await updateCourse(sql, actor, requestId, body), () => detail(sql, company, requestId));
    case "requests/remove":
      return needId() ?? reply(await removeCourse(sql, actor, requestId));
    case "requests/outline":
      return needId() ?? reply(await requestOutline(sql, actor, requestId));
    case "requests/outline/save":
      return needId() ?? reply(await storeOutline(sql, actor, requestId, str(body.outline)), () => detail(sql, company, requestId));
    case "requests/approve":
      return needId() ?? reply(await approveCourse(sql, actor, requestId), () => detail(sql, company, requestId));
    case "requests/assess":
      return needId() ?? reply(await assessCourse(sql, actor, requestId, body.force === true));
    case "docs/upload": {
      const target = requestId ? (UUID.test(requestId) ? requestId : "bad") : null;
      if (target === "bad") return err("request_id isn't valid.", 400);
      if (typeof body.data === "string") {
        const name = str(body.filename);
        if (!name) return err("Send filename with data.", 400);
        let bytes: Uint8Array;
        try { bytes = new Uint8Array(Buffer.from(body.data, "base64")); } catch { return err("data must be base64.", 400); }
        return reply(await addFile(sql, actor, target, name, bytes));
      }
      if (typeof body.text === "string") return reply(await addPasted(sql, actor, target, body.text, str(body.name) || "Pasted text"));
      return err("Send {filename, data} or {text, name}.", 400);
    }
    case "docs/remove": {
      const docId = str(body.doc_id);
      return UUID.test(docId) ? reply(await dropDoc(sql, actor, docId)) : err("Send doc_id.", 400);
    }
  }
  return err("Not found.", 404);
}
