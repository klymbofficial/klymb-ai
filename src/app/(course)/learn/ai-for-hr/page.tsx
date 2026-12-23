import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { HrApp } from "@/components/hr-app/HrApp";
import { HrWelcome } from "@/components/hr-app/Welcome";
import { getCourse } from "@/data/courses/registry";
import { readCourseProgress, readDoneDates } from "@/lib/course-progress";
import { IST } from "@/lib/timezone";
import { viewerTimeZone } from "@/lib/viewer-tz";

const description = "A free course for HR practitioners: use AI for the work it is good at (drafting, sorting, summarizing) and keep people on the decisions that need them. One short video a day.";

export const metadata: Metadata = {
  title: "AI for HR Practitioners",
  description,
  alternates: { canonical: "/learn/ai-for-hr" },
  // The card a shared link shows (opengraph-image.tsx beside this page), not the site's default.
  openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", url: "/learn/ai-for-hr", title: "AI for HR Practitioners | Klymb.ai", description },
  twitter: { card: "summary_large_image", title: "AI for HR Practitioners | Klymb.ai", description },
};

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/**
 * AI for HR Practitioners, in the System Design course app's look (user, 24
 * Dec): free with a sign-in, one day at a time. The library card, the
 * dashboard and /courses/ai-for-hr all open it.
 */
export default async function AiForHrCoursePage() {
  const course = getCourse("ai-for-hr");
  if (!course) notFound();
  const session = await auth();
  const email = verifiedEmailFrom(session);
  // Signed out, and link previews: the course and a Google button that comes back here, as System Design's page opens.
  if (!email) return <HrWelcome course={course} />;
  const [progress, doneAt, timeZone] = await Promise.all([readCourseProgress(email, course.slug), readDoneDates(email, course.slug), viewerTimeZone()]);
  return <HrApp course={course} user={{ email, name: session?.user?.name ?? null }} initial={progress} initialDoneAt={doneAt} timeZone={timeZone ?? IST} />;
}
