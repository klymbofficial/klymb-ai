import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NavProgress } from "@/components/company/NavFeedback";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import { contact } from "@/data/config";
import { previewLink } from "@/lib/trust-ops/preview-links";
import { PreviewTracker } from "@/components/company/learn/trust-ops/PreviewTracker";
import { courseHome } from "@/lib/trust-ops/where";
import { TRUST_OPS_TITLE } from "@/data/trust-ops/course";

/**
 * The text under the card when the link is shared (user, 18 Dec). Set here
 * because the site's own share text says "Become Job-Ready in 30 Days",
 * which is for learners, not a client reviewing a course. The card itself
 * is opengraph-image.tsx beside this file.
 */
const shareTitle = `${TRUST_OPS_TITLE} · Course preview`;
const shareDescription = "Your private preview of the full course on Klymb.ai. No sign-in needed.";

/**
 * The private preview link's frame (user, 17 Dec): Klymb's name, a line
 * saying nothing here is saved, and the course pages in the workspace's
 * width. No sign-in. Kept out of search, and the browser is told never to
 * pass this address on to another site, since the code in it is the key.
 * Klymb sees what the client opens and scores (PreviewTracker, Admin ›
 * Preview links), and the header says so.
 */
export const metadata: Metadata = {
  title: { default: "Course preview", template: "%s · AI Content Integrity & Trust Operations" },
  description: shareDescription,
  openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", title: shareTitle, description: shareDescription },
  twitter: { card: "summary_large_image", site: "@KlymbAI", title: shareTitle, description: shareDescription },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export default async function CoursePreviewLayout({ children, params }: { children: React.ReactNode; params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!(await previewLink(code))) notFound();
  return (
    <div className="min-h-screen bg-paper">
      <NavProgress />
      <PreviewTracker />
      <header className="border-b border-line/25 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6 lg:px-8">
          <KlymbLogo href={courseHome({ preview: code })} label="Course home" />
          <p className="text-sm text-muted">Course preview · Klymb sees which parts you open and try, to help with your evaluation</p>
        </div>
      </header>
      <main className="px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-8">
        <div className="mx-auto max-w-6xl">
          {children}
          <p className="mt-12 border-t border-line/25 pt-5 text-sm text-muted">
            Questions about this course? Write to <a href={`mailto:${contact.email}`} className="font-semibold text-ink underline-offset-4 hover:underline">{contact.email}</a>.
          </p>
        </div>
      </main>
    </div>
  );
}
