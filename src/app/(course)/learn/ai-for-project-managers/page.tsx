import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { HrApp } from "@/components/hr-app/HrApp";
import { isEnrolled, PM_ENROLLED_COOKIE } from "@/components/hr-app/model";
import { PmOverview } from "@/components/pm-overview/Overview";
import { getCourse } from "@/data/courses/registry";
import { readCourseProgress, readDoneDates } from "@/lib/course-progress";
import { IST } from "@/lib/timezone";
import { viewerTimeZone } from "@/lib/viewer-tz";

const description = "A free 30-day course for people who already run projects. Find what AI guessed, missed or smoothed over in your plans, dates, budgets and reports. One short video a day.";

export const metadata: Metadata = {
  title: "AI for Project Managers",
  description,
  alternates: { canonical: "/learn/ai-for-project-managers" },
  // The card a shared link shows (opengraph-image.tsx beside this page), not the site's default.
  openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", url: "/learn/ai-for-project-managers", title: "AI for Project Managers | Klymb.ai", description },
  twitter: { card: "summary_large_image", title: "AI for Project Managers | Klymb.ai", description },
};

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/**
 * AI for Project Managers, in the System Design course app's look (user, 26
 * Dec): free with a sign-in, one day at a time. It works as AI for HR does: a
 * link opens the overview, "Enroll free" opens the course, and starting Day 1
 * asks for the two promises.
 */
export default async function AiForProjectManagersCoursePage() {
  const course = getCourse("ai-for-project-managers");
  if (!course) notFound();
  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) return <PmOverview course={course} name={null} />;
  const [progress, doneAt, timeZone] = await Promise.all([readCourseProgress(email, course.slug), readDoneDates(email, course.slug), viewerTimeZone()]);
  if (!isEnrolled((await cookies()).get(PM_ENROLLED_COOKIE)?.value, progress)) return <PmOverview course={course} name={session?.user?.name ?? ""} />;
  return <HrApp course={course} user={{ email, name: session?.user?.name ?? null }} initial={progress} initialDoneAt={doneAt} timeZone={timeZone ?? IST} />;
}
