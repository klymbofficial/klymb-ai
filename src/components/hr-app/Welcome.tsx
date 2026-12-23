import "@/components/course-app/course-app.css";
import { hrSignIn } from "@/app/(course)/learn/ai-for-hr/actions";
import { Icon } from "@/components/course-app/icons";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import { GoogleMark } from "@/components/ui/GoogleMark";
import type { Course } from "@/data/courses/types";
import { videoOf } from "./model";

/** "Continue with Google", back to this course afterwards. */
function SignIn({ className = "" }: { className?: string }) {
  return (
    <form action={hrSignIn}>
      <button type="submit" className={`sd-btn sd-btn-secondary w-full gap-3 border-2 border-sd-ink bg-white ${className}`}>
        <GoogleMark />Continue with Google
      </button>
    </form>
  );
}

/**
 * The course for someone signed out, and for link previews: what it is, every
 * day, and a Google sign-in that comes straight back here. In the System
 * Design app's look. A server component: the page reads without JavaScript.
 */
export function HrWelcome({ course }: { course: Course }) {
  const unit = course.unit ?? "Day";
  const days = [...course.modules.map((m) => ({ title: m.title, open: true })), ...(course.upcoming ?? []).map((title) => ({ title, open: false }))];
  const first = course.modules[0];
  const video = first ? videoOf(first) : null;
  return (
    <div className="sd-app min-h-dvh">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-7 px-5 pt-6 pb-12 lg:px-10 lg:pt-8">
        <div className="flex items-center justify-between gap-4">
          <KlymbLogo href="/" label="Klymb.ai home" className="min-h-11" />
          <div className="w-[220px]"><SignIn className="h-11" /></div>
        </div>

        <div className="flex flex-col gap-3 lg:border-b-2 lg:border-sd-divider lg:pb-6">
          <span className="sd-kicker text-sd-accent-700">Free course · {days.length} {unit.toLowerCase()}s · one a day</span>
          <h1 className="m-0 text-[40px] leading-[1] tracking-[-0.035em] text-balance lg:text-[64px]">{course.title}</h1>
          <p className="m-0 max-w-[720px] text-[16px] text-pretty text-sd-n-800 lg:text-[18px]">{course.tagline} {course.description}</p>
        </div>

        <div className="sd-grid flex min-h-[300px] w-full flex-col justify-between gap-7 overflow-hidden rounded-2xl p-[22px] text-sd-bg lg:min-h-[340px] lg:p-10">
          <div className="flex flex-col gap-3.5">
            <span className="text-xs font-extrabold tracking-[0.12em] text-sd-accent-400 uppercase">{unit} 1 of {days.length}{video ? ` · ${video.minutes} min video` : ""}</span>
            <span className="max-w-[760px] text-[40px] leading-[.98] font-extrabold tracking-[-0.035em] text-balance lg:text-[64px]">{first?.title}</span>
          </div>
          <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end lg:justify-between">
            <span className="max-w-[520px] text-[13px] text-sd-n-300">Sign in to start. Your progress and streak are saved to your account, so you can carry on from any device.</span>
            <form action={hrSignIn} className="lg:w-[280px]">
              <button type="submit" className="flex h-[52px] w-full cursor-pointer items-center justify-between gap-4 rounded-[10px] bg-sd-accent-400 px-[18px] text-base font-extrabold text-sd-ink">
                Start {unit} 1 with Google<span className="flex"><Icon name="play" size={20} /></span>
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-col gap-[18px] border-t-2 border-sd-divider pt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10 lg:pt-6">
          <section aria-labelledby="hr-days">
            <h2 id="hr-days" className="sd-h6 mb-2">{days.length} {unit.toLowerCase()}s · one a day</h2>
            <ol className="m-0 flex list-none flex-col border-t-2 border-sd-divider p-0">
              {days.map((d, i) => (
                <li key={d.title} className="grid min-h-12 grid-cols-[40px_1fr_auto] items-center gap-2.5 border-b border-sd-divider px-1 py-3 lg:grid-cols-[56px_1fr_auto]">
                  <span className={`text-[20px] font-extrabold lg:text-[24px] ${d.open ? "text-sd-accent" : "text-sd-n-500"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={`text-[15px] leading-[1.25] ${d.open ? "font-extrabold" : "opacity-60"}`}>{d.title}</span>
                  <span className="text-xs text-sd-n-700">{d.open ? "Open" : "Soon"}</span>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="hr-outcomes" className="flex flex-col gap-3">
            <h2 id="hr-outcomes" className="sd-h6">What you will be able to do</h2>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {course.outcomes.map((o) => (
                <li key={o} className="grid grid-cols-[22px_1fr] gap-2.5 text-sm">
                  <span className="mt-0.5 flex size-[22px] items-center justify-center rounded-md bg-sd-ink text-sd-bg"><Icon name="check" size={14} stroke={3} /></span>
                  {o}
                </li>
              ))}
            </ul>
            <span className="text-xs text-sd-n-700">{course.level}. Every example is fictional.</span>
          </section>
        </div>
      </div>
    </div>
  );
}
