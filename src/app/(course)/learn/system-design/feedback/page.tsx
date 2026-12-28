import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { auth, verifiedEmailFrom } from "@/auth";
import { FeedbackForm } from "@/components/sd-feedback/FeedbackForm";
import { FeedbackGate } from "@/components/sd-feedback/FeedbackGate";
import { hasCourseAccess } from "@/lib/access";
import { daysPassed, feedbackOf } from "@/lib/sd-course-feedback-data";
import { SD_COURSE, inAppBrowser } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";

const about = { title: "Your System Design feedback", description: "Seven quick questions for System Design learners. It takes about two minutes." };

/** Reached only by the link Klymb sends to learners: not in any menu, the sitemap or search. */
export const metadata: Metadata = { ...about, ...shareTags("system-design", about), robots: { index: false, follow: false } };

export const viewport: Viewport = { themeColor: "#fffdf6" };

export default async function SystemDesignFeedbackPage() {
  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (!email) return <FeedbackGate email={null} inApp={inAppBrowser((await headers()).get("user-agent") ?? "")} />;
  if (!(await hasCourseAccess(email, SD_COURSE, { failOpen: false }))) return <FeedbackGate email={email} inApp={false} />;
  const [days, saved] = await Promise.all([daysPassed(email), feedbackOf(email)]);
  if (saved === "error") return <FeedbackGate email={email} inApp={false} retry />;
  return <FeedbackForm email={email} name={session?.user?.name?.trim().split(/\s+/)[0] ?? null} days={days} saved={saved} />;
}
