import type { Metadata } from "next";
import { OrgPageHead } from "@/components/company/HiringParts";
import { LoadError } from "@/components/company/OrgPanels";
import { ProfileForm } from "@/components/custom-course/ProfileForm";
import { CourseTabs } from "@/components/custom-course/Tabs";
import { requireCompany } from "@/lib/company/auth";
import { getPublishedBrand } from "@/lib/company/branding-data";
import { db } from "@/lib/db/client";
import { editsCustomCourses } from "@/lib/custom-course/access";
import { loadProfile } from "@/lib/custom-course/data";

export const metadata: Metadata = { title: "Company profile", robots: { index: false, follow: false } };

/** What Klymb should know about the company for every course, and how its videos look and sound. */
export default async function ProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  const base = `/org/${member.companySlug}/learning/custom`;
  const sql = db();
  const [profile, brand] = sql ? await Promise.all([loadProfile(sql, member.companyId), getPublishedBrand(member)]) : [null, null];
  return (
    <>
      <OrgPageHead crumbs={[{ href: `/org/${member.companySlug}/learning`, label: "Upskill" }, { label: "Custom courses" }]} title="Custom courses" meta={<span>Video courses made from your own documents, in your brand.</span>} />
      <CourseTabs base={base} />
      {profile && brand ? (
        <ProfileForm
          slug={member.companySlug}
          profile={profile}
          companyName={brand.name}
          logoUrl={brand.logoUrl}
          brandAccent={brand.accent}
          editable={editsCustomCourses(member)}
        />
      ) : (
        <LoadError what="Your company profile" />
      )}
    </>
  );
}
