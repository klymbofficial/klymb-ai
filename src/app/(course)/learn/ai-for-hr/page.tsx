import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { HrApp } from "@/components/hr-app/HrApp";
import { getCourse } from "@/data/courses/registry";
import { readCourseProgress, readDoneDates } from "@/lib/course-progress";
import { IST } from "@/lib/timezone";
import { viewerTimeZone } from "@/lib/viewer-tz";

export const metadata: Metadata = {
  title: "AI for HR Practitioners",
  description: "Use AI for the HR work it is good at, and keep people on the decisions that need them. One short day at a time.",
  alternates: { canonical: "/courses/ai-for-hr" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/**
 * AI for HR Practitioners, in the System Design course app's look (user, 24
 * Dec): free with a sign-in, one day at a time. The public outline is
 * /courses/ai-for-hr; this is where the days are taken.
 */
export default async function AiForHrCoursePage() {
  const course = getCourse("ai-for-hr");
  if (!course) notFound();
  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) redirect("/learn/login");
  const [progress, doneAt, timeZone] = await Promise.all([readCourseProgress(email, course.slug), readDoneDates(email, course.slug), viewerTimeZone()]);
  return <HrApp course={course} user={{ email, name: session?.user?.name ?? null }} initial={progress} initialDoneAt={doneAt} timeZone={timeZone ?? IST} />;
}
