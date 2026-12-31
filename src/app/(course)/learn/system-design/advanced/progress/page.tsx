import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { currentEmail } from "@/auth";
import { AdvancedProgress } from "@/components/course-app/advanced/AdvancedProgress";
import { AdvancedShell } from "@/components/course-app/advanced/AdvancedShell";
import { ADVANCED_PATH, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { advancedAccess } from "@/lib/advanced-access";
import { advancedViews } from "@/lib/advanced-course";
import { finishedParts } from "@/lib/advanced-progress-data";
import { shareTags } from "@/lib/share-card";

const about = { title: `Your progress in ${ADVANCED_TITLE}`, description: `Your lessons and quizzes in ${ADVANCED_TITLE}.` };

export const metadata: Metadata = { ...about, ...shareTags("system-design", about), robots: { index: false, follow: false } };

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/** A learner's own progress. The course page explains sign-in, access and a failed read, so without progress to show this goes there. */
export default async function AdvancedProgressPage() {
  const email = await currentEmail();
  const finished = email && (await advancedAccess(email)) === true ? await finishedParts(email) : null;
  if (!finished) redirect(ADVANCED_PATH);
  const lessons = advancedViews(finished);
  return <AdvancedShell tab="progress" lessons={lessons}><AdvancedProgress lessons={lessons} /></AdvancedShell>;
}
