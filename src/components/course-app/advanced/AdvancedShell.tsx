"use client";

import "../course-app.css";
import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import { ADVANCED_PATH, ADVANCED_TITLE } from "@/data/system-design/advanced";
import type { AdvancedLessonView } from "@/lib/advanced-course";
import { Icon, type IconName } from "../icons";

type Tab = "course" | "progress";
const TABS: [Tab, string, string, IconName][] = [["course", "Course", ADVANCED_PATH, "layers"], ["progress", "Progress", `${ADVANCED_PATH}/progress`, "chart"]];
const ESSENTIALS = "/learn/system-design";

export const coursePct = (lessons: AdvancedLessonView[]) => Math.round((lessons.filter((l) => l.done).length / lessons.length) * 100);

/**
 * The frame of the Essentials course app around the Advanced pages: the sidebar
 * on wide screens; on phones a top bar and tabs, which a lesson hides. These are
 * separate pages rather than one app, so every lesson has a link of its own.
 */
export function AdvancedShell({ tab, lessons, lesson = false, children }: { tab: Tab; lessons: AdvancedLessonView[]; /** A lesson is open: on a phone it takes the whole screen. */ lesson?: boolean; children: ReactNode }) {
  const pct = coursePct(lessons);
  const done = lessons.filter((l) => l.done).length;
  return (
    <div className="sd-app flex min-h-dvh flex-col lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-7 overflow-y-auto border-r-2 border-sd-divider py-6 lg:flex">
        <div className="flex flex-col gap-1 px-6">
          <KlymbLogo href="/dashboard" label="Klymb.ai dashboard" className="min-h-11 self-start" />
          <Link href="/dashboard" className="inline-flex min-h-11 items-center self-start text-sm font-bold text-sd-n-700 underline underline-offset-2 hover:text-sd-ink">← Dashboard</Link>
        </div>
        <div className="px-6">
          <div className="text-[11px] font-semibold tracking-[0.1em] text-sd-accent-700 uppercase">Course</div>
          <div className="text-[17px] font-extrabold">{ADVANCED_TITLE}</div>
        </div>
        <nav aria-label="Course" className="flex flex-col border-t-2 border-sd-divider">
          {TABS.map(([k, label, href, icon]) => (
            <Link key={k} href={href} aria-current={tab === k ? "page" : undefined} className={clsx("flex items-center gap-3 border-b border-l-[3px] border-b-sd-divider px-[21px] py-[13px] text-[15px] font-extrabold no-underline hover:bg-sd-accent-100", tab === k ? "border-l-sd-accent text-sd-accent" : "border-l-transparent")}>
              <Icon name={icon} />{label}
            </Link>
          ))}
        </nav>
        <Link href={ESSENTIALS} className="-mt-4 flex items-center gap-3 px-6 py-[13px] text-[15px] leading-tight font-extrabold no-underline hover:bg-sd-accent-100"><Icon name="chevL" />System Design Essentials</Link>
        <Link href={`${ADVANCED_PATH}/progress`} className="mx-6 mt-auto flex flex-col gap-0.5 rounded-xl bg-sd-accent p-3.5 text-sd-bg no-underline hover:bg-sd-accent-600">
          <span className="flex items-start justify-between"><span className="text-[44px] leading-[0.9] font-extrabold tracking-[-0.04em]">{pct}%</span><Icon name="trending" /></span>
          <span className="mt-1.5 text-sm font-extrabold">{done} of {lessons.length} lessons</span>
        </Link>
      </aside>

      {!lesson && (
        <div className="sticky top-0 z-[5] flex flex-none items-center justify-between gap-2 border-b border-sd-divider bg-sd-bg px-2 pt-[max(4px,env(safe-area-inset-top))] pb-1 lg:hidden">
          <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-1 rounded-lg pr-3 pl-1.5 text-sm font-extrabold no-underline hover:bg-sd-accent-100"><Icon name="chevL" size={20} />Dashboard</Link>
          <Link href={`${ADVANCED_PATH}/progress`} aria-label={`Progress: ${pct}%`} className="flex h-11 items-center gap-1.5 rounded-lg border border-sd-divider px-2.5 text-[13px] font-extrabold no-underline hover:bg-sd-accent-100"><span className="flex text-sd-accent"><Icon name="trending" size={16} /></span>{pct}%</Link>
        </div>
      )}

      <main id="sd-main" className={clsx("flex min-w-0 flex-1 flex-col overflow-x-clip lg:px-10 lg:pt-7 lg:pb-10", lesson ? "pt-[max(8px,env(safe-area-inset-top))]" : "pt-3")}>{children}</main>

      {!lesson && (
        <nav aria-label="Course" className="sticky bottom-0 z-[5] grid flex-none grid-cols-3 border-t-2 border-sd-divider bg-sd-bg pb-[env(safe-area-inset-bottom)] lg:hidden">
          {([...TABS, ["essentials", "Essentials", ESSENTIALS, "chevL"]] as [string, string, string, IconName][]).map(([k, label, href, icon]) => (
            <Link key={k} href={href} aria-current={tab === k ? "page" : undefined} className={clsx("flex min-w-0 flex-col items-start gap-1 px-2 pt-3 pb-1.5 text-xs font-extrabold no-underline hover:bg-sd-accent-100 sm:px-3", tab === k && "text-sd-accent")}><Icon name={icon} size={22} /><span>{label}</span></Link>
          ))}
        </nav>
      )}
    </div>
  );
}
