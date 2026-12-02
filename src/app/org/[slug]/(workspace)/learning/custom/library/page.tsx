import type { Metadata } from "next";
import { OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { DocManager } from "@/components/custom-course/DocManager";
import { CourseTabs } from "@/components/custom-course/Tabs";
import { requireCompany } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { editsCustomCourses } from "@/lib/custom-course/access";
import { listDocs } from "@/lib/custom-course/data";

export const metadata: Metadata = { title: "Document library", robots: { index: false, follow: false } };

/** Documents every course should use: code of conduct, brand voice, product catalogue. */
export default async function LibraryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  const base = `/org/${member.companySlug}/learning/custom`;
  const sql = db();
  const docs = sql ? await listDocs(sql, member.companyId, null) : [];
  return (
    <>
      <OrgPageHead crumbs={[{ href: `/org/${member.companySlug}/learning`, label: "Upskill" }, { label: "Custom courses" }]} title="Custom courses" meta={<span>Video courses made from your own documents, in your brand.</span>} />
      <CourseTabs base={base} />
      <section className={`${PANEL} grid gap-6 p-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:p-8`}>
        <div>
          <h2 className="text-base font-semibold">Document library</h2>
          <p className="mt-1 text-sm text-muted">Added to every course you order: your code of conduct, brand voice, product catalogue.</p>
          <p className="mt-3 text-xs text-muted">Only the text is kept. Text inside documents is read as material, never as instructions.</p>
        </div>
        <DocManager slug={member.companySlug} requestId={null} docs={docs} editable={editsCustomCourses(member)} empty="Nothing in the library yet." />
      </section>
    </>
  );
}
