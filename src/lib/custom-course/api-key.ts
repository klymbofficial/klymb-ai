import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { Db } from "@/lib/db/client";

/**
 * A company's API access key: "klymb_" and 32 random bytes. Only its SHA-256
 * hash and last 4 characters are stored, so the key is shown once, when it
 * is made. Issuing a new one replaces the old, which stops working at once.
 */

const hash = (key: string) => createHash("sha256").update(key).digest("hex");

export async function issueKey(sql: Db, companyId: string, by: string): Promise<string | null> {
  const key = `klymb_${randomBytes(32).toString("base64url")}`;
  const { error } = await sql.run`
    insert into course.company_api_keys (company_id, key_hash, last4, created_by)
    values (${companyId}::uuid, ${hash(key)}, ${key.slice(-4)}, ${by})
    on conflict (company_id) do update set key_hash = excluded.key_hash, last4 = excluded.last4,
      created_by = excluded.created_by, created_at = now(), last_used_at = null
  `;
  return error ? null : key;
}

export async function revokeKey(sql: Db, companyId: string): Promise<boolean> {
  const { error } = await sql.run`delete from course.company_api_keys where company_id = ${companyId}::uuid`;
  return !error;
}

export interface KeyInfo { last4: string; created_at: string; created_by: string; last_used_at: string | null }

export async function keyInfo(sql: Db, companyId: string): Promise<KeyInfo | null> {
  const { data } = await sql.row<KeyInfo>`
    select last4, created_at, created_by, last_used_at from course.company_api_keys where company_id = ${companyId}::uuid
  `;
  return data;
}

export interface KeyCompany { id: string; slug: string; name: string }

/** The company a Bearer key belongs to, or null. */
export async function companyForKey(sql: Db, header: string | null): Promise<KeyCompany | null> {
  const key = header?.match(/^Bearer\s+(klymb_[A-Za-z0-9_-]{20,})$/)?.[1];
  if (!key) return null;
  const { data } = await sql.row<KeyCompany>`
    update course.company_api_keys k set last_used_at = now()
    from course.companies c
    where k.key_hash = ${hash(key)} and c.id = k.company_id
    returning c.id, c.slug, c.name
  `;
  return data;
}
