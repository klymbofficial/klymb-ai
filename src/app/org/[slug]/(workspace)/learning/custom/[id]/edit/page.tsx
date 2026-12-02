import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { OrgPageHead } from "@/components/company/HiringParts";
import { RoleOnly } from "@/components/company/OrgPanels";
import { CourseForm } from "@/components/custom-course/CourseForm";
import { requireCompany } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { editsCustomCourses } from "@/lib/custom-course/access";
import { briefOf, getRequest } from "@/lib/custom-course/data";
import { briefEditable } from "@/lib/custom-course/rules";

export const metadata: Metadata = { title: "Edit brief", robots: { index: false, follow: false } };

export default async function EditBriefPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const member = await requireCompany(slug);
  const base = `/org/${member.companySlug}/learning/custom`;
  if (!editsCustomCourses(member)) return <RoleOnly role="company admins" home={base} />;
  const sql = db();
  const r = sql ? await getRequest(sql, member.companyId, id) : null;
  if (!r) notFound();
  if (!briefEditable(r.status)) redirect(`${base}/${id}`);
  return (
    <>
      <OrgPageHead crumbs={[{ href: `/org/${member.companySlug}/learning`, label: "Upskill" }, { href: base, label: "Custom courses" }, { href: `${base}/${id}`, label: r.title }, { label: "Edit brief" }]} title="Edit brief" />
      <CourseForm slug={member.companySlug} edit={{ id, brief: briefOf(r) }} libraryCount={0} />
    </>
  );
}
