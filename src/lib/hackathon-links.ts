import "server-only";
import { db } from "@/lib/db/client";
import { normaliseLinkSlug } from "@/lib/hackathon-validate";

/**
 * College links: klymb.ai/h/<slug>. Opening one counts a click and leaves
 * the slug in this cookie for 30 days; registering for either hackathon
 * afterwards credits the person to it (course.hackathon_members.source_link).
 */
export const LINK_COOKIE = "klymb_hk_link";
export const LINK_COOKIE_DAYS = 30;


/** Counts one click on the link. True if the link exists. */
export async function recordLinkClick(slug: string): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const { data, error } = await sql.row<{ slug: string }>`
    update course.hackathon_links set clicks = clicks + 1 where slug = ${slug} returning slug
  `;
  if (error) console.error("hackathon link click failed:", error.code);
  return Boolean(data);
}

/** The link a registration is credited to: the cookie's slug, if it is still a link. */
export async function linkFromCookie(value: string | undefined): Promise<string | null> {
  const slug = normaliseLinkSlug(value);
  if (!slug) return null;
  const sql = db();
  if (!sql) return null;
  const { data } = await sql.row<{ slug: string }>`select slug from course.hackathon_links where slug = ${slug}`;
  return data?.slug ?? null;
}
