import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountSetupForm } from "@/components/company/AccountSetupForm";
import { BrandMark } from "@/components/company/BrandMark";
import { BrandSupport } from "@/components/company/BrandSupport";
import { brandProps } from "@/components/company/brand-style";
import { Wordmark } from "@/components/layout/Wordmark";
import { publishedBrandBySlug } from "@/lib/company/branding-data";
import { MIN_PASSWORD_LENGTH } from "@/lib/company/password-rules";
import { findSetupLink } from "@/lib/company/setup-link";
import { db } from "@/lib/db/client";

// The token is in the address: never send it on to another site.
export const metadata: Metadata = { title: "Set up your account", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ t?: string | string[] }> };

/**
 * Where the welcome email's "Set up your account" button leads (0112).
 * Getting the email proved the mailbox, so there is no code: the person sees
 * their work email, chooses a password and lands in the workspace signed in.
 * An expired or used link says so and points to sign-in.
 */
export default async function AccountSetupPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const raw = (await searchParams).t;
  const token = typeof raw === "string" ? raw : "";
  const sql = db();
  const [brand, link] = sql ? await Promise.all([publishedBrandBySlug(sql, slug), findSetupLink(sql, token)]) : [null, undefined];
  if (!brand) redirect("/org/sign-in");
  // A link for another company's workspace opens on that company's page.
  if (link && link.slug !== brand.slug) redirect(`/org/${link.slug}/setup?t=${encodeURIComponent(token)}`);
  const signInHref = `/org/${brand.slug}/sign-in`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12" {...brandProps(brand.accent)}>
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <BrandMark name={brand.name} logoUrl={brand.logoUrl} logoAlt={brand.logoAlt} size="lg" />
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted">Company workspace</p>
        </div>
        <div className="card p-6 sm:p-8">
          {brand.accent && <div aria-hidden="true" className="-mx-6 -mt-6 mb-6 h-1.5 bg-[var(--brand-accent)] sm:-mx-8 sm:-mt-8" />}
          {link ? (
            <>
              <h1 className="display text-2xl">Welcome to {brand.name}</h1>
              <p className="mt-2 text-sm text-muted">Choose a password to set up your account. You&apos;ll use it with your work email to sign in next time.</p>
              <AccountSetupForm token={token} email={link.email} signInHref={signInHref} minLength={MIN_PASSWORD_LENGTH} />
            </>
          ) : link === null ? (
            <>
              <h1 className="display text-2xl">This link no longer works</h1>
              <p className="mt-2 text-sm text-muted">It has already been used, or its 7 days are up. Ask your company&apos;s admin to send the welcome email again.</p>
              <p className="mt-6">
                <Link href={signInHref} className="text-sm font-semibold text-ink underline underline-offset-2">Already set up? Sign in</Link>
              </p>
            </>
          ) : (
            <>
              <h1 className="display text-2xl">Something went wrong</h1>
              <p className="mt-2 text-sm text-muted">Your account can&apos;t be set up right now. Please open the link again in a few minutes.</p>
            </>
          )}
        </div>
        <ul className="mt-6 space-y-2 text-xs text-muted">
          <li><BrandSupport brand={brand} /></li>
        </ul>
        <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
          Powered by <Wordmark className="text-xs" />
        </p>
      </div>
    </div>
  );
}
