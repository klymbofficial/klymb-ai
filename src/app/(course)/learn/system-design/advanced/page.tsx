import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { currentEmail } from "@/auth";
import { AdvancedGate } from "@/components/course-app/advanced/AdvancedGate";
import { AdvancedHome } from "@/components/course-app/advanced/AdvancedHome";
import { AdvancedShell } from "@/components/course-app/advanced/AdvancedShell";
import { ADVANCED_LANGUAGE, ADVANCED_SIZE, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { advancedAccess } from "@/lib/advanced-access";
import { advancedViews } from "@/lib/advanced-course";
import { finishedParts } from "@/lib/advanced-progress-data";
import { inAppBrowser, sdOfferOpen } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";

const about = { title: `${ADVANCED_TITLE} course`, description: `${ADVANCED_SIZE}. ${ADVANCED_LANGUAGE}` };

export const metadata: Metadata = { ...about, ...shareTags("system-design", about), robots: { index: false, follow: false } };

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/** The Advanced course page. Anyone can read the list; only those with the course can open a lesson. */
export default async function AdvancedCoursePage() {
  const email = await currentEmail();
  const access = email ? await advancedAccess(email) : false;
  const finished = email && access === true ? await finishedParts(email) : null;
  const lessons = advancedViews(finished);
  return (
    <AdvancedShell tab="course" lessons={lessons}>
      <AdvancedHome
        lessons={lessons}
        unread={access === true && !finished}
        gate={access === true ? undefined : <AdvancedGate email={email} inApp={!email && inAppBrowser((await headers()).get("user-agent") ?? "")} offer={sdOfferOpen()} retry={access === "error"} />}
      />
    </AdvancedShell>
  );
}
