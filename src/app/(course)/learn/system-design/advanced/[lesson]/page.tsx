import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { currentEmail } from "@/auth";
import { AdvancedGate } from "@/components/course-app/advanced/AdvancedGate";
import { AdvancedPractice } from "@/components/course-app/advanced/AdvancedPractice";
import { AdvancedShell } from "@/components/course-app/advanced/AdvancedShell";
import { Icon } from "@/components/course-app/icons";
import { ADVANCED_PATH, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { advancedLesson, advancedPractice, advancedSlug } from "@/data/system-design/advanced-practice";
import { advancedAccess } from "@/lib/advanced-access";
import { advancedViews } from "@/lib/advanced-course";
import { finishedParts, lessonPractice } from "@/lib/advanced-progress-data";
import { inAppBrowser, sdOfferOpen } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";
import { saveAdvancedPractice } from "../actions";

type Props = PageProps<"/learn/system-design/advanced/[lesson]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const about = { title: advancedLesson((await params).lesson)?.title ?? "Lesson", description: `A lesson of the ${ADVANCED_TITLE} course.` };
  return { ...about, ...shareTags("system-design", about), robots: { index: false, follow: false } };
}

export const viewport: Viewport = { themeColor: "#f3f2f2", viewportFit: "cover" };

/** One Advanced lesson: its video, then its practice. */
export default async function AdvancedLessonPage({ params }: Props) {
  const lesson = advancedLesson((await params).lesson);
  if (!lesson) notFound();
  const email = await currentEmail();
  const access = email ? await advancedAccess(email) : false;
  if (!email || access !== true) return (
    <AdvancedShell tab="course" lessons={advancedViews(null)}>
      <div className="flex flex-col gap-5 px-5 pb-7 lg:p-0">
        <Link href={ADVANCED_PATH} className="sd-btn sd-btn-secondary h-9 self-start no-underline"><Icon name="chevL" size={16} />All lessons</Link>
        <h1 className="m-0 text-[30px] leading-[1.05] tracking-[-0.02em] lg:text-[42px] lg:tracking-[-0.03em]">{lesson.title}</h1>
        <AdvancedGate email={email} inApp={!email && inAppBrowser((await headers()).get("user-agent") ?? "")} offer={sdOfferOpen()} retry={access === "error"} />
      </div>
    </AdvancedShell>
  );
  const [progress, finished] = await Promise.all([lessonPractice(email, lesson.id), finishedParts(email)]);
  const lessons = advancedViews(finished);
  return (
    <AdvancedShell tab="course" lessons={lessons} lesson>
      <AdvancedPractice
        key={lesson.id} id={lesson.id} lessons={lessons} practice={advancedPractice(lesson.id)!} progress={progress ?? "error"}
        save={saveAdvancedPractice.bind(null, lesson.id)} src={`/api/advanced-video/${advancedSlug(lesson.id)}`} email={email}
      />
    </AdvancedShell>
  );
}
