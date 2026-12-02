import "server-only";
import { site } from "@/data/config";
import { grievance } from "@/data/legal";
import type { CompanyBrand } from "@/lib/company/brand";
import { publishedBrand } from "@/lib/company/branding-data";
import { db, type Db } from "@/lib/db/client";
import { issueSetupLink } from "@/lib/company/setup-link";
import { companyInviteEmail, sendMail } from "@/lib/mail";

/**
 * The welcome email for a company member, in the company's look, with a
 * one-time "Set up your account" link (0112): no code needed. Used by Klymb
 * admin (first company admin) and by company admins (People page, including
 * Resend, which voids the older link). Never throws: adding the person has
 * already worked, the email is a courtesy.
 */
export async function sendCompanyInvite(p: { companyId: string; email: string; name: string | null; company: CompanyBrand; role: "admin" | "employee"; resend?: boolean }) {
  try {
    // Without a link the email would have nothing to set up with: count it as not sent.
    const sql = db();
    if (!sql) return false;
    const slug = p.company.slug ?? (await sql.row<{ slug: string }>`select slug from course.companies where id = ${p.companyId}`).data?.slug;
    const token = slug ? await issueSetupLink(sql, p.companyId, p.email) : null;
    if (!token) {
      console.error("company invite email failed: setup link not issued");
      return false;
    }
    const setupUrl = `${site.url}/org/${slug}/setup?t=${token}`;
    const { fromName, ...mail } = companyInviteEmail({ ...p, setupUrl, siteUrl: site.url, supportEmail: grievance.email });
    // No idempotency key: Resend is meant to send the email again.
    const sent = await sendMail({ to: { email: p.email, ...(p.name ? { name: p.name } : {}) }, fromName, ...mail, kind: "company.invite" });
    if (!sent.ok) console.error("company invite email failed:", sent.reason);
    return sent.ok;
  } catch (e) {
    console.error("company invite email failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * The company's published look an invite is sent with: name, logo, accent,
 * its own sign-in page and support contact (publishedBrand, 0048). Null when
 * the company can't be read.
 */
export async function loadCompanyBrand(sql: Db, companyId: string): Promise<CompanyBrand | null> {
  const brand = await publishedBrand(sql, companyId);
  if (!brand) return null;
  return {
    name: brand.name, logoUrl: brand.logoUrl, brandColor: brand.accent, slug: brand.slug,
    supportEmail: brand.supportEmail, supportText: brand.supportText,
  };
}
