import { RoleOnly } from "@/components/company/OrgPanels";
import { requireCompany } from "@/lib/company/auth";
import { homeFor } from "@/lib/company/nav";
import { seesCustomCourses } from "@/lib/custom-course/access";

/** Custom courses are for the company's admins (and its heads, to follow along). */
export default async function CustomCoursesLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  if (!seesCustomCourses(member)) return <RoleOnly role="company admins" home={homeFor(member)} />;
  return children;
}
