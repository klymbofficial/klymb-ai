import type { Metadata } from "next";
import Link from "next/link";
import { RoleOnly } from "@/components/company/OrgPanels";
import { Composer } from "@/components/custom-course/Composer";
import { requireCompany } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { editsCustomCourses } from "@/lib/custom-course/access";
import { countDocs } from "@/lib/custom-course/data";

export const metadata: Metadata = { title: "New course", robots: { index: false, follow: false } };

/** A new course, started with one message and any documents (user, 1 Dec: "a Claude-like experience"). */
export default async function NewCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  const base = `/org/${member.companySlug}/learning/custom`;
  if (!editsCustomCourses(member)) return <RoleOnly role="company admins" home={base} />;
  const sql = db();
  const libraryCount = sql ? await countDocs(sql, member.companyId, null) : 0;
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={`/org/${member.companySlug}/learning`} className="hover:text-ink hover:underline">Upskill</Link>
        <span aria-hidden="true" className="mx-1.5">›</span>
        <Link href={base} className="hover:text-ink hover:underline">Custom courses</Link>
        <span aria-hidden="true" className="mx-1.5">›</span>
        <span aria-current="page" className="text-ink">New course</span>
      </nav>
      <div className="pb-10 pt-4 sm:pt-12">
        <h1 className="display text-center text-3xl sm:text-4xl">What should your people learn?</h1>
        <p className="mx-auto mt-3 max-w-lg text-center text-sm text-muted">Describe it in your own words and attach your documents. Klymb designs the course from them; you approve the outline first.</p>
        <div className="mt-8"><Composer slug={member.companySlug} libraryCount={libraryCount} /></div>
      </div>
    </>
  );
}
