import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { currentEmail } from "@/auth";
import "@/components/course-app/course-app.css";
import { AdvancedGate } from "@/components/course-app/advanced/AdvancedGate";
import { Icon } from "@/components/course-app/icons";
import { ADVANCED_LANGUAGE, ADVANCED_MODULES, ADVANCED_SIZE, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { ADVANCED_LESSONS, advancedPractice, advancedSlug } from "@/data/system-design/advanced-practice";
import { ADVANCED_PATH, advancedAccess } from "@/lib/advanced-access";
import { partsOf } from "@/lib/advanced-progress";
import { finishedParts } from "@/lib/advanced-progress-data";
import { inAppBrowser, sdOfferOpen } from "@/lib/sd-offer";
import { shareTags } from "@/lib/share-card";

const about = { title: `${ADVANCED_TITLE} course`, description: `${ADVANCED_SIZE}. ${ADVANCED_LANGUAGE}` };

export const metadata: Metadata = { ...about, ...shareTags("system-design", about), robots: { index: false, follow: false } };

export const viewport: Viewport = { themeColor: "#f3f2f2" };

/** Every Advanced lesson, by module. Anyone can read the list; only those with the course can open a lesson. */
export default async function AdvancedCoursePage() {
  const email = await currentEmail();
  const access = email ? await advancedAccess(email) : false;
  const finished = email && access === true ? await finishedParts(email) : null;
  const doneOf = (id: string) => {
    const parts = partsOf(advancedPractice(id)!.en);
    return { done: parts.filter((p) => finished?.[id]?.includes(p)).length, of: parts.length };
  };
  return (
    <div className="sd-app min-h-dvh">
      <main className="mx-auto flex max-w-[860px] flex-col gap-6 px-5 py-6 lg:py-10">
        <Link href="/learn/system-design" className="sd-btn sd-btn-ghost h-10 gap-1.5 self-start px-0"><Icon name="chevL" size={16} />System Design Essentials</Link>
        <header>
          <h1 className="m-0 text-[32px] leading-[1.05] tracking-[-0.03em] lg:text-[44px]">{ADVANCED_TITLE}</h1>
          <p className="m-0 mt-2 text-[15px] leading-[1.45] text-pretty text-sd-n-800">{ADVANCED_SIZE}, about 8 hours of video. {ADVANCED_LANGUAGE} Watch and practise at your own pace, in any order.</p>
        </header>
        {access !== true && <AdvancedGate email={email} inApp={!email && inAppBrowser((await headers()).get("user-agent") ?? "")} offer={sdOfferOpen()} retry={access === "error"} />}
        {ADVANCED_MODULES.map((m, i) => (
          <section key={m.title} aria-labelledby={`module-${i}`}>
            <h2 id={`module-${i}`} className="m-0 mb-2 text-xl leading-tight">{m.title}</h2>
            <ul className="m-0 list-none border-t-2 border-sd-divider p-0">
              {ADVANCED_LESSONS.filter((l) => l.id.startsWith(`${i}.`)).map((l) => {
                const { done, of } = doneOf(l.id);
                const line = (
                  <>
                    <b className="w-10 flex-none text-sd-accent-700">{l.id}</b>
                    <span className="min-w-0 flex-1 text-[15px] leading-tight font-bold">{l.title}</span>
                    {done > 0 && <span className="sd-tag sd-tag-accent flex-none rounded-md">{done} / {of}<span className="sr-only"> practice parts done</span></span>}
                    <span className="flex-none text-[13px] text-sd-n-700">{l.minutes} min</span>
                  </>
                );
                const row = "flex min-h-14 items-center gap-3 py-2 text-sd-ink no-underline";
                return <li key={l.id} className="border-b border-sd-divider">{access === true ? <Link prefetch={false} href={`${ADVANCED_PATH}/${advancedSlug(l.id)}`} className={`${row} hover:bg-sd-ink/4`}>{line}</Link> : <div className={row}>{line}</div>}</li>;
              })}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
