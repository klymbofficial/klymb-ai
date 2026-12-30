import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { HrApp } from "@/components/hr-app/HrApp";
import { VibeOverview } from "@/components/vibe-overview/Overview";
import { getCourse } from "@/data/courses/registry";
import { hasCourseAccess } from "@/lib/access";
import { readCourseProgress, readDoneDates } from "@/lib/course-progress";
import { courseCampaign, type CourseTags } from "@/lib/course-attribution";
import { inAppBrowser } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";
import { IST } from "@/lib/timezone";
import { viewerTimeZone } from "@/lib/viewer-tz";
import { VIBE_COURSE, VIBE_PATH } from "@/lib/vibe-course";

const about = {
  title: "Vibe Code to Production",
  description: "A 21-day course for people who build with AI. Break an AI-built shop, fix it with your AI tool, and prove every fix. Hinglish videos, a quiz each day and an assessment after each module.",
};

export const metadata: Metadata = {
  ...about,
  ...shareTags(VIBE_COURSE, about),
  alternates: { canonical: VIBE_PATH },
};

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/**
 * Vibe Code to Production, in the System Design course app's look (user, 28
 * Dec). Paid: anyone without the course (signed out, or signed in and not
 * bought) sees the overview with the price and "Buy"; a learner with a seat
 * (bought, granted, All-Access or from their company) gets the course app.
 * The access check fails closed, so a database error never opens it.
 */
export default async function VibeCodeCoursePage({ searchParams }: { searchParams: Promise<CourseTags> }) {
  const course = getCourse(VIBE_COURSE);
  if (!course) notFound();
  const session = await auth();
  const email = verifiedEmailFrom(session);
  const name = session?.user?.name ?? "";
  const inApp = inAppBrowser((await headers()).get("user-agent") ?? "");
  const campaign = courseCampaign(await searchParams);
  if (!email) return <VibeOverview course={course} name={null} inApp={inApp} campaign={campaign} />;
  if (!(await hasCourseAccess(email, VIBE_COURSE, { failOpen: false }))) return <VibeOverview course={course} name={name} inApp={inApp} campaign={campaign} />;
  const [progress, doneAt, timeZone] = await Promise.all([readCourseProgress(email, course.slug), readDoneDates(email, course.slug), viewerTimeZone()]);
  return <HrApp course={course} user={{ email, name: session?.user?.name ?? null }} initial={progress} initialDoneAt={doneAt} timeZone={timeZone ?? IST} />;
}
