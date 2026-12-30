import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { currentEmail } from "@/auth";
import "@/components/course-app/course-app.css";
import { AdvancedGate } from "@/components/course-app/advanced/AdvancedGate";
import { AdvancedPractice } from "@/components/course-app/advanced/AdvancedPractice";
import { AdvancedVideo } from "@/components/course-app/advanced/AdvancedVideo";
import { Icon } from "@/components/course-app/icons";
import { ADVANCED_TITLE } from "@/data/system-design/advanced";
import { ADVANCED_LESSONS, advancedLesson, advancedPractice, advancedSlug } from "@/data/system-design/advanced-practice";
import { ADVANCED_PATH, advancedAccess } from "@/lib/advanced-access";
import { lessonPractice } from "@/lib/advanced-progress-data";
import { inAppBrowser, sdOfferOpen } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";
import { saveAdvancedPractice } from "../actions";

type Props = PageProps<"/learn/system-design/advanced/[lesson]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const about = { title: advancedLesson((await params).lesson)?.title ?? "Lesson", description: `A lesson of the ${ADVANCED_TITLE} course.` };
  return { ...about, ...shareTags("system-design", about), robots: { index: false, follow: false } };
}

export const viewport: Viewport = { themeColor: "#f3f2f2" };

/** One Advanced lesson: its video, then its practice. */
export default async function AdvancedLessonPage({ params }: Props) {
  const lesson = advancedLesson((await params).lesson);
  if (!lesson) notFound();
  const all = <Link href={ADVANCED_PATH} className="sd-btn sd-btn-ghost h-10 gap-1.5 self-start px-0"><Icon name="chevL" size={16} />All lessons</Link>;
  const email = await currentEmail();
  const access = email ? await advancedAccess(email) : false;
  if (!email || access !== true) return (
    <div className="sd-app min-h-dvh">
      <main className="mx-auto flex max-w-[860px] flex-col gap-5 px-5 py-6">
        {all}
        <h1 className="m-0 text-[26px] leading-[1.1] tracking-[-0.03em] lg:text-[34px]">{lesson.title}</h1>
        <AdvancedGate email={email} inApp={!email && inAppBrowser((await headers()).get("user-agent") ?? "")} offer={sdOfferOpen()} retry={access === "error"} />
      </main>
    </div>
  );
  const at = ADVANCED_LESSONS.indexOf(lesson);
  const near = [["Previous", ADVANCED_LESSONS[at - 1]], ["Next", ADVANCED_LESSONS[at + 1]]] as const;
  const practice = advancedPractice(lesson.id)!;
  const progress = (await lessonPractice(email, lesson.id)) ?? "error";
  return (
    <div className="sd-app min-h-dvh">
      <div className="mx-auto max-w-[860px] px-5 pt-5">{all}</div>
      <AdvancedPractice
        key={lesson.id} id={lesson.id} title={lesson.title} practice={practice} progress={progress}
        save={saveAdvancedPractice.bind(null, lesson.id)}
        video={<AdvancedVideo src={`/api/advanced-video/${advancedSlug(lesson.id)}`} email={email} />}
      />
      <nav aria-label="Lessons" className="mx-auto grid max-w-[860px] gap-3 px-5 pb-10 sm:grid-cols-2">
        {near.map(([way, l]) => l && (
          <Link key={way} prefetch={false} href={`${ADVANCED_PATH}/${advancedSlug(l.id)}`} className={`flex min-h-16 flex-col justify-center rounded-xl border-2 border-sd-divider px-4 py-2.5 text-sd-ink no-underline hover:bg-sd-ink/4 ${way === "Next" ? "sm:col-start-2 sm:text-right" : ""}`}>
            <span className="text-[13px] text-sd-n-700">{way} · {l.id}</span><span className="text-[15px] leading-tight font-extrabold">{l.title}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
