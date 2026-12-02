import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { Db } from "@/lib/db/client";

/**
 * "Set up your account" links in the welcome email (0112). Getting the email
 * proves the mailbox, so the link replaces the emailed code for a first
 * sign-in: the person chooses a password and is signed in.
 *
 *   * The token travels only in the email; the database keeps its SHA-256.
 *   * 7 days, once. A new welcome (Resend) voids that person's older unused links.
 *   * Only while they are still an active member of that company.
 */

export const SETUP_LINK_DAYS = 7;

const hashOf = (token: string) => createHash("sha256").update(token).digest("hex");

/** A token is 32 random bytes, base64url: anything else is refused before the database is asked. */
const looksLikeToken = (token: unknown): token is string => typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);

/** A fresh link token for this person in this company, voiding their older unused ones. Null when it couldn't be saved. */
export async function issueSetupLink(sql: Pick<Db, "run">, companyId: string, email: string): Promise<string | null> {
  const token = randomBytes(32).toString("base64url");
  const { error: voidError } = await sql.run`
    delete from course.company_setup_links where company_id = ${companyId} and email = ${email} and used_at is null
  `;
  if (voidError) return null;
  const { error } = await sql.run`
    insert into course.company_setup_links (token_hash, company_id, email, expires_at)
    values (${hashOf(token)}, ${companyId}, ${email}, now() + make_interval(days => ${SETUP_LINK_DAYS}))
  `;
  return error ? null : token;
}

export interface SetupLink { email: string; companyId: string; slug: string }

/** The link's person and company while it is unused, unexpired and they are still a member; null otherwise, undefined when the read failed. */
export async function findSetupLink(sql: Pick<Db, "row">, token: unknown): Promise<SetupLink | null | undefined> {
  if (!looksLikeToken(token)) return null;
  const { data, error } = await sql.row<{ email: string; company_id: string; slug: string }>`
    select l.email, l.company_id, c.slug
      from course.company_setup_links l
      join course.companies c on c.id = l.company_id
     where l.token_hash = ${hashOf(token)}
       and l.used_at is null and l.expires_at > now()
       and exists (select 1 from course.company_members m where m.company_id = l.company_id and m.email = l.email and m.removed_at is null)
  `;
  if (error) return undefined;
  return data ? { email: data.email, companyId: data.company_id, slug: data.slug } : null;
}

/** Marks the link used, once: the same checks as findSetupLink, in one statement so two tabs can't both use it. */
export async function claimSetupLink(sql: Pick<Db, "row">, token: unknown): Promise<SetupLink | null | undefined> {
  if (!looksLikeToken(token)) return null;
  const { data, error } = await sql.row<{ email: string; company_id: string; slug: string }>`
    update course.company_setup_links l set used_at = now()
      from course.companies c
     where c.id = l.company_id
       and l.token_hash = ${hashOf(token)}
       and l.used_at is null and l.expires_at > now()
       and exists (select 1 from course.company_members m where m.company_id = l.company_id and m.email = l.email and m.removed_at is null)
    returning l.email, l.company_id, c.slug
  `;
  if (error) return undefined;
  return data ? { email: data.email, companyId: data.company_id, slug: data.slug } : null;
}

/** Undoes claimSetupLink when the password then couldn't be saved, so the person can try again. */
export async function releaseSetupLink(sql: Pick<Db, "run">, token: string): Promise<void> {
  await sql.run`update course.company_setup_links set used_at = null where token_hash = ${hashOf(token)}`;
}
