import "server-only";
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db/client";
import { clickDeviceOf } from "@/lib/partners";
import { previewCodeOk } from "@/lib/trust-ops/preview-link";
import { readVisit, VISIT_COOKIE, type PreviewEvent } from "@/lib/trust-ops/preview-events";

/**
 * The private course preview links, one per client (user, 17 Dec; 0134), and
 * what each client does on theirs. A link is made by name in Admin › Preview
 * links and switched off there. The code in the CONTENT_INTEGRITY_PREVIEW_CODE
 * setting is the first link, sent before links were made in admin: it has a
 * row with no code, so it can be named and switched off the same way.
 */

export interface PreviewLink { id: string | null; client: string }
const ORIGINAL = "Original link";
const CODE = /^[a-f0-9]{40}$/;

/**
 * The link a code opens, or null: a client's link that is on, or the
 * setting's code. Read once per request. The setting's code still opens
 * when the database can't be read (as it did before links were in admin);
 * its visits then go unrecorded.
 */
export const previewLink = cache(async (code: string): Promise<PreviewLink | null> => {
  const sql = db();
  if (previewCodeOk(code)) {
    if (!sql) return { id: null, client: ORIGINAL };
    const { data, error } = await sql.row<{ id: string; client: string; off: boolean }>`
      select id, client, revoked_at is not null as off from course.preview_links where code is null limit 1
    `;
    if (error || !data) return { id: null, client: ORIGINAL };
    return data.off ? null : { id: data.id, client: data.client };
  }
  if (!CODE.test(code) || !sql) return null;
  const { data } = await sql.row<{ id: string; client: string }>`
    select id, client from course.preview_links where code = ${code} and revoked_at is null
  `;
  return data ?? null;
});

/** Vercel's rough idea of where and on what: city, region, country, phone or desktop. Never the IP. */
export function placeOf(h: Headers) {
  const read = (name: string) => {
    const v = h.get(name);
    if (!v) return null;
    try { return decodeURIComponent(v).slice(0, 60); } catch { return v.slice(0, 60); }
  };
  const country = read("x-vercel-ip-country");
  return {
    city: read("x-vercel-ip-city"),
    region: read("x-vercel-ip-country-region"),
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    device: clickDeviceOf(h.get("user-agent") ?? ""),
  };
}

/** Keeps events for a link. Never throws and never holds up the page; a link with no row (database down) keeps nothing. */
export async function recordPreviewEvents(link: PreviewLink, visit: { visitor: string; visit: string }, place: ReturnType<typeof placeOf>, events: PreviewEvent[]) {
  const sql = db();
  if (!sql || !link.id || !events.length) return;
  const { error } = await sql.run`
    insert into course.preview_events (link_id, visitor, visit, kind, path, detail, city, region, country, device)
    select ${link.id}, ${visit.visitor}, ${visit.visit}, e.kind, e.path, e.detail, ${place.city}, ${place.region}, ${place.country}, ${place.device}
      from jsonb_to_recordset(${JSON.stringify(events)}::jsonb) as e(kind text, path text, detail jsonb)
  `;
  if (error) console.error("preview events save failed:", error.code, error.message);
}

/** A scored check, lab or final on a preview link, from inside the server action that scored it. */
export async function recordPreviewAttempt(link: PreviewLink, labSlug: string, detail: { percent: number; passed: boolean }) {
  try {
    const visit = readVisit((await cookies()).get(VISIT_COOKIE)?.value);
    if (!visit) return;
    await recordPreviewEvents(link, visit, placeOf(await headers()), [{ kind: "attempt", path: `/labs/${labSlug}`, detail }]);
  } catch (e) {
    console.error("preview attempt save failed:", e instanceof Error ? e.message : e);
  }
}

// ── Admin ──

export interface PreviewLinkRow {
  id: string; client: string; code: string | null; created_by: string | null; created_at: string; revoked_at: string | null;
  visits: number; last_at: string | null;
}

/** Every link, newest first, with how many sittings it has had and when it was last used. Null when 0134 hasn't run. */
export async function listPreviewLinks(): Promise<PreviewLinkRow[] | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.rows<PreviewLinkRow>`
    select l.id, l.client, l.code, l.created_by, l.created_at, l.revoked_at,
           coalesce(e.visits, 0)::int as visits, e.last_at
      from course.preview_links l
      left join (
        select link_id, count(distinct visit) as visits, max(at) as last_at from course.preview_events group by link_id
      ) e on e.link_id = l.id
     order by l.code is null, l.created_at desc
  `;
  return error ? null : data;
}

export async function getPreviewLink(id: string): Promise<PreviewLinkRow | null> {
  const sql = db();
  if (!sql || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await sql.row<PreviewLinkRow>`
    select l.id, l.client, l.code, l.created_by, l.created_at, l.revoked_at, 0 as visits, null as last_at
      from course.preview_links l where l.id = ${id}
  `;
  return data;
}

export interface PreviewEventRow {
  visitor: string; visit: string; kind: PreviewEvent["kind"]; path: string; detail: Record<string, number | boolean>;
  city: string | null; region: string | null; country: string | null; device: string | null; at: string;
}

/** Everything that happened on one link, oldest first (the last 5,000 events). */
export async function previewLinkEvents(id: string): Promise<PreviewEventRow[] | null> {
  const sql = db();
  if (!sql) return null;
  const { data, error } = await sql.rows<PreviewEventRow>`
    select * from (
      select visitor, visit, kind, path, detail, city, region, country, device, at
        from course.preview_events where link_id = ${id} order by at desc, id desc limit 5000
    ) e order by at, kind
  `;
  return error ? null : data;
}

export const newPreviewCode = () => randomBytes(20).toString("hex");

/** This site's address as the admin reached it (www.klymb.ai in production, localhost when trying it). */
export async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "www.klymb.ai";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}

/** The full link to send; for the original link, the code in the setting (null when it isn't set here). */
export function previewLinkUrl(row: Pick<PreviewLinkRow, "code">, origin: string): string | null {
  const setting = process.env.CONTENT_INTEGRITY_PREVIEW_CODE?.trim() ?? "";
  const code = row.code ?? (previewCodeOk(setting) ? setting : null);
  return code ? `${origin}/course-preview/${code}` : null;
}

export async function createPreviewLink(client: string, by: string): Promise<{ id: string } | null> {
  const sql = db();
  if (!sql) return null;
  const { data } = await sql.row<{ id: string }>`
    insert into course.preview_links (client, code, created_by) values (${client}, ${newPreviewCode()}, ${by.toLowerCase()}) returning id
  `;
  return data;
}

export async function renamePreviewLink(id: string, client: string): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const { data } = await sql.run`update course.preview_links set client = ${client} where id = ${id}`;
  return data === 1;
}

/** Switches a link off (now) or back on. */
export async function setPreviewLinkOn(id: string, on: boolean): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const { data } = on
    ? await sql.run`update course.preview_links set revoked_at = null where id = ${id}`
    : await sql.run`update course.preview_links set revoked_at = now() where id = ${id} and revoked_at is null`;
  return data === 1;
}
