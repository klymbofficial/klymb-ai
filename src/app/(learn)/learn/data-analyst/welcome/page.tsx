import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { AnalystWelcome } from "@/components/analyst/AnalystWelcome";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import { isListed } from "@/data/course-cards";
import { getCourse } from "@/data/courses/registry";
import { hasCourseAccess } from "@/lib/access";
import { ANALYST_COURSE, ANALYST_JOIN_PATH } from "@/lib/analyst-course";
import { readRegistration } from "@/lib/analyst-registration";

export const metadata: Metadata = { title: "Enrol in the Data Analyst course", robots: { index: false, follow: false } };

/**
 * Free enrolment in the Data Analyst course, right after Google sign-in: one
 * question a screen, like the Claude bootcamp's welcome (user, 5 Dec). Signed
 * out goes to the join page to sign in; already enrolled (or paid) goes
 * straight to Module 1.
 */
export default async function AnalystWelcomePage() {
  const course = getCourse(ANALYST_COURSE);
  if (!course || !isListed(course.slug)) redirect("/courses");
  const first = `/learn/courses/${course.slug}/${course.modules[0].slug}`;

  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) redirect(ANALYST_JOIN_PATH);
  if ((await hasCourseAccess(email, ANALYST_COURSE)) || (await readRegistration(email))) redirect(first);

  return (
    <div className="flex min-h-svh flex-col bg-[#f5f5f7]">
      <header className="flex h-16 items-center justify-center">
        <KlymbLogo href="/dashboard" label="Klymb.ai dashboard" />
      </header>
      <main className="flex flex-1 flex-col items-center px-4 pt-4 pb-16 sm:pt-10">
        <AnalystWelcome firstName={session?.user?.name?.split(" ")[0] || "there"} firstModuleHref={first} />
      </main>
    </div>
  );
}
